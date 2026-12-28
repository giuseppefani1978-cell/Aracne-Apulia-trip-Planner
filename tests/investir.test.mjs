import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {starting, example, parse, estimate} from '../accueil/immobilier/estimate.js';
import {cents} from '../accueil/immobilier/flows.js';
import {report} from '../accueil/immobilier/report.js';

test('Local numbers, integer counts and legitimate zeros', ()=>{
  for(const field of Object.keys(starting)){
    if(!['term','familyTerm'].includes(field)) {
      assert.equal(parse(field,'0'),0,field);
      assert.equal(parse(field,''),0,field);
    }
  }
  assert.equal(parse('price','100 000,55 €'),100000.55);
  assert.equal(parse('price','100.000,55'),100000.55);
  assert.equal(parse('price','100,000.55'),100000.55);
  assert.equal(parse('sell','0,075'),0.075);
  for(const [k,v] of [['rate','0.001'],['panelCount','3.5'],['nights','366'],['term','0'],['bank','-1'],['self','101'],['fees','1e2']])assert.equal(parse(k,v),null);
});
test('Financing and purchase are independent, zero panels exclude every solar flow',()=>{
  const base=estimate(starting);
  assert.equal(base.total,0);
  assert.equal(base.flow,0);
  assert.equal(base.budget,0);
  const c=estimate({...example, panelCount:0, replYear:2, repl:1000});
  assert.equal(c.total,134800);
  assert.equal(c.budget,150000);
  assert.equal(c.afterAid,15200);
  assert.equal(c.years[1].replacement,0);
  assert.equal(c.pvExpense+c.production+c.benefit,0);
  assert.equal(estimate({...starting,own:50000,price:60000,grant:5000}).afterAid,-5000);
  assert.equal(estimate({...starting,bank:12000,family:12000,term:2,familyTerm:1,bankRate:0}).debt,18000);
});
test('CAPEX, OPEX and cash bridge reconcile over ten years',()=>{
  const c=estimate(example);
  assert.equal(c.total,139400);
  assert.equal(c.production,4480);
  assert.equal(cents(c.saving),360.64);
  assert.equal(cents(c.opex),7521.86);
  assert.equal(cents(c.flow),1067.38);
  assert.equal(c.threshold,131);
  const low=estimate({...example,rate:120.50,nights:100,fees:0,panelCount:0});
  assert.equal(low.rent,12050);
  assert.equal(low.opex,4850);
  assert.equal(cents(low.flow),-1460.66);
  for(const d of [starting,example,{...example,term:3,familyTerm:4,fees:100,incomeTax:100,repl:4250,replYear:5,grant:2000,pvTax:23}]){
    const c=estimate(d);
    let sum=0;
    for(const y of c.years){
      assert.equal(cents(Object.values(y.expenses).reduce((a,b)=>a+b)),cents(y.opex));
      assert.equal(cents(y.flow),cents(y.rent+y.sold-y.opex-y.reserve-y.replacement-y.pvTax-y.tax-y.debt));
      sum+=y.flow;
      assert.equal(y.afterRelief,sum);
    }
    for(const lang of ['fr','it','en','es'])assert.doesNotMatch(report(c,lang,9),/NaN|undefined|Infinity/);
  }
});
test('Tabs, changes, errors, translations, reset and navigation on the portal',async()=>{
  const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
  const dom=new JSDOM(read('index.html'),{url:'https://myapuliatrip.com/#investir',runScripts:'outside-only'});
  const w=dom.window;
  w.scrollBy=w.scrollTo=w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.confirm=()=>true;
  const $=key=>w.document.getElementById(key);
  const set=(key,v)=>{$(key).value=v;$(key).dispatchEvent(new w.Event('input',{bubbles:true}))};
  const old={window:globalThis.window,document:globalThis.document};
  Object.assign(globalThis,{window:w,document:w.document});
  try {
    w.eval(read('accueil/portail.js'));
    await import('../accueil/immobilier/invest.js');
    assert.equal(w.document.querySelectorAll('#sums input').length,Object.keys(starting).length);
    $('sample').click();
    assert.equal($('dash').hidden,false);
    w.document.querySelector('[data-year="8"]').click();
    assert.equal(w.document.querySelector('[data-year="8"]').getAttribute('aria-pressed'),'true');
    $('tab-buy').click();
    set('panelCount','0'); set('notary','0'); set('tax','0');
    assert.equal($('total').textContent.replace(/\D/g,''),'126800');
    $('tab-manage').click(); set('rate','120,50');set('nights','100');set('fees','0');
    assert.equal($('gross').textContent.replace(/\D/g,''),'12050');
    for(const lang of ['it','en','es','fr']){
      $('lang').value=lang;$('lang').dispatchEvent(new w.Event('change'));
      assert.equal($('panelCount').value,'0');
      assert.equal($('rate').value,'120,50');
      assert.equal($('fees').value,'0');
      assert.ok($('arcade').href.endsWith('?lang='+lang));
    }
    set('nights',366); $('tab-dash').click();
    assert.equal($('irIssue').hidden,false);
    assert.equal($('irReport').textContent,'');
    $('irIssue').querySelector('button').click();
    assert.equal(w.document.activeElement.id,'nights');
    set('nights',0);assert.equal($('gross').textContent.replace(/\D/g,''),'0');
    $('reset').click();assert.equal($('total').textContent.replace(/\D/g,''),'0');
    assert.equal(w.localStorage.length,2);
    w.location.hash='cartes';w.dispatchEvent(new w.Event('hashchange'));
    assert.equal($('board').children.length,12);
  } finally {w.close();Object.assign(globalThis,old)}
});
