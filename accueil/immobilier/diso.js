import {cents} from './flows.js?v=3';
import {formats} from './report.js?v=3';
import {wordsFor} from './text.js?v=3';

// One reference scenario, never an assumption about the address of a project.
export const sources = [
  [
    "IMU · Diso, del. 2 / 26.02.2026",
    "https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_imu/download_lib.php?key=0900f23080b18a98&nome=18531_DIMUNIC-13le26d305d.pdf"
  ],
  [
    "IMU · MEF, base imponibile",
    "https://finanze.gov.it/it/fiscalita/fiscalita-regionale-e-locale/Imposta-municipale-propria-IMU/disciplina-del-tributo/base-imponibile/"
  ],
  [
    "TARI · Diso, art. 15, 19",
    "https://diso-api.municipiumapp.it/s3/2562/allegati/regolamento-tari_def-2026.pdf"
  ],
  [
    "TARI · Diso, tariffe 2026",
    "https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_at/download_lib.php?key=0900f23080c7b9dc&nome=432012_DIMUNIC-13le26d305d-at1.pdf"
  ],
  [
    "TARI · Diso, del. 21 / 31.07.2026",
    "https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_at/download_lib.php?key=0900f23080c7b9cc&nome=432012_DIMUNIC-13le26d305d.pdf"
  ],
  [
    "Acquisto · Agenzia delle Entrate",
    "https://www1.agenziaentrate.gov.it/web_app_entrate/guida_acquisto_casa.html"
  ],
  [
    "Puglia · Gruppo La Fenice",
    "https://www.gruppolafenice.com/rogito-notarile-puglia/"
  ]
];
const rates = [[.61,116.31],[.72,198.19],[.82,228.43],[.88,279.73]];
export function diso(d) {
  const {price,refRent:r,refArea:a}=d;
  const band=price<=100000?[1500,2500]:price<=250000?[2500,4000]:
    price<=500000?[3500,6000]:price<=1000000?[5000,9000]:[8000,15000];
  const persons=!a?0:a<=75?1:a<=125?2:a<=175?3:4;
  const [fixed,variable]=rates[persons-1]??[0,0];
  return {band:price>0?band:null,notary:price>0?(band[0]+band[1])/2:null,
    tax:r>0?cents(Math.max(1000,r*1.05*120*.09)+100):null,
    imu:r>0?cents(r*1.05*160*.0106):null,persons,fixed,variable,
    tari:a>0?cents((fixed*a+variable)*1.05+7.6):null};
}

const hints={
 location:'Repères locaux|Riferimenti locali|Local benchmarks|Referencias locales',
 title:'Marittima di Diso · Diso (LE) · Puglia · 2026',
 scope:'Résidence secondaire ordinaire, détenue à 100 % pendant 12 mois. Demandez les derniers avis au vendeur.|Seconda casa ordinaria, proprietà al 100% per 12 mesi. Chiedi gli ultimi avvisi al venditore.|Standard second home, full ownership for 12 months. Ask the seller for the latest bills.|Segunda vivienda ordinaria, propiedad al 100 % por 12 meses. Pide los últimos recibos al vendedor.',
 policy:'Chaque bouton copie un montant dans le projet. Si les hypothèses changent, appliquez-le à nouveau ou corrigez-le à la main, même à zéro.|Ogni pulsante copia un importo nel progetto. Se le ipotesi cambiano, applicalo di nuovo o modificalo a mano, anche a zero.|Each button copies one amount. If assumptions change, apply again or edit manually, including zero.|Cada botón copia un importe. Si cambian las hipótesis, vuelve a aplicarlo o edítalo a mano, incluso a cero.',
 refRent:'Revenu cadastral annuel|Rendita catastale annua|Annual cadastral income|Renta catastral anual',
 refArea:'Surface imposable TARI|Superficie imponibile TARI|Taxable TARI area|Superficie sujeta a TARI',
 notary:'Fourchette indicative en Pouilles, hors taxes d’achat. Demander un devis TTC avec l’acte de prêt séparé.|Stima pugliese, imposte escluse. Chiedi un preventivo IVA inclusa con atto di mutuo separato.|Puglia benchmark excluding purchase taxes. Request a VAT-inclusive quote separating the mortgage deed.|Estimación de Apulia sin impuestos de compra. Solicita presupuesto con IVA y escritura hipotecaria aparte.',
 tax:'Achat sans TVA, sans avantage prima casa, sur demande si éligible au prezzo-valore. 9 % de la rendita × 1,05 × 120, minimum 1 000 €, puis 50 € + 50 €.|Acquisto senza IVA né benefici prima casa. Prezzo-valore su richiesta se ammesso. 9% della rendita × 1,05 × 120, minimo 1.000 €, più 50 € + 50 €.|No VAT or first-home relief. If eligible, request prezzo-valore. 9% of rendita × 1.05 × 120, minimum €1,000, plus €50 + €50.|Sin IVA ni beneficio de primera vivienda. Solicitar prezzo-valore si procede. 9 % de la rendita × 1,05 × 120, mínimo 1.000 €, más 50 € + 50 €.',
 imu:'Impôt foncier annuel. Habitation de catégorie A hors A/10, rendita × 1,05 × 160 × 1,06 %.|Imposta annua. Abitazione di categoria A esclusa A/10, rendita × 1,05 × 160 × 1,06%.|Annual property tax. Category A excluding A/10, rendita × 1.05 × 160 × 1.06%.|Impuesto anual. Vivienda de categoría A excepto A/10, rendita × 1,05 × 160 × 1,06 %.',
 tari:'Déchets, usage domestique non-résident. Occupants selon la surface. TEFA 5 % et ARERA 7,60 € inclus, sans réduction. En location touristique, faites confirmer la catégorie par Diso.|Rifiuti, uso domestico non residente. Occupanti in base ai m². Inclusi TEFA 5% e ARERA 7,60 €, senza riduzioni. Per affitti turistici verifica la categoria con Diso.|Waste, non-resident household. Occupancy by area. Includes 5% TEFA and €7.60 ARERA, no reductions. Confirm the category for holiday lets with Diso.|Residuos, hogar no residente. Ocupantes según superficie. Incluye TEFA del 5 % y ARERA de 7,60 €, sin descuentos. Confirma la categoría turística con Diso.',
 people:'Occupants retenus|Occupanti stimati|Assumed occupants|Ocupantes estimados',
 apply:'Appliquer|Applica|Apply|Aplicar',
 middle:'Retenir le milieu|Usa il valore medio|Use midpoint|Usar valor medio',
 value:'Dans le projet|Nel progetto|In project|En el proyecto',
 missing:'Renseignez le champ correspondant|Inserisci il dato richiesto|Enter the relevant value|Completa el campo correspondiente',
 data:'La rendita figure sur la visura catastale. Relevez les m² sur l’avis TARI.|Trovi la rendita nella visura catastale e i m² nell’avviso TARI.|Find rendita on the visura catastale and m² on the TARI bill.|Consulta la rendita en la visura catastale y los m² en el recibo TARI.'
};
export function localInfo(lang,d) {
  const idx=Math.max(0,['fr','it','en','es'].indexOf(lang));
  const l=k=>hints[k].split('|')[idx]??hints[k];
  const {money,num}=formats(lang), ref=diso(d);
  const items=['notary','tax','imu','tari'].map(key=>{
    const value=ref[key];
    const label=key==='notary'&&ref.band?ref.band.map(money).join(' – '):money(value);
    const detail=key==='tari'&&ref.persons?
      l('people')+' · '+ref.persons+'  /  ('+num(d.refArea)+' m² × '+money(ref.fixed)+' + '+money(ref.variable)+') × '+num(1.05)+' + '+money(7.6):'';
    return {key,value,label,detail,note:l(key),actual:money(d[key])};
  });
  return {l,items,ref};
}

// Keep the two input nodes stable while users type a decimal separator.
// Only fixed labels, verified links and formatted numbers enter this markup.
export function showGuide(el,lang,d,change,apply) {
  const {l,items}=localInfo(lang,d), w=wordsFor(lang);
  if(el.dataset.locale!==lang || !el.firstChild){
    const wasOpen=!!el.querySelector('details')?.open;
    el.dataset.locale=lang;
    el.innerHTML=`<details class="ir-guide" ${wasOpen?'open':''}>
      <summary>${l('location')} · ${l('title')}<small>${w('notary')} · ${w('tax')} · IMU · TARI</small></summary>
      <p>${l('scope')} ${l('policy')}</p>
      <div class="ir-lookup">${['refRent','refArea'].map((key,i)=>`<label>${l(key)} ${i?'(m²)':'(€)'}
        <input type="text" inputmode="decimal" autocomplete="off" maxlength="13" data-guide="${key}" placeholder="Ex. ${i?'100':'500'}"></label>`).join('')}</div>
      <small>${l('data')}</small><div class="ir-examples"></div>
      <nav>${sources.map(([name,url])=>`<a href="${url.replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`).join('')}</nav>
    </details>`;
  }
  for(const field of el.querySelectorAll('[data-guide]')){
    const key=field.dataset.guide;
    if(document.activeElement!==field) {
      field.value=d[key]>0?String(Number(d[key])).replace('.',lang==='en'?'.':','):'';
      field.removeAttribute('aria-invalid');
    }
    field.oninput=()=>{
      const raw=field.value.trim().replace(/\s/g,'').replace(',','.');
      const valid=!raw||(/^\d+(?:\.\d{0,2})?$/.test(raw)&&Number(raw)<=1000000);
      field.setAttribute('aria-invalid',String(!valid));
      change(key,valid?Number(raw):0);
    };
  }
  el.querySelector('.ir-examples').innerHTML=items.map(({key,label,value,note,detail,actual})=>
    `<div><div class="ir-line"><b>${w(key)}</b><strong>${label}</strong></div>
    <p>${note}</p>${detail?'<p>'+detail+'</p>':''}
    <div class="ir-line"><small>${l('value')} · ${actual}</small>
    ${value===null?'<small>'+ (key==='notary'?w('price'):key==='tari'?l('refArea'):l('refRent'))+' ?</small>':
      `<button type="button" data-apply="${key}">${key==='notary'?l('middle'):l('apply')} · ${formats(lang).money(value)}</button>`}
    </div></div>`).join('');
  el.onclick=e=>{
    const button=e.target.closest('button[data-apply]');
    if(!button)return;
    const item=items.find(r=>r.key===button.dataset.apply);
    if(item&&Number.isFinite(item.value))apply(item.key,item.value);
  };
}
