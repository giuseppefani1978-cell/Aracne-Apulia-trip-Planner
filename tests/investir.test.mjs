import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {starting, example, parse, estimate} from '../accueil/immobilier/estimate.js';
import {cents} from '../accueil/immobilier/flows.js';
import {report} from '../accueil/immobilier/report.js';
import {diso} from '../accueil/immobilier/diso.js';
import {makeFile,sheets,dossier} from '../accueil/immobilier/exports.js';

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
    assert.equal(w.document.querySelectorAll('button[data-file]').length,2);
    const files=[];
    w.HTMLAnchorElement.prototype.click=function(){files.push(this.download)};
    w.document.querySelector('[data-file=xlsx]').click();
    w.document.querySelector('[data-file=pdf]').click();
    assert.deepEqual(files.map(f=>f.split('.').at(-1)),['xlsx','pdf']);
    assert.ok(files.every(f=>f.includes('-A9.')));
    $('tab-buy').click();
    const ref=(key,value)=>{
      const el=w.document.querySelector('[data-guide='+key+']');
      el.value=value;el.dispatchEvent(new w.Event('input',{bubbles:true}));
    };
    ref('refRent','500,00');ref('refArea','100');
    assert.equal($('imu').value,'510');
    for(const k of ['tax','imu','tari'])w.document.querySelector('[data-apply='+k+']').click();
    assert.deepEqual(['tax','imu','tari'].map(k=>$(k).value),['5770','890,4','291,3']);
    set('imu','0');ref('refRent','680');assert.equal($('imu').value,'0');
    set('imu','510');set('tari','240');
    assert.equal($('irSalento'),null);
    assert.doesNotMatch($('investir').textContent,/sur invitation|espace invité/i);
    assert.equal($('investir').querySelectorAll('a[href*="chatgpt.site"]').length,0);
    assert.equal($('investir').querySelectorAll('a[href*="github.com"]').length,0);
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
    for(const id of ['buy','manage','dash']){
      $('tab-'+id).click();
      assert.equal($('irDownloads').closest('[hidden]'),null);
      assert.equal($('irDownloads').querySelectorAll('button[data-file]').length,2);
      for(const type of ['xlsx','pdf'])w.document.querySelector('[data-file='+type+']').click();
    }
    assert.equal(files.length,8);
    $('tab-radar').click();
    const card=selector=>$('radar').querySelector(selector);
    assert.equal($('radar').querySelectorAll('tbody tr').length,3);
    card('[data-compare="0"]').click();card('[data-compare="1"]').click();
    assert.equal($('radar').querySelectorAll('article').length,2);
    for(const type of ['xlsx','pdf'])w.document.querySelector('[data-file='+type+']').click();
    assert.equal(files.length,10);
    assert.match(files[9],/Radar.*pdf/);
    card('[data-use="1"]').click();
    assert.equal($('price').value,'95000');
    assert.equal($('buy').hidden,false);
    assert.ok($('projectName').value.includes('Vernole'));
    set('bank','36000');set('family','12000');set('loanCover','120');
    assert.ok($('firstBank').textContent.includes('400'));
    assert.equal($('firstCover').textContent.replace(/\D/g,''),'120');
    $('tab-dash').click();
    assert.equal($('dash').querySelectorAll('.ir-fullSchedule tbody tr').length,15);
    assert.doesNotMatch($('irReport').textContent,/NaN|undefined|Infinity/);
    w.location.hash='cartes';w.dispatchEvent(new w.Event('hashchange'));
    assert.equal($('board').children.length,12);
  } finally {w.close();Object.assign(globalThis,old)}
});

test('Diso 2026 · secondary home brackets, full ownership and actual purchase costs',()=>{
  const q=diso({price:100000,refRent:500,refArea:100});
  assert.deepEqual([q.imu,q.tari,q.tax,q.notary],[890.40,291.30,5770,2000]);
  assert.deepEqual([75,75.1,125,125.1,175,175.1].map(refArea=>diso({refArea}).persons),[1,2,2,3,3,4]);
  assert.equal(diso({refRent:10}).tax,1100);
  for(const key of ['imu','tari','notary','tax'])assert.equal(diso({})[key],null);
});
test('Loan payments stop independently and exports agree with the selected year',()=>{
  const c=estimate({...example,term:3,familyTerm:6,loanCover:101});
  assert.equal(cents(c.schedule.slice(0,3).reduce((s,z)=>s+z.principal,0)),example.bank);
  assert.equal(cents(c.years[1].bankPay),cents(c.pmt*12));
  assert.equal(c.years[2].bankBalance,0);
  assert.equal(c.years[3].loanInsurance+c.years[3].bankPay,0);
  assert.equal(c.years[5].familyBalance,0);
  assert.equal(c.years[6].debt,0);
  assert.equal(estimate({...starting,loanCover:400}).debt,0);
  for(const z of c.years){
    assert.equal(cents(z.debt),cents(z.interest+z.principal+z.privatePay+z.loanInsurance));
  }
  for(const lang of ['fr','en','it','es']){
    const s=sheets(dossier(c,lang,4));
    assert.equal(s.length,6);
    assert.equal(s[0].rows[18].values[1].v,c.years[4].flow);
    assert.equal(s[3].rows.length,8);
    assert.equal(s[4].rows.length,11);
    assert.equal(Buffer.from(makeFile('xlsx',c,lang,4)).subarray(0,2).toString(),'PK');
    const pdf=Buffer.from(makeFile('pdf',c,lang,4)).toString();
    assert.ok(pdf.startsWith('%PDF-1.4'));
    assert.equal(pdf.match(/\/Subtype \/Link/g).length,7);
    assert.doesNotMatch(pdf,/NaN|undefined|Infinity/);
  }
  assert.equal(sheets(dossier(estimate(example),'fr'))[3].rows.length,22);
});

test('Reopen original Excel locally. Preserve zeros, loan figures and the project name',async()=>{
  const {readWorkbook}=await import('../accueil/immobilier/inputs.js');
  const data={...example,refRent:500,refArea:100,notary:0,tari:0,name:'Marittima & Diso'};
  assert.deepEqual(readWorkbook(makeFile('xlsx',estimate(data),'fr')),data);
  assert.equal(readWorkbook(new Uint8Array([0,5,0])),null);
});
test('Radar JSON import accepts listings and rejects unsafe or incomplete rows',async()=>{
  const {parseListings}=await import('../accueil/immobilier/radar.js');
  const a=parseListings(JSON.stringify([{ville:'Diso',prix:0,surface:100,score:7,url:'javascript:abc'}]));
  assert.equal(a[0].url,'');
  assert.equal(a[0].score,5);
  assert.throws(()=>parseListings('[{}]'));
});
