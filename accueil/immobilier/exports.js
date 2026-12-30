import {starting} from './inputs.js?v=3';
import {formats} from './report.js?v=3';
import {wordsFor} from './text.js?v=3';
import {localInfo,sources} from './diso.js?v=3';
import {workbook} from './workbook.js?v=3';
import {prospectus} from './prospectus.js?v=3';
import {cents} from './flows.js?v=3';

const captions={
  funding:'À la signature, il reste à financer|Al rogito restano da finanziare|The funding gap at closing is|En la firma falta financiar',
  available:'Après l’achat, le budget disponible est de|Dopo l’acquisto rimangono|The cash left after purchase is|Después de la compra quedan',
  neutral:'Les ressources couvrent exactement le coût initial.|Le risorse coprono esattamente il costo iniziale.|Funding exactly covers initial costs.|Los fondos cubren el coste inicial.',
  outflow:'Le déficit à couvrir chaque mois est en moyenne de|Il disavanzo medio mensile è di|The average monthly shortfall is|El déficit mensual medio es de',
  inflow:'La trésorerie disponible par mois atteint en moyenne|La liquidità media mensile è di|Average monthly cash flow is|El flujo mensual medio es de',
  even:'Les entrées et sorties de l’année s’équilibrent.|Le entrate e le uscite annue si equivalgono.|Annual cash flow is balanced.|Ingresos y gastos anuales se equilibran.',
  more:'Nuits supplémentaires pour atteindre l’équilibre hors aides|Notti aggiuntive per il pareggio senza aiuti|Extra nights needed to break even before grants|Noches adicionales para el equilibrio sin ayudas',
  margin:'Marge en nuits au-dessus du seuil hors aides|Notti oltre il pareggio senza contributi|Nights above break-even before grants|Noches sobre el umbral sin ayudas',
  unreachable:'À ce tarif, même 365 nuits ne suffisent pas à couvrir les dépenses hors aides.|A questo prezzo, nemmeno 365 notti coprono le spese senza aiuti.|At this rate even 365 nights cannot cover expenses before grants.|Con esta tarifa ni 365 noches cubren los gastos sin ayudas.',
  noRent:'Vérifiez le prix par nuit et les charges avant de conclure.|Verifica tariffa e costi prima di decidere.|Check the nightly rate and expenses before deciding.|Verifica tarifa y gastos antes de decidir.',
  endBank:'Dernière échéance bancaire|Ultima rata bancaria|Final bank payment|Última cuota bancaria',
  endFamily:'Dernière échéance familiale|Ultima rata in famiglia|Final family payment|Última cuota familiar',
  lowest:'Le solde annuel le plus bas sur dix ans est de|Il saldo annuo più basso in dieci anni è|The lowest annual cash flow over ten years is|El flujo anual más bajo en diez años es de',
  beforeSale:'Hors apport, achat et revente. Les aides différées sont incluses une seule fois.|Esclusi capitale proprio, acquisto e rivendita. Gli aiuti differiti sono inclusi una sola volta.|Excludes equity, purchase and resale. Deferred grants are counted once.|Sin aportación, compra ni reventa. Las ayudas diferidas se cuentan una vez.',
  scheduleNote:'La mensualité bancaire comprend le capital et les intérêts. Le prêt familial est remboursé chaque trimestre à taux zéro. Les moyennes mensuelles lissent ces échéances.|La rata bancaria comprende capitale e interessi. Il prestito familiare è trimestrale a tasso zero. Gli importi mensili sono medie.|Bank payments include principal and interest. The family loan is repaid quarterly at 0%. Monthly figures are averages.|La cuota bancaria incluye capital e intereses. El préstamo familiar se devuelve trimestralmente al 0 %. Los importes mensuales son medias.',
  date:'Simulation du|Simulazione del|Estimate dated|Simulación del',
  snapshotNote:'Ces chiffres reprennent le scénario exporté. Modifiez les hypothèses dans le simulateur pour actualiser toute la projection.|I dati riflettono lo scenario esportato. Modifica le ipotesi nel simulatore per aggiornare la proiezione.|Figures reflect the exported scenario. Change assumptions in the simulator for a fresh projection.|Los datos reflejan el escenario exportado. Cambia las hipótesis en el simulador para actualizar la proyección.',
  running:'Cumul|Cumulato|Running total|Acumulado',
  repayments:'Échéances|Rate|Payments|Cuotas',
  balance:'Capital restant dû|Capitale residuo|Balance outstanding|Capital pendiente',
  sub:'Étude d’investissement immobilier|Studio di investimento immobiliare|Property investment analysis|Estudio de inversión inmobiliaria',
  estimates:'Estimations indicatives. À vérifier sur devis et avis fiscaux.|Stime indicative. Verificare preventivi e avvisi fiscali.|Estimates only. Check quotes and tax notices.|Estimaciones orientativas. Comprueba presupuestos y avisos fiscales.',
  costs:'Décaissements annuels|Uscite annuali|Annual payments|Pagos anuales',
  grant:'Subvention différée|Contributo differito|Deferred grant|Subvención diferida',
  credit:'Déduction fiscale|Detrazione fiscale|Tax relief|Deducción fiscal',
  unit:'Unité|Unità|Unit|Unidad',
  notes:'Commentaire|Commento|Comment|Comentario',
  total:'Total|Totale|Total|Total'
};
export function dossier(c,lang,selected=0){
  const idx=Math.max(0,['fr','it','en','es'].indexOf(lang)), w=wordsFor(lang);
  const a=k=>captions[k].split('|')[idx];
  const fmt=formats(lang), {t,money,num}=fmt, d=c.inputs;
  const years=c.years.slice(0,10),y=years[selected],yr=n=>t('yr')+' '+n;
  const low=years.reduce((x,v)=>v.flow<x.flow?v:x);
  const possible=y.threshold!==null&&y.threshold<=365;
  const gap=cents(c.afterAid), flow=cents(y.flow);
  const notes=[
    gap===0?a('neutral'):a(gap<0?'funding':'available')+' '+money(Math.abs(gap))+'.',
    yr(y.yr)+' · '+(flow===0?a('even'):a(flow<0?'outflow':'inflow')+' '+money(Math.abs(y.flow)/12)+'.'),
    !y.rate?a('noRent'):possible?a(d.nights>=y.threshold?'margin':'more')+' · '+num(Math.abs(d.nights-y.threshold)):a('unreachable'),
    a('lowest')+' '+money(low.flow)+' ('+yr(low.yr)+').'
  ];
  const date=new Intl.DateTimeFormat(['fr-FR','it-IT','en-GB','es-ES'][idx],{timeZone:'Europe/Paris'}).format(new Date());
  const title=String(d.name||'My Apulia Trip').replace(/[\x00-\x1F]/g,' ').slice(0,80);
  const loanKeys=['bankPay','principal','interest','privatePay','loanInsurance','debt'];
  const duration=Math.max(d.bank?d.term:0,d.family?d.familyTerm:0);
  const schedule=c.schedule.slice(0,Math.max(duration,1));
  const totals=Object.fromEntries(loanKeys.map(k=>[k,schedule.reduce((sum,z)=>sum+z[k],0)]));
  const cashLines=[
    ['gross',y.rent],['sold',y.sold],['opex',-y.opex],['before',y.surplus],
    ['reserve',-y.reserve],['replace',-y.replacement],['tax',-y.tax-y.pvTax],
    ['bankPay',-y.bankPay],['privatePay',-y.privatePay],['loanInsurance',-y.loanInsurance],
    ['support',y.grant+y.credit],['cash',y.flow]
  ];
  return {...fmt,...localInfo(lang,d),d,c,y,years,yr,w,a,notes,title,schedule,loanKeys,totals,date,cashLines,sources,
    threshold:possible?y.threshold+' '+t(y.threshold===1?'night':'nights'):t('no')};
}

export function sheets(doc){
  const {c,d,y,yr,w,t,a,years,notes,threshold,items,l,schedule,totals,title,date,cashLines}=doc;
  const num=(v,s=9)=>({v,s}), formula=(v,f)=>({v,f});
  const row=(...values)=>({values}), banner=(...values)=>({values,style:1,height:44});
  const total=(...values)=>({values,style:4,height:32});
  const note=(k,v)=>({values:[k,v],height:65,style:6});
  const summary=[
    banner('MY APULIA TRIP',title),row(a('date'),date),
    row(t('funds'),c.budget),row(t('aid'),c.upfront),row(t('capex')+' · CAPEX',c.total),
    total(t('gap'),formula(c.afterAid,'B3+B4-B5')),
    banner(t('table'),yr(y.yr)),...cashLines.map(([k,v])=>k==='before'?total(t(k),formula(v,'SUM(B8:B10)')):
      k==='cash'?total(t(k),formula(v,'SUM(B11:B18)')):row(t(k),v)),
    row(t('break'),threshold),row(t('ratio'),c.total?num(y.surplus/c.total,3):'—'),
    total(t('cum')+' · 10',years[9].afterRelief),
    ...notes.map((n,i)=>note([w('acquisition'),t('cash'),t('break'),t('timeline')][i],n)),
    note(t('snapshot'),a('snapshotNote'))
  ];
  const purchase=[banner(w('acquisition'),'EUR',t('snapshot')),
    ...['own','bank','family'].map(k=>row(w(k),d[k])),total(t('funds'),formula(c.budget,'SUM(B2:B4)')),
    banner('CAPEX','EUR',a('notes')),
    ...['price','agent','notary','tax','entity','works'].map(k=>row(w(k),d[k])),
    row(w('contingency'),c.capital.building-d.works,num(d.contingency/100,3)),
    row(w('furniture'),d.furniture),row(t('panels'),c.capital.panels),
    row(w('miscCap'),d.miscCap),row(w('loanFees'),d.bank?d.loanFees:0),
    total('CAPEX',formula(c.total,'SUM(B7:B17)')),
    row(t('aid'),c.upfront),total(t('gap'),formula(c.afterAid,'B5+B19-B18')),
    banner(w('funds'),t('amounts'),a('unit')),
    row(w('bankRate'),num(d.bankRate/100,3),'%'),row(w('term'),num(d.bank?d.term:0),w('years')),
    row(w('familyTerm'),num(d.family?d.familyTerm:0),w('years')),
    row(w('pmt'),c.pmt),row(t('quarterly'),c.privatePay/4),row(w('loanCover'),c.loanInsurance)
  ];
  const setup=[banner(t('snapshot'),yr(1),a('unit')),
    ...['rate','nights','fees','unitCost','incomeTax','extraTax','elec','gas','water','insurance','condo','service','other','imu','tari','reserve','growth','inflation','maintenance'].map(input),
    banner(w('pv'),t('amounts'),a('unit')),row(w('power'),num(c.pv.kw,8),w('kilowatts')),row(w('cost'),c.pv.cost),
    ...(c.pv.active&&d.pvMode!=='quote'?['panelCount','panelWatts','panelPrice','installation'].map(input):[]),
    ...(c.pv.active?['yield','self','retail','sell','fixedElec','pvFee','pvTax','loss','replYear','repl'].map(input):[]),
    banner('OPEX',yr(y.yr),'EUR'),...Object.entries(y.expenses).map(([k,v])=>row(t(k),v)),total('OPEX',y.opex)
  ];
  function input(k){
    if(['fees','incomeTax','self','pvTax','loss','growth','inflation','maintenance'].includes(k))
      return row(w(k),num(d[k]/100,3),k==='maintenance'?'pts':'%');
    const unit={panelCount:'',panelWatts:w('watts'),nights:w('nightUnit'),replYear:t('yr'),yield:'kWh',retail:'€/kWh',sell:'€/kWh'}[k];
    return row(w(k),unit==null?d[k]:num(d[k],['panelCount','nights','replYear'].includes(k)?9:8),unit??'€');
  }
  const debtKeys=['principal','interest','bankPay','privatePay','loanInsurance','debt','bankBalance','familyBalance'];
  const credit=[banner(t('yr'),...debtKeys.map(t)),...schedule.map((z,i)=>{
    const n=i+2;
    return row(num(z.yr),z.principal,z.interest,formula(z.bankPay,'B'+n+'+C'+n),z.privatePay,z.loanInsurance,
      formula(z.debt,'SUM(D'+n+':F'+n+')'),z.bankBalance,z.familyBalance);
  }),total(a('total'),...debtKeys.slice(0,6).map((k,j)=>{
    const col='BCDEFG'[j];return formula(totals[k],'SUM('+col+'2:'+col+(1+schedule.length)+')');
  }))];
  const projection=[banner(t('yr'),t('income'),'OPEX',t('before'),t('reserve'),t('replace'),t('tax'),t('debt'),
    a('grant'),a('credit'),t('cash'),t('cum')), ...years.map((z,i)=>{
      const n=i+2;
      return row(num(z.yr),z.income,z.opex,formula(z.surplus,'B'+n+'-C'+n),z.reserve,z.replacement,z.tax+z.pvTax,z.debt,
        z.grant,z.credit,formula(z.flow,`D${n}-SUM(E${n}:H${n})+I${n}+J${n}`),formula(z.afterRelief,'SUM(K2:K'+n+')'));
    })];
  const refs=[banner(l('title'),t('amounts'),l('location'),a('notes')),
    {values:[l('refRent'),d.refRent||'—','€',l('scope')],height:70},
    {values:[l('refArea'),d.refArea?num(d.refArea,8):'—','m²',l('data')],height:55},
    ...items.map(i=>({values:[w(i.key),d[i.key],i.key==='notary'?i.label:i.value??'—',i.note+' '+i.detail],height:120})),
    banner(t('sources'),'Link'),...sources.map(([name,url])=>row(name,{v:'PDF / Web',url,s:7}))];
  return [
    {title:w('dashboard'),rows:summary,widths:[43,56]},
    {title:w('acquisition'),rows:purchase,widths:[44,23,30]},
    {title:w('management'),rows:setup,widths:[51,23,24]},
    {title:t('schedule'),rows:credit,widths:[10,22,18,22,19,21,21,23,23]},
    {title:t('projection'),rows:projection,widths:[9,17,17,20,17,18,17,17,18,17,18,25]},
    {title:t('sources'),rows:refs,widths:[36,19,26,54]}
  ];
}

export function makeFile(kind,c,lang,selected=0) {
  const doc=dossier(c,lang,selected);
  if(kind==='xlsx'){
    // Store just the financial inputs, so the original workbook can be reopened locally.
    const values=c.portal?[...Object.keys(starting),'refRent','refArea'].map(k=>c.inputs[k]??0):null;
    return workbook(sheets(doc),values);
  }
  if(kind==='pdf')return prospectus(doc);
  throw new Error('Unsupported file type');
}
// Keep the generated file available for a second tap in mobile browsers
// which open a preview instead of honouring a download attribute.
export function deliverFile(bytes,filename,type,slot,w) {
  const blob=new Blob([bytes],{type});
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;link.download=filename;
  link.textContent=filename;
  const note=document.createElement('span');
  note.textContent=w('ready');
  slot.replaceChildren(note,link);
  slot.hidden=false;
  link.click();
  const file=typeof window.File==='function' ? new window.File([blob],filename,{type}):null;
  if(file&&window.navigator.canShare?.({files:[file]})&&window.navigator.share){
    const share=document.createElement('button');
    share.type='button';share.textContent=w('saveFile');
    share.onclick=async()=>{
      try{await window.navigator.share({files:[file]})}
      catch(e){if(e.name!=='AbortError')link.click()}
    };
    slot.append(share);
  }
  return ()=>{URL.revokeObjectURL(url);slot.replaceChildren();slot.hidden=true};
}
export function download(button,c,lang,selected,slot){
  const kind=button.dataset.file;
  const type=kind==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const base=(c.inputs.name||'My-Apulia-Trip').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').slice(0,40);
  return deliverFile(makeFile(kind,c,lang,selected),base+'-'+new Date().toISOString().slice(0,10)+'-A'+(selected+1)+'.'+kind,type,slot,wordsFor(lang));
}
