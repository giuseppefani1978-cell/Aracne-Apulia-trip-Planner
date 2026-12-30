import {estimate, starting, example, parse, percent, range} from './estimate.js?v=3';
import {report, formats} from './report.js?v=3';
import {showGuide} from './diso.js?v=3';
import {download} from './exports.js?v=3';
import {readWorkbook} from './inputs.js?v=3';
import {createRadar} from './radar.js?v=3';
import {wordsFor} from './text.js?v=3';

const $ = id => document.getElementById(id);
const root = $('investir');
const tabs = [...root.querySelectorAll('[role=tab]')];
const groups = {
  buy:[
    ['funds',['own','family','bank']],
    ['bankDetails',['bankRate','term','loanCover','loanFees']],
    ['familyDetails',['familyTerm']],
    ['realty',['price','works','agent','notary','tax','furniture','contingency','entity','miscCap','grant']],
    ['pv',['panelCount','panelWatts','panelPrice','installation'],'pvHint']
  ],
  manage:[
    ['rental',['rate','nights','fees','unitCost','incomeTax','extraTax']],
    ['opex',['elec','gas','water','insurance','condo','service','imu','tari','other','reserve']],
    ['solar',['yield','self','retail','sell','fixedElec','pvFee','pvTax','loss','replYear','repl'],'savings'],
    ['trend',['growth','inflation','maintenance']]
  ]
};
let lang, tr, fmt, current='buy', year=0, dirty=false, demo=false, state, invalid=[];
let guide={}, releaseFile, radar;
function clearMessage(){
  if(releaseFile){releaseFile();releaseFile=null}
  $('irFeedback').hidden=true;
  $('irFeedback').replaceChildren();
}
function message(text){
  clearMessage(); $('irFeedback').hidden=false;$('irFeedback').textContent=text;
}
const keys = Object.keys(starting);
const initialString = n => !n?'':String(n).replace('.',lang==='en'?'.':',');
function unit(key) {
  return percent.has(key) ? (key==='maintenance'?'pts':'%') : ({
    familyTerm:tr('years'),term:tr('years'),nights:tr('nightUnit'),panelCount:'',panelWatts:tr('watts'),
    yield:'kWh',retail:'€/kWh',sell:'€/kWh',replYear:''
  }[key] ?? '€');
}
function field(key) {
  const [min,,digits]=range(key);
  return `<label class="ir-field"><span>${tr(key)}</span>
    <span class="ir-entry"><input id="${key}" type="text" inputmode="${min<0?'text':digits?'decimal':'numeric'}"
      autocomplete="off" spellcheck="false" maxlength="24" placeholder="0" aria-label="${tr(key)}" aria-describedby="hint-${key}"><span>${unit(key)}</span></span>
    <small id="hint-${key}" hidden></small></label>`;
}
function localize() {
  const values=Object.fromEntries(keys.map(k=>[k,$(k)?.value]));
  lang=document.documentElement.lang;
  tr=wordsFor(lang);
  clearMessage();
  fmt=formats(lang);
  root.querySelectorAll('[data-i]').forEach(n=>n.textContent=tr(n.dataset.i));
  root.querySelector('.ir-tabs').setAttribute('aria-label',tr('financial'));
  for(const [id,sections] of Object.entries(groups)) {
    $(id).innerHTML=sections.map(([key,fields,hint])=>
      `<fieldset class="ir-group" id="group-${key}">
        <legend>${tr(key)}</legend>
        <div class="ir-fields">${fields.map(field).join('')}</div>
        <div id="info-${key}" class="ir-info"></div>
        ${hint?'<p class="ir-note">'+tr(hint)+'</p>':''}
      </fieldset>`).join('');
  }
  for(const k of keys) {
    const n=values[k];
    $(k).value=n===undefined?initialString(starting[k]):n;
  }
  if(radar)radar.render();
  calculate();
}
function loadValues(values,isSample,restoring=false) {
  if(dirty && !window.confirm(tr(restoring?'restore':isSample?'replace':'confirm')))return false;
  clearMessage();
  for(const k of keys) $(k).value=initialString(values[k]);
  guide={refRent:values.refRent??0,refArea:values.refArea??0};
  $('projectName').value=values.name||'';
  $('irGuide').replaceChildren();
  demo=isSample;
  dirty=isSample||restoring;
  year=0;
  go((demo||restoring)?'dash':'buy');
  return true;
}
function validate(key,active) {
  const input=$(key), value=active?parse(key,input.value):starting[key];
  const hint=$('hint-'+key);
  input.setAttribute('aria-invalid',String(value===null));
  hint.hidden=value!==null;
  if(value===null) {
    const [min,max,precision]=range(key);
    hint.textContent=tr('number')+' '+fmt.num(min)+' – '+fmt.num(max)+' · '+(precision?tr('digits')+' '+precision:tr('whole'));
    invalid.push(key);
  }
  return value;
}
function calculate() {
  invalid=[];
  const data={};
  const bank=parse('bank',$('bank').value)>0, family=parse('family',$('family').value)>0;
  $('group-bankDetails').hidden=!bank;
  $('group-familyDetails').hidden=!family;
  for(const key of keys) data[key]=validate(key,!$(key).closest('fieldset').hidden);
  Object.assign(data,guide,{name:$('projectName').value.trim()});
  state=invalid.length?null:estimate(data);
  const editing=current==='buy'||current==='manage';
  $('irGuide').hidden=!editing;
  $('irProject').hidden=current==='radar';
  for(const button of $('irDownloads').querySelectorAll('[data-file]')){
    button.disabled=invalid.length>0;
    const label=current==='radar'?'radar'+button.dataset.file:button.dataset.file==='xlsx'?'excelButton':'pdfButton';
    button.querySelector('span').textContent=tr(label);
  }
  if(editing)showGuide($('irGuide'),lang,data,
    (key,n)=>{clearMessage();guide[key]=n;dirty=true;calculate()},
    (key,n)=>{clearMessage(); $(key).value=initialString(n);dirty=true;year=0;calculate() });

  $('demo').hidden=!demo;
  $('sample').hidden=demo;
  $('nextTab').textContent=tr(current==='buy'?'next':'view');
  $('irIssue').hidden=!invalid.length;
  $('irIssue').replaceChildren();
  if(invalid.length) {
    const link=document.createElement('button');
    link.type='button';
    link.textContent=tr('incorrect')+' · '+invalid.map(tr).join(', ');
    link.onclick=()=>{const el=$(invalid[0]);go(el.closest('[role=tabpanel]').id);el.focus()};
    $('irIssue').append(link);
  }
  const {num,money,t}=fmt;
  const info=(key,parts)=>{$('info-'+key).innerHTML=state?parts.map(([k,v])=>`<span>${k} <b>${v}</b></span>`).join(''):''};
  info('funds',[[t('funds'),money(state?.budget)]]);
  info('bankDetails',[[tr('pmt'),money(state?.pmt)],[t('interest')+' · '+t('yr')+' 1',money(state?.interest)],
    [t('loanInsurance')+' · '+t('annualPay'),money(state?.loanInsurance)]]);
  info('familyDetails',[[t('quarterly'),money(state?state.privatePay/4:null)],[t('annualPay'),money(state?.privatePay)]]);
  info('realty',data.grant>state?.total?[[tr('zeroGrant'),'']]:[]);
  info('pv',[[tr('power'),num(state?.pv.kw??0)+' '+tr('kilowatts')],[tr('cost'),money(state?.pv.cost)]]);
  info('rental',[[t('gross'),money(state?.rent)]]);
  info('solar',!data.panelCount?[[tr('missingPV'),'']]:
    !data.yield?[[tr('energyHint'),'']]:[[tr('production'),num(state?.production??0)+' kWh'],[tr('saved'),money(state?.saving)]]);
  if(current==='radar'){
    if(!radar)radar=createRadar($('radar'),{
      language:()=>lang, scenario:()=>state, clearMessage,
      use:(record)=>{
        if(dirty&&parse('price',$('price').value)!==record.prix&&!window.confirm(tr('takePrice')))return;
        $('projectName').value=(record.ville+' · '+record.type).slice(0,70);
        $('price').value=initialString(record.prix);
        dirty=true;demo=false;year=0;go('buy');message(tr('priceLoaded'));
      }
    });
    radar.render();
    return;
  }
  if(current==='dash') {
    $('irReport').innerHTML=state?report(state,lang,year):'';
    return;
  }
  const buy=current==='buy';
  const lines=buy?[[t('funds'),'budget',state?.budget],[t('capex')+' · CAPEX','total',state?.total],
    ...(state?.upfront?[[t('aid'),'upfront',state.upfront]]:[])]
    :[[t('gross'),'gross',state?.rent],[t('sold'),'energy',state?.sold],[tr('charges')+' · OPEX','opex',state?.opex],
      [t('tax'),'taxes',state?state.tax+state.pvTax:null],[t('bankPay'),'bankPay',state?.bankPay],[t('privatePay'),'privatePay',state?.privatePay],
      [t('loanInsurance'),'loanInsurance',state?.loanInsurance],
      ...(state?.reserve?[[t('reserve'),'reserves',state.reserve]]:[]),...(state?.replacement?[[t('replace'),'replacement',state.replacement]]:[])];
  const main=buy?state?.afterAid:state?.flow;
  const mainLabel=buy?tr(main<0?'missing':'remain'):t('cash');
  const mainValue=money(buy?Math.abs(main):main);
  const fraction=state?(buy?(state.budget+state.upfront?state.total/(state.budget+state.upfront):state.total?1:0):
      state.income?(state.income-state.flow)/state.income:state.flow<0?1:0):0;
  const row=([label,key,value])=>`<div><span>${label}</span><b id="${key}">${money(value)}</b></div>`;
  $('results').innerHTML=`<h2>${buy?tr('summary'):t('yr')+' 1'}</h2>
    ${lines.map(row).join('')}
    ${buy&&(bank||family)?`<h3>${tr('borrow')}</h3>
      ${row([t('bankPay'),'firstBank',state?.bankPay])}
      ${row([t('privatePay'),'firstFamily',state?.privatePay])}
      ${row([t('loanInsurance'),'firstCover',state?.loanInsurance])}`:''}
    ${bank||family?row([tr('loanMonth'),'firstAverage',state?state.debt/12:null]):''}
    <div class="ir-meter" aria-hidden="true"><i id="bar" style="width:${Math.min(1,Math.max(0,fraction))*100}%"></i></div>
    <span id="gapText">${mainLabel}</span><strong id="gap">${mainValue}</strong>
    ${buy?row([tr('limit'),'limit',state?.limit]):row([t('month'),'monthly',state?state.flow/12:null])}`;
  $('results').classList.toggle('ir-negative',main<0);
  $('irQuick').innerHTML=`<span>${buy?'CAPEX':'OPEX'} <b>${money(buy?state?.total:state?.opex)}</b></span><span class="${main<0?'ir-deficit':''}">${mainLabel} <b>${mainValue}</b></span>`;
}
function go(id) {
  clearMessage();
  current=id;
  tabs.forEach(b=>{
    const active=b.dataset.tab===id;
    b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;
    $(b.dataset.tab).hidden=!active;
  });
  root.querySelector('.ir-editor').hidden=id==='dash'||id==='radar';
  $('irQuick').hidden=id==='dash'||id==='radar';
  calculate();
  $('tab-'+id).focus({preventScroll:true});
  if(root.getBoundingClientRect().top<0) root.scrollIntoView({block:'start'});
}
root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {tab,open,year:pick}=button.dataset;
  if(button.dataset.file && state) {
    clearMessage();
    try{
      releaseFile=current==='radar'?radar.exportFile(button.dataset.file,$('irFeedback')):
        download(button,state,lang,current==='dash'?year:0,$('irFeedback'));
    }catch(error){message(fmt.t('failed'));console.error(error)}
    return;
  }
  if(tab||open)go(tab||open);
  if(pick!==undefined) {
    const focused=button.matches(':focus-visible');
    const before=button.getBoundingClientRect().top;
    clearMessage();year=Number(pick);
    calculate();
    const next=root.querySelector('[data-year="'+pick+'"]');
    if(focused)next.focus({preventScroll:true});
    window.scrollBy(0,next.getBoundingClientRect().top-before);
  }
});
root.querySelector('.ir-tabs').addEventListener('keydown',e=>{
  const i=tabs.indexOf(e.target);
  const n=tabs.length;
  const next={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
  if(next!==undefined){e.preventDefault();go(tabs[next].dataset.tab)}
});
$('sums').addEventListener('input',()=>{clearMessage();dirty=true;year=0;calculate()});
$('projectName').addEventListener('input',()=>{clearMessage();dirty=true;calculate()});
$('irImport').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file)return;
  try {
    const data=file.size<=1000000&&readWorkbook(await file.arrayBuffer());
    if(!data)throw Error();
    if(loadValues(data,false,true))message(tr('restored'));
  }catch{message(tr('xlsxError'))}
};
$('sums').addEventListener('submit',e=>e.preventDefault());
$('sums').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur()}});
$('reset').onclick=()=>loadValues(starting,false);
$('sample').onclick=()=>loadValues(example,true);
$('nextTab').onclick=()=>go(current==='buy'?'manage':'dash');
document.addEventListener('apulia-language',localize);
window.addEventListener('pageshow',calculate);
localize();
