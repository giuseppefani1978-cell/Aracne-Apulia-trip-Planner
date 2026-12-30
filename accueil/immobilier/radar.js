import {shore,towns,major} from './coast.js?v=3';
import {estimate} from './estimate.js?v=3';
import {formats} from './report.js?v=3';
import {wordsFor} from './text.js?v=3';
import {deliverFile} from './exports.js?v=3';
import {workbook} from './workbook.js?v=3';
import {pdfDocument} from './pdf.js?v=3';

// Read the Radar Immobilier JSON format. Never copy HTML or URLs into the
// application without validating them. A simulation is separate from listings.
const key='immoLecceData';
const text=(v,n=90)=>String(v??'').trim().slice(0,n);
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const number=v=>Number(String(v??'').replace(/\s/g,'').replace(',','.'));
const palette=['#11567c','#138777','#de8345','#8166ae','#d0a137','#4a89aa'];
const phrases={
  title:'Radar immobilier|Radar immobiliare|Property radar|Radar inmobiliario',
  help:'Comparez jusqu’à trois biens. Simuler reprend le prix et conserve vos autres hypothèses.|Confronta fino a tre immobili. Simula usa il prezzo e mantiene le altre ipotesi.|Compare up to three properties. Simulate uses the price and keeps your other assumptions.|Compara hasta tres propiedades. Simular usa el precio y conserva los demás valores.',
  samples:'Exemples fictifs|Esempi di fantasia|Sample listings|Ejemplos ficticios',
  zones:'Répartition par zone|Ripartizione per zona|By area|Distribución por zona',
  map:'Carte des biens|Mappa degli immobili|Property map|Mapa de propiedades',
  approx:'Emplacements indicatifs|Posizioni indicative|Approximate locations|Ubicaciones aproximadas',
  none:'Aucun bien enregistré|Nessun immobile salvato|No saved listings|Ninguna propiedad guardada',
  add:'Ajouter un bien|Aggiungi immobile|Add listing|Añadir propiedad',
  save:'Enregistrer sur cet appareil|Salva su questo dispositivo|Save on this device|Guardar en este dispositivo',
  erase:'Vider l’historique|Svuota cronologia|Clear history|Borrar historial',
  clear:'Supprimer toutes les annonces du radar sur cet appareil ?|Eliminare tutti gli annunci su questo dispositivo?|Remove all listings from this device?|¿Eliminar todos los anuncios de este dispositivo?',
  history:'Annonces|Annunci|Listings|Anuncios',
  compare:'Comparer|Confronta|Compare|Comparar',
  comparing:'Comparatif|Confronto|Comparison|Comparativa',
  same:'Les chiffres utilisent les paramètres de gestion et de financement en cours. Seul le prix d’achat varie.|I valori usano le ipotesi correnti di gestione e finanziamento. Varia solo il prezzo di acquisto.|Only the purchase price varies. Financing and operating assumptions are held constant.|Solo cambia el precio de compra. Se mantienen los valores de gestión y financiación.',
  excel:'Les exports du radar reprennent les biens cochés ou, sans sélection, toutes les annonces.|Le esportazioni includono gli annunci selezionati o tutti se non ci sono selezioni.|Files include checked listings or all listings when none are checked.|Los archivos incluyen los anuncios seleccionados o todos si no hay selección.',
  use:'Simuler|Simula|Simulate|Simular',
  import:'Importer JSON|Importa JSON|Import JSON|Importar JSON',
  export:'Exporter JSON|Esporta JSON|Export JSON|Exportar JSON',
  date_ajout:'Date|Data|Date|Fecha',ville:'Localité|Località|Location|Localidad',
  zone:'Zone|Zona|Area|Zona',type:'Type de bien|Tipologia|Property type|Tipo',
  prix:'Prix|Prezzo|Price|Precio',surface:'Surface|Superficie|Size|Superficie',
  exterieur:'Extérieur|Esterno|Outdoor space|Exterior',notes:'Notes|Note|Notes|Notas',
  score:'Note|Voto|Score|Puntuación',url:'Annonce|Annuncio|Listing|Anuncio',
  edit:'Modifier|Modifica|Edit|Editar', remove:'Supprimer|Elimina|Remove|Eliminar',
  confirm:'Supprimer cette annonce ?|Eliminare questo annuncio?|Remove this listing?|¿Eliminar este anuncio?',
  failed:'Données invalides. Vérifiez la localité, le prix, les m² et le format du fichier.|Dati non validi. Verifica località, prezzo, m² e formato.|Check the location, price, floor area and file format.|Comprueba localidad, precio, m² y formato.',
  limit:'Sélection limitée à trois biens.|Puoi scegliere fino a tre immobili.|Select up to three properties.|Elige hasta tres propiedades.',
  storage:'Stockage indisponible. Exportez votre liste avant de fermer.|Salvataggio non disponibile. Esporta prima di chiudere.|Storage unavailable. Export before closing.|Almacenamiento no disponible. Exporta antes de cerrar.',
  reset:'Recentrer|Centra|Recenter|Centrar',
  lat:'Latitude|Latitudine|Latitude|Latitud',lng:'Longitude|Longitudine|Longitude|Longitud',
  view:'Voir l’annonce|Vedi annuncio|View listing|Ver anuncio',
  optional:'Coordonnées facultatives|Coordinate facoltative|Optional coordinates|Coordenadas opcionales',
  more:'Détails|Dettagli|Details|Detalles'
};
const language=lang=>{
  const i=Math.max(0,['fr','it','en','es'].indexOf(lang));
  return k=>phrases[k].split('|')[i];
};

export function listing(obj) {
  if(!obj||typeof obj!=='object')throw Error('listing');
  const ville=text(obj.ville),prix=number(obj.prix),surface=number(obj.surface);
  if(!ville||!(prix>=0&&prix<=1e8&&surface>0&&surface<=1e6)||!text(obj.prix))throw Error('values');
  let url='';
  try{const u=new URL(text(obj.url,1800));if(/^https?:$/.test(u.protocol))url=u.href}catch{}
  const coordinate=(k,limit)=>text(obj[k])&&Math.abs(number(obj[k]))<=limit?number(obj[k]):null;
  return {ville,prix:Math.round(prix*100)/100,surface,zone:text(obj.zone)||'—',type:text(obj.type)||'—',
    date_ajout:text(obj.date_ajout,15),exterieur:text(obj.exterieur),notes:text(obj.notes,700),url,
    score:Math.min(5,Math.max(0,Math.round(number(obj.score)||0))),lat:coordinate('lat',90),lng:coordinate('lng',180)};
}
export function parseListings(raw) {
  const values=JSON.parse(raw);
  if(!Array.isArray(values)||values.length>1500)throw Error('format');
  return values.map(listing);
}

// These are illustrative listings from the original radar. They are never
// written to local storage unless someone explicitly edits and saves a listing.
const samples=[
  ['Castro','Côte Adriatique','Appartement',135000,75,'Terrasse',5,40.0069,18.4286],
  ['Vernole','Lecce Est','Villa',95000,90,'Jardin',4,40.3238,18.2974],
  ['Spongano','Arrière-pays','Maison de village',110000,110,'Cour',3,40.0189,18.3672]
].map(([ville,zone,type,prix,surface,exterieur,score,lat,lng])=>listing({ville,zone,type,prix,surface,exterieur,score,lat,lng,date_ajout:'2026-08-16'}));
function geo(r) {
  if(r.lat!==null&&r.lng!==null)return [r.lng,r.lat];
  const found=towns.find(t=>t[2].toLowerCase()===r.ville.toLowerCase());
  if(found)return found.slice(0,2);
  return /^(marittima( di diso)?|diso)$/i.test(r.ville)?[18.4,40.0]:null;
}
function mapView(rows,active,zoom,l){
  const center=zoom>1&&rows[active]?geo(rows[active]):null;
  const [lon,lat]=center||[18.16,40.155];
  const pos=([x,y])=>[+(260+(x-lon)*353*zoom).toFixed(2),+(163+(lat-y)*450*zoom).toFixed(2)];
  const roads=major.map(road=>'<polyline points="'+road.map(i=>pos(towns[i])).join(' ')+'"/>').join('');
  const visible=(x,y)=>x>8&&x<512&&y>16&&y<310;
  const pins=rows.map((r,i)=>{
    const coords=geo(r);if(!coords)return '';
    const [x,y]=pos(coords);if(!visible(x,y))return '';
    return `<button type="button" class="radar-pin" aria-pressed="${i===active}" data-pin="${i}"
      style="left:${100*x/520}%;top:${100*y/326}%" aria-label="${escape(r.ville)}">${i+1}</button>`;
  }).join('');
  return `<div class="radar-map"><svg aria-hidden="true" viewBox="0 0 520 326">
    <rect width="520" height="326" fill="#c5e5ee"/>
    <polygon fill="#eef0d7" stroke="#81bbbc" stroke-width="2" points="${shore.map(pos).join(' ')}"/>
    <g fill="none" stroke="#dfc8a9" stroke-width="1.5">${roads}</g>
    ${[0,5,7,8,11,12,13,18,24,25,10,37].map(i=>{
      const [x,y]=pos(towns[i]);return visible(x,y)?`<circle cx="${x}" cy="${y}" r="2.4" fill="#698078"/><text x="${x}" y="${y-6}" text-anchor="middle" fill="#405e60" font-size="13">${towns[i][2]}</text>`:'';
    }).join('')}
    </svg>${pins}<div class="radar-controls"><button type="button" data-zoom="1" aria-label="Zoom +">+</button>
    <button type="button" data-zoom="-1" aria-label="Zoom −">−</button><button type="button" data-zoom="0">${l('reset')}</button></div></div>`;
}
function areaPlot(rows,l) {
  const areas=new Map();
  for(const a of rows)areas.set(a.zone,(areas.get(a.zone)||0)+1);
  let progress=0;
  const groups=[...areas].sort((a,b)=>b[1]-a[1]).map(([name,n],i)=>{
    const start=progress;progress+=100*n/rows.length;
    return {name,n,from:start,to:progress,color:palette[i%palette.length]};
  });
  const wheel=groups.length?'conic-gradient('+groups.map(g=>g.color+' '+g.from+'% '+g.to+'%').join(',')+')':'#e5eaf0';
  return `<div class="radar-chart"><div class="radar-ring" style="background:${wheel}"><strong>${rows.length}</strong></div>
    <div>${groups.map(g=>`<div><i style="background:${g.color}"></i><span>${escape(g.name)}</span><b>${g.n}</b></div>`).join('')||l('none')}</div></div>`;
}

function radarReport(data,c,lang,kind,sample){
  const l=language(lang),{t,money,num}=formats(lang);
  const title=l('title')+(sample?' · '+l('samples'):'');
  const metrics=r=>estimate({...c.inputs,price:r.prix});
  const columns=[l('ville'),l('prix'),'€/m²','CAPEX','OPEX',t('cash')+' · '+t('yr')+' 1'];
  const numbers=data.map(r=>{
    const a=metrics(r);return [r.ville,r.prix,r.prix/r.surface,a.total,a.opex,a.flow];
  });
  if(kind==='xlsx'){
    return workbook([
      {title:l('history'),widths:[16,24,24,24,14,20,20,24,13,22,44],
        rows:[{style:1,values:[l('date_ajout'),l('ville'),l('zone'),l('type'),'m²',l('prix'),'€/m²',l('exterieur'),l('score'),l('url'),l('notes')]},
          ...data.map(r=>({height:54,values:[r.date_ajout,r.ville,r.zone,r.type,{v:r.surface,s:8},r.prix,r.prix/r.surface,r.exterieur,{v:r.score,s:9},
             r.url?{v:l('view'),s:7,url:r.url}:'',r.notes]}))]},
      {title:l('comparing'),widths:[30,20,18,22,22,26],rows:[{style:1,values:columns},
        ...numbers.map(values=>({values})),{height:55,values:[title,l('same')],style:6}]}
    ]);
  }
  const doc=pdfDocument();
  for(let n=0;n<Math.max(1,data.length);n+=10){
    doc.page();doc.box(0,0,595,6,'087465');
    doc.text('MY APULIA TRIP    /    '+l('comparing'),36,40,11,'087465',true);
    doc.text(title,36,77,22,'12384B',true);
    doc.paragraph(l('same'),36,100,10,'496373',510);
    doc.box(36,132,523,29,'12384B');
    const xs=[42,217,283,373,456,551],widths=[93,74,60,84,78,88];
    columns.forEach((v,j)=>doc.text(v,xs[j],151,9,'FFFFFF',true,widths[j],j>0));
    numbers.slice(n,n+10).forEach((fields,i)=>{
      const r=data[n+i], top=164+i*60;
      doc.box(36,top,523,57,i%2?'F1F6F7':'E3F2EF');
      fields.forEach((v,j)=>doc.text(j?money(v):v,xs[j],top+18,10,'12384B',true,widths[j],j>0));
      doc.text([r.type,num(r.surface)+' m²',r.zone,r.exterieur,r.score+'/5'].join('   ·   '),42,top+34,9,'496373',false,490);
      doc.text(r.notes,42,top+48,8.5,'496373',false,383);
      if(r.url){doc.text(l('view'),549,top+48,9,'087465',true,105,true);doc.link(encodeURI(r.url),432,top+35,118,20)}
    });
    if(!data.length)doc.text(l('none'),36,192,11,'496373');
    doc.text(t('yr')+' 1   /   '+l('history')+' · '+data.length,36,807,10,'087465',true);
    doc.text(1+n/10+' / '+Math.max(1,Math.ceil(data.length/10)),555,807,10,'12384B',true,85,true);
  }
  return doc.bytes();
}

export function createRadar(host,{language:current,scenario,clearMessage,use}) {
  let records=samples, sample=true,active=0,zoom=1,selected=new Set(),alert='',edit=null,lang;
  try{
    const raw=window.localStorage.getItem(key);
    if(raw!==null){records=parseListings(raw);sample=false}
  }catch{alert='storage'}
  function save(next) {
    records=next;sample=false;selected.clear();active=0;edit=null;zoom=1;alert='';
    try{window.localStorage.setItem(key,JSON.stringify(records))}catch{alert='storage'}
    render();
  }
  function render(){
    lang=current();
    const l=language(lang),{money,num,t}=formats(lang),c=scenario();
    const label=name=>l(name);
    const button=(k,i,caption,cls='')=>`<button type="button" class="radar-btn ${cls}" data-${k}="${i}">${caption}</button>`;
    const project=i=>button('use',i,l('use'),'radar-primary');
    const link=r=>r.url?`<a href="${escape(r.url)}" rel="noopener noreferrer" target="_blank">${l('view')} ↗</a>`:'';
    const rows=records.map((r,i)=>`<tr>
      <td><label class="radar-check"><input type="checkbox" data-compare="${i}" aria-label="${l('compare')} ${escape(r.ville)}" ${selected.has(i)?'checked':''}><span>${i+1}</span></label></td>
      <td><button class="radar-place" type="button" data-focus="${i}">${escape(r.ville)}</button><small>${escape(r.zone)}</small></td>
      <td>${escape(r.type)}<small>${escape(r.exterieur)}</small></td><td>${num(r.surface)} m²</td>
      <td><b>${money(r.prix)}</b><small>${money(r.prix/r.surface)}/m²</small></td>
      <td><span class="radar-stars" aria-label="${r.score}/5">${'★'.repeat(r.score)+'☆'.repeat(5-r.score)}</span><small>${escape(r.date_ajout)}</small></td>
      <td>${project(i)} ${button('edit',i,l('edit'))}</td></tr>`).join('');
    const comparisons=[...selected].map(i=>{
      const r=records[i],a=c?estimate({...c.inputs,price:r.prix}):null;
      return `<article><h4>${escape(r.ville)}</h4><strong>${money(r.prix)}</strong>
        <p>${escape(r.type)} · ${num(r.surface)} m² · ${money(r.prix/r.surface)}/m²</p>
        <p>${escape(r.exterieur)} · ${escape(r.zone)} · ${r.score}/5</p>
        ${a?[['CAPEX',a.total],['OPEX',a.opex],[t('cash')+' · '+t('yr')+' 1',a.flow]].map(([k,v])=>`<div class="ir-line">${k}<b>${money(v)}</b></div>`).join(''):''}
        <p>${escape(r.notes)}</p>${project(i)} ${link(r)}</article>`;
    }).join('');
    const r=records[active];
    const draft=edit===null?null:records[edit]||{date_ajout:new Date().toISOString().slice(0,10),score:3};
    const field=(k,type='text',rules='')=>`<label>${label(k)}${k==='prix'?' (€)':k==='surface'?' (m²)':''}
        <input name="${k}" type="${type}" ${rules} value="${escape(draft[k]??'')}"></label>`;
    host.innerHTML=`<div class="radar-head">
      <h2>${l('title')}</h2>${sample?'<span>'+l('samples')+'</span>':''}
      ${button('edit',-1,l('add'),'radar-primary')}
      <label class="radar-btn ir-import"><input type="file" accept=".json,application/json" data-json>${l('import')}</label>
      ${button('jsonsave',0,l('export'))}${button('clear',0,l('erase'))}
    </div>
    <p class="ir-note">${l('help')} ${l('excel')}</p>
    ${alert?'<p class="radar-alert" role="alert">'+l(alert)+'</p>':''}
    ${draft?`<form class="radar-form">
      <div class="ir-fields">${field('ville','text','required maxlength="90"')}${field('zone')}
        ${field('prix','number','required min="0" max="100000000" step=".01"')}${field('surface','number','required min=".01" max="1000000" step=".01"')}
        ${field('type')}${field('exterieur')}${field('date_ajout','date')}${field('score','number','min="0" max="5"')}
        ${field('url','url','placeholder="https://…"')}${field('notes','text','maxlength="700"')}
        ${field('lat','number','step="any" min="-90" max="90" placeholder="'+l('optional')+'"')}${field('lng','number','step="any" min="-180" max="180" placeholder="'+l('optional')+'"')}
      </div>
      <div class="radar-head"><button type="submit" class="radar-btn radar-primary">${l('save')}</button>
      ${edit!==-1?button('remove',edit,l('remove')):''}${button('close',0,'×')}</div></form>`:''}
    <div class="radar-pair">
      <section><h3>${l('map')}</h3>${mapView(records,active,zoom,l)}
        ${r?`<div class="radar-active"><b>${active+1} · ${escape(r.ville)}</b> ${money(r.prix)} ${project(active)} ${link(r)}</div>`:''}
        <small>${l('approx')}</small>
      </section>
      <section><h3>${l('zones')}</h3>${areaPlot(records,l)}
        ${r?`<div class="radar-active"><b>${escape(r.type)}</b> ${num(r.surface)} m² · ${money(r.prix/r.surface)}/m²</div>
        <p>${escape(r.exterieur)}</p><p>${escape(r.notes)}</p>`:''}</section>
    </div>
    <section class="radar-list"><h3>${l('history')} · ${records.length}</h3>
      <div class="radar-scroll"><table><thead><tr>${['compare','ville','type','surface','prix','score','more'].map(k=>'<th scope="col">'+l(k)+'</th>').join('')}</tr></thead>
      <tbody>${rows}</tbody></table></div>${rows?'':'<p>'+l('none')+'</p>'}</section>
    <section class="radar-comparison"><h3>${l('comparing')} · ${selected.size}/3</h3>
      <p class="ir-note">${selected.size?l('same'):l('help')}</p><div>${comparisons}</div></section>`;
  }
  function focusMap(i){
    active=i;render();host.querySelector('.radar-map').scrollIntoView({block:'center'});
  }
  host.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.type==='submit')return;
    clearMessage();alert='';
    const a=b.dataset,l=language(lang);
    if('use'in a)return use(records[+a.use]);
    if('edit'in a){edit=+a.edit;render();host.querySelector('[name=ville]').focus();return}
    if('close'in a)edit=null;
    if('pin'in a){active=+a.pin;render();return}
    if('focus'in a)return focusMap(+a.focus);
    if('zoom'in a){zoom=+a.zoom?Math.max(1,Math.min(8,zoom*(+a.zoom>0?2:.5))):1}
    if('clear'in a){if(window.confirm(l('clear')))save([]);return}
    if('remove'in a){if(window.confirm(l('confirm')))save(records.filter((_,i)=>i!==+a.remove));return}
    if('jsonsave'in a){
      const url=URL.createObjectURL(new Blob([JSON.stringify(records,null,2)],{type:'application/json'}));
      const link=document.createElement('a');link.href=url;link.download='Radar-Immobilier.json';
      host.append(link);link.click();link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),60000);return;
    }
    render();
  };
  host.onsubmit=e=>{
    e.preventDefault();clearMessage();
    try{
      const data=listing(Object.fromEntries(new window.FormData(e.target)));
      if(edit===-1)save([data,...(sample?[]:records)]);
      else save(sample?[data]:records.map((r,i)=>edit===i?data:r));
    }catch{alert='failed';render()}
  };
  host.onchange=async e=>{
    const el=e.target;
    if('compare'in el.dataset){
      clearMessage();alert='';
      const i=+el.dataset.compare;
      if(!el.checked)selected.delete(i);
      else if(selected.size>=3)alert='limit';
      else selected.add(i);
      render();
      const next=host.querySelector('[data-compare="'+i+'"]');next.focus({preventScroll:true});
      if(alert)host.querySelector('.radar-alert').scrollIntoView({block:'center'});
    }
    if('json'in el.dataset&&el.files[0]){
      clearMessage();
      try{
        const file=el.files[0];
        if(file.size>3000000)throw Error('size');
        const items=parseListings(await file.text());
        const merged=[...(sample?[]:records),...items];
        if(!items.length||merged.length>1500)throw Error('count');
        save(merged);
      }catch{alert='failed';render()}
    }
  };
  return {render,exportFile(kind,slot){
    const data=selected.size?[...selected].map(i=>records[i]):records;
    const bytes=radarReport(data,scenario(),lang,kind,sample);
    return deliverFile(bytes,'My-Apulia-Trip-Radar.'+kind,kind==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',slot,wordsFor(lang));
  }};
}
