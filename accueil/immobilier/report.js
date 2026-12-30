import {cents} from './flows.js?v=3';
import {wordsFor} from './text.js?v=3';

const labels = {
  files:'Télécharger|Scarica|Download|Descargar',
  excel:'Télécharger Excel|Scarica Excel|Download Excel|Descargar Excel',
  pdf:'Prospectus commenté en PDF|Prospetto PDF commentato|PDF with commentary|Folleto PDF comentado',
  failed:'Téléchargement impossible. Réessayez.|Download non riuscito. Riprova.|Download failed. Please retry.|Error de descarga. Inténtalo de nuevo.',
  split:'Remboursements et assurance|Rimborsi e assicurazione|Repayments and insurance|Reembolsos y seguro',
  bankPay:'Banque hors assurance|Banca senza assicurazione|Bank excl. insurance|Banco sin seguro',
  partPrincipal:'dont capital|di cui capitale|of which principal|de los que capital',
  partInterest:'dont intérêts|di cui interessi|of which interest|de los que intereses',
  principal:'Capital bancaire remboursé|Capitale rimborsato alla banca|Bank principal repaid|Capital bancario devuelto',
  interest:'Intérêts bancaires|Interessi bancari|Bank interest|Intereses bancarios',
  privatePay:'Famille à 0 %|Famiglia a tasso zero|Family at 0%|Familia al 0 %',
  loanInsurance:'Assurance emprunteur|Assicurazione mutuo|Loan insurance|Seguro del préstamo',
  bankBalance:'Reste dû à la banque|Debito residuo banca|Bank balance due|Pendiente al banco',
  familyBalance:'Reste dû à la famille|Debito residuo famiglia|Family balance due|Pendiente a la familia',
  quarterly:'Par trimestre à la famille|Rata trimestrale alla famiglia|Quarterly family instalment|Pago trimestral familiar',
  annualPay:'Par an|All’anno|Annual|Anual',
  monthlyPay:'Moyenne / mois|Media al mese|Monthly avg.|Media mensual',
  homeCover:'Assurance habitation incluse dans les OPEX|Assicurazione casa inclusa nei costi|Home insurance included in OPEX|Seguro de hogar incluido en OPEX',
  sources:'Références|Riferimenti|References|Referencias',
  amounts:'Montants retenus|Importi utilizzati|Amounts used|Importes utilizados',
  schedule:'Échéancier|Ammortamento|Repayments|Calendario',
  projection:'Projection|Proiezione|Projection|Proyección',
  snapshot:'Hypothèses du projet|Ipotesi di progetto|Project assumptions|Hipótesis del proyecto',
  totalPaid:'Total des remboursements|Totale dei pagamenti|Total payments|Total de pagos',
  purchase:'Prix du bien|Prezzo di acquisto|Property price|Precio de compra',
  closing:'Frais et taxes d’achat|Spese e imposte|Closing costs and taxes|Gastos e impuestos',
  building:'Travaux et imprévus|Lavori e imprevisti|Works and contingency|Obras e imprevistos',
  equipment:'Mobilier|Arredi|Furnishings|Mobiliario',
  panels:'Solaire et pose|Fotovoltaico e posa|Solar installation|Instalación solar',
  otherCap:'Autres frais et crédit|Altre spese e mutuo|Other costs and loan fees|Otros gastos y crédito',
  local:'IMU et TARI|IMU e TARI|IMU and TARI|IMU y TARI',
  utilities:'Énergie et eau|Energia e acqua|Utilities|Energía y agua',
  upkeep:'Entretien|Manutenzione|Upkeep|Mantenimiento',
  property:'Assurance, copropriété et divers|Assicurazione, condominio e altro|Insurance, building fees and other|Seguro, comunidad y otros',
  variable:'Location et gestion|Affitto e gestione|Letting and management|Alquiler y gestión',
  pvService:'Entretien solaire|Manutenzione fotovoltaico|Solar upkeep|Mantenimiento solar',
  capex:'Investissement initial|Investimento iniziale|Upfront investment|Inversión inicial',
  opex:'Charges d’exploitation|Costi di gestione|Operating costs|Gastos operativos',
  funds:'Budget disponible|Budget disponibile|Available funds|Presupuesto disponible',
  gap:'Solde à l’achat|Saldo all’acquisto|Balance at purchase|Saldo al comprar',
  short:'À financer|Da finanziare|Funding gap|Falta por financiar',
  aid:'Aide à l’achat|Contributo all’acquisto|Upfront grant|Ayuda a la compra',
  yr:'Année|Anno|Year|Año',
  gross:'Loyers bruts|Affitti lordi|Gross rent|Alquiler bruto',
  sold:'Vente d’électricité|Vendita di energia|Electricity sales|Venta de electricidad',
  income:'Revenus|Entrate|Income|Ingresos',
  before:'Excédent d’exploitation|Margine operativo|Operating surplus|Margen operativo',
  reserve:'Réserve travaux|Fondo lavori|Renovation reserve|Reserva para obras',
  replace:'Remplacement solaire|Sostituzione fotovoltaico|Solar replacement|Sustitución solar',
  tax:'Impôts sur les revenus|Imposte sui redditi|Income taxes|Impuestos sobre la renta',
  debt:'Prêts et assurance|Prestiti e assicurazione|Loan payments and cover|Préstamos y seguro',
  support:'Aides et déductions|Contributi e detrazioni|Grants and tax relief|Ayudas y deducciones',
  cash:'Trésorerie nette|Flusso di cassa netto|Net cash flow|Flujo de caja neto',
  month:'par mois en moyenne|al mese in media|monthly average|al mes de media',
  ratio:'Rendement d’exploitation|Rendimento operativo|Operating yield|Rentabilidad operativa',
  formula:'Excédent / CAPEX|Margine / CAPEX|Surplus / CAPEX|Margen / CAPEX',
  break:'Seuil d’équilibre|Punto di pareggio|Break-even|Punto de equilibrio',
  night:'nuit|notte|night|noche',
  nights:'nuits|notti|nights|noches',
  no:'Inatteignable|Irraggiungibile|Out of reach|Inalcanzable',
  basis:'Au tarif saisi, hors aides|Alla tariffa inserita, senza aiuti|At this rate, before grants|A esta tarifa, sin ayudas',
  table:'Des revenus au solde net|Dalle entrate al saldo netto|From income to cash flow|De los ingresos al saldo neto',
  saving:'Électricité déjà déduite des charges|Risparmio già dedotto dai costi|Energy savings already deducted|Ahorro ya descontado de los gastos',
  timeline:'Trésorerie sur 10 ans|Flussi di cassa a 10 anni|10-year cash flow|Flujo de caja a 10 años',
  cum:'Cumul hors achat et revente|Totale esclusi acquisto e rivendita|Total excluding purchase and resale|Total sin compra ni reventa',
  click:'Sélectionnez une année pour en voir le détail.|Seleziona un anno per vedere i dettagli.|Select a year to see details.|Selecciona un año para ver los detalles.',
  details:'Chiffres par année|Dati per anno|Figures by year|Cifras por año',
  empty:'Aucune dépense saisie|Nessuna spesa inserita|No expenses entered|No hay gastos',
  nothing:'Aucun flux sur la période|Nessun flusso nel periodo|No cash flows in this period|Sin flujos en este periodo',
  plus:'Excédent|Avanzo|Surplus|Superávit',minus:'Déficit|Disavanzo|Deficit|Déficit',
  warning:'Estimations selon vos hypothèses. Les prêts, impôts sur les revenus et réserves sont présentés séparément des OPEX.|Stime basate sulle tue ipotesi. Prestiti, imposte sui redditi e riserve sono separati dagli OPEX.|Based on your assumptions. Loan payments, income taxes and reserves are shown separately from OPEX.|Estimaciones según tus supuestos. Préstamos, impuestos sobre la renta y reservas se muestran aparte de los OPEX.'
};
export function formats(lang) {
  const idx = Math.max(0, ['fr','it','en','es'].indexOf(lang));
  const locale = ['fr-FR','it-IT','en-IE','es-ES'][idx];
  const number = new Intl.NumberFormat(locale,{maximumFractionDigits:3,useGrouping:true});
  const amount = [0,2].map(n=>new Intl.NumberFormat(locale,{style:'currency',currency:'EUR',minimumFractionDigits:n,maximumFractionDigits:n,useGrouping:true}));
  const percent = new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:1});
  return {
    t: key => labels[key].split('|')[idx],
    money: v => Number.isFinite(v) ? amount[Number(!Number.isInteger(cents(v)))].format(cents(v) || 0) : '—',
    pct: v => Number.isFinite(v) ? percent.format(v) : '—',
    num: v => number.format(v),
  };
}
const palette = ['#155679','#159381','#e88945','#7965b0','#d3a028','#5998c1'];

// Only fixed translations and formatted numbers can enter the markup. Project names,
// addresses, notes and raw input strings never enter this renderer.
export function report(c,lang,selected=0) {
  const {t,money,pct,num} = formats(lang);
  const years = c.years.slice(0,10), y = years[selected];
  const w = wordsFor(lang), d = c.inputs;
  const year = n => t('yr')+' '+Number(n);
  const tone = v => cents(v)<0 ? 'ir-loss' : cents(v)>0 ? 'ir-gain' : '';
  function plot(type,parts,total) {
    let end=0;
    const rows = Object.entries(parts).map(([k,v],i)=>({k,v,color:palette[i]}))
      .filter(r=>r.v>0).sort((a,b)=>b.v-a.v);
    const stops = rows.map(({v,color})=>{
      const start = end;
      end += 100 * v / total;
      return color+' '+start+'% '+end+'%';
    });
    const ring=total>0&&stops.length?'conic-gradient('+stops.join(',')+')':'#e5eaf0';
    return `<section class="ir-plot ir-sheet">
      <div class="ir-top"><div><h3>${t(type)}</h3><span>${type==='capex'?'CAPEX':'OPEX · '+year(y.yr)}</span>
      <strong>${money(total)}</strong></div><div class="ir-wheel" aria-hidden="true" style="background:${ring}"></div></div>
      ${rows.length?rows.map(({k,v,color})=>`<div class="ir-part"><i style="background:${color}"></i><span>${t(k)}</span>
      <small>${pct(v/total)}</small><b>${money(v)}</b></div>`).join(''):'<p class="ir-empty">'+t('empty')+'</p>'}
    </section>`;
  }
  const lines=[
    ['gross',y.rent],['sold',y.sold],['opex',-y.opex],['before',y.surplus,true],
    ['reserve',-y.reserve],['replace',-y.replacement],['tax',-y.tax-y.pvTax],
    ['bankPay',-y.bankPay],['privatePay',-y.privatePay],['loanInsurance',-y.loanInsurance],['support',y.grant+y.credit],['cash',y.flow,true]
  ];
  const balances=years.map(v=>cents(v.flow));
  const high=Math.max(0,...balances), low=Math.min(0,...balances);
  const scale=high-low||1, zero=high===low?50:high/scale*100;
  const point=balances.map((v,i)=>{
    const height=100*Math.abs(v)/scale;
    const text=year(i+1)+' · '+money(v);
    return `<button type="button" class="ir-column" data-year="${i}" aria-label="${text}" title="${text}" aria-pressed="${selected===i}">
      <span class="ir-rail"><i class="${tone(v)}" style="top:${v>0?zero-height:zero}%;height:${height}%"></i></span>
      <b>${i+1}</b></button>`;
  }).join('');
  const metric=(label,value,note,cls='')=>`<div><span>${label}</span><b class="${cls}">${value}</b><small>${note}</small></div>`;
  return `<div class="ir-board">
    <div class="ir-metrics">
      ${metric(c.afterAid<0?t('short'):t('gap'),money(Math.abs(c.afterAid)),t('funds')+' '+money(c.budget)+(c.upfront?' + '+t('aid')+' '+money(c.upfront):''),tone(c.afterAid))}
      ${metric(t('cash')+' · '+year(y.yr),money(y.flow),money(y.flow/12)+' '+t('month'),tone(y.flow))}
      ${metric(t('ratio'),pct(c.total ? y.surplus/c.total : null),t('formula'))}
      ${metric(t('break'),y.threshold===null||y.threshold>365?t('no'):num(y.threshold)+' '+t(y.threshold===1?'night':'nights'),t('basis'))}
    </div>
    <section class="ir-sheet ir-repayments">
      <h3>${t('split')} · ${year(y.yr)}</h3>
      <div class="ir-credit">
        <div>
          <div class="ir-payment ir-caption"><span></span><span>${t('annualPay')}</span><span>${t('monthlyPay')}</span></div>
          ${['bankPay','principal','interest','privatePay','loanInsurance','debt'].map(k=>
          `<div class="ir-payment ${k==='debt'?'ir-strong':['principal','interest'].includes(k)?'ir-sub':''}">
            <span>${t(k==='principal'?'partPrincipal':k==='interest'?'partInterest':k)}</span><b>${money(y[k])}</b><b>${money(y[k]/12)}</b></div>`).join('')}
        </div>
        <div>
          ${[[w('own'),d.own],[w('bank'),d.bank],[w('family'),d.family],[t('quarterly'),y.privatePay/4],
               [t('bankBalance'),y.bankBalance],[t('familyBalance'),y.familyBalance]].map(([label,v])=>
            `<div class="ir-line"><span>${label}</span><b>${money(v)}</b></div>`).join('')}
        </div>
      </div>
      <p>${t('homeCover')} · ${money(d.insurance*(1+d.inflation/100)**selected)} · IMU ${money(d.imu*(1+d.inflation/100)**selected)} · TARI ${money(d.tari*(1+d.inflation/100)**selected)}</p>
    </section>
    ${plot('capex',c.capital,c.total)}
    ${plot('opex',y.expenses,y.opex)}
    <section class="ir-sheet">
      <h3>${t('table')} · ${year(y.yr)}</h3>
      ${lines.filter(([k,v])=>v||!['sold','replace','support','reserve'].includes(k)).map(([k,v,bold])=>
        `<div class="ir-line ${bold?'ir-total':''}"><span>${t(k)}</span><b class="${bold?tone(v):''}">${money(v)}</b></div>`).join('')}
      ${y.saving>0?'<p>'+t('saving')+' · '+money(y.saving)+'</p>':''}
    </section>
    <section class="ir-sheet">
      <h3>${t('timeline')}</h3>
      <div class="ir-line"><span>${t('cum')}</span><b class="${tone(years[9].afterRelief)}">${money(years[9].afterRelief)}</b></div>
      <div class="ir-selection"><span>${year(y.yr)} · ${money(y.flow)}</span>
        <span class="ir-key"><i></i>${t('plus')} <i></i>${t('minus')}</span>
      </div>
      <div class="ir-bars" style="--ir-zero:${zero}%">${point}</div>
      <p>${high===0&&low===0?t('nothing'):t('click')}</p>
      <details><summary>${t('details')}</summary>
      <div class="ir-table"><table><thead><tr><th>${t('yr')}</th><th>${t('income')}</th><th>OPEX</th><th>${t('cash')}</th></tr></thead>
      <tbody>${years.map(row=>`<tr><th>${Number(row.yr)}</th><td>${money(row.income)}</td><td>${money(row.opex)}</td><td>${money(row.flow)}</td></tr>`).join('')}</tbody></table></div></details>
    </section>
    ${d.bank||d.family?`<details class="ir-sheet ir-fullSchedule">
      <summary>${t('schedule')} · ${t('debt')}</summary>
      <div class="ir-table" tabindex="0"><table><thead><tr>
        ${['yr','principal','interest','bankPay','privatePay','loanInsurance','debt','bankBalance','familyBalance'].map(k=>'<th scope="col">'+t(k)+'</th>').join('')}
      </tr></thead><tbody>${c.schedule.slice(0,Math.max(d.bank?d.term:0,d.family?d.familyTerm:0)).map(r=>
        '<tr><th scope="row">'+r.yr+'</th>'+['principal','interest','bankPay','privatePay','loanInsurance','debt','bankBalance','familyBalance'].map(k=>'<td>'+money(r[k])+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
    </details>`:''}
    <p class="ir-method">${t('warning')}</p>
  </div>`;
}
