'use strict';
(()=>{
const $=id=>document.getElementById(id);
const locales=['fr','it','en','es'];
const copy={
  language:['Langue','Lingua','Language','Idioma'],
  home:['Accueil','Inizio','Home','Inicio'],
  puglia:['Les Pouilles,','Puglia,','Puglia,','Apulia,'],
  question:['qu’avez-vous envie d’y faire ?','cosa ti va di fare?','what would you like to do?','¿qué te apetece hacer?'],
  tripText:['Organisez votre séjour, seul ou à plusieurs.','Organizza il tuo viaggio, da solo o in compagnia.','Plan your trip on your own or with friends.','Organiza tu viaje a solas o en grupo.'],
  invite:['Sur invitation','Su invito','By invitation','Con invitación'],
  playText:['Découvrez le Salento en retrouvant les cartes cachées.','Scopri il Salento abbinando le carte nascoste.','Explore Salento by matching hidden cards.','Descubre el Salento emparejando cartas ocultas.'],
  investText:['Estimez le coût d’un bien et votre budget travaux.','Calcola il costo di una casa e il budget per i lavori.','Estimate the cost of a home and your renovation budget.','Calcula el coste de una vivienda y el presupuesto para obras.'],
  visit:['Visiter','Visitare','Visit','Visitar'],play:['Jouer','Giocare','Play','Jugar'],invest:['Investir','Investire','Invest','Invertir'],
  explore:['Découvrir le planificateur sans invitation','Scopri il planner senza invito','Explore the planner without an invitation','Descubre el planificador sin invitación'],
  gameTitle:['Les secrets du Salento','I segreti del Salento','Secrets of Salento','Los secretos del Salento'],
  how:['Retournez deux cartes à la fois. Retrouvez les six paires en un minimum de coups.','Gira due carte alla volta. Trova le sei coppie con il minor numero di mosse.','Turn over two cards at a time. Find all six pairs in as few moves as possible.','Gira dos cartas a la vez. Encuentra las seis parejas en el menor número de intentos.'],
  pairs:['Paires','Coppie','Pairs','Parejas'],rounds:['Coups','Mosse','Moves','Intentos'],
  newgame:['Rejouer','Rigioca','Play again','Repetir'],
  teaser:['Mini-jeu en accès libre. La bêta du jeu d’arcade HIRUNDU est en pause.','Minigioco aperto a tutti. La beta del gioco arcade HIRUNDU è in pausa.','Free mini-game. The HIRUNDU arcade beta is paused.','Minijuego de acceso libre. La beta del juego arcade HIRUNDU está en pausa.'],
  cards:['Cartes du Salento','Carte del Salento','Salento cards','Cartas del Salento'],
  card:['Carte','Carta','Card','Carta'],
  tip:['Chaque paire révèle une histoire. Touchez une paire retrouvée pour la relire.','Ogni coppia svela una storia. Tocca una coppia trovata per rileggerla.','Every pair reveals a story. Tap a matching pair again to reread it.','Cada pareja revela una historia. Toca una pareja encontrada para volver a leerla.'],
  win:['Bravo ! Les six lieux sont à vous.','Hai scoperto tutti e sei i luoghi!','You’ve discovered all six places!','¡Has descubierto los seis lugares!'],
  immoTitle:['Quel budget pour votre achat ?','Qual è il tuo budget per la casa?','What’s your purchase budget?','¿Cuál es tu presupuesto de compra?'],
  money:['Votre financement','Il tuo finanziamento','Your funding','Tu financiación'],
  cost:['Votre projet','Il tuo progetto','Your project','Tu proyecto'],
  clear:['Tout effacer','Azzera','Clear all','Borrar todo'],
  own:['Apport personnel','Capitale proprio','Own funds','Ahorros'],
  family:['Prêt familial','Prestito familiare','Family loan','Préstamo familiar'],
  bank:['Prêt bancaire','Mutuo','Bank loan','Préstamo bancario'],
  price:['Prix du bien','Prezzo di acquisto','Purchase price','Precio de compra'],
  works:['Travaux prévus','Lavori previsti','Planned renovations','Obras previstas'],
  agent:['Frais d’agence','Agenzia','Agency fees','Agencia'],
  notary:['Notaire','Notaio','Notary fees','Notaría'],tax:['Taxes d’achat','Imposte di acquisto','Purchase taxes','Impuestos'],
  privacy:['Calcul sur cet appareil, sans envoi ni sauvegarde des montants. Les champs vides comptent pour zéro.','Calcolo su questo dispositivo. Gli importi non vengono inviati o salvati. I campi vuoti valgono zero.','Calculated on this device. Amounts are not sent or saved. Empty fields count as zero.','Cálculo en este dispositivo. Los importes no se envían ni guardan. Los campos vacíos cuentan como cero.'],
  totalBudget:['Budget disponible','Budget disponibile','Available budget','Presupuesto disponible'],
  totalProject:['Coût total du projet','Costo complessivo','Total project cost','Coste total del proyecto'],
  gap:['Reste disponible','Budget residuo','Budget remaining','Presupuesto restante'],
  missing:['Financement manquant','Fondi mancanti','Funding shortfall','Financiación pendiente'],
  capacity:['Travaux possibles après achat et frais','Budget lavori dopo acquisto e spese','Renovation budget after purchase and fees','Presupuesto de obras tras compra y gastos'],
  invalid:['Vérifiez les montants. Saisissez des euros positifs, avec deux décimales au maximum.','Verifica gli importi. Inserisci euro non negativi con al massimo due decimali.','Check amounts. Enter non-negative euro amounts with up to two decimal places.','Comprueba los importes. Introduce importes no negativos con un máximo de dos decimales.'],
  more:['Ouvrir le simulateur complet','Apri il simulatore completo','Open full simulator','Abrir el simulador completo'],
  guest:['Espace invité Salento · Les montants ne sont pas transférés.','Area ospiti Salento · Gli importi non vengono trasferiti.','Salento guest workspace · Amounts are not transferred.','Espacio de invitados Salento · No se transfieren los importes.'],
  ads:['Voir les annonces','Cerca annunci','Find listings','Ver anuncios'],region:['Pouilles','Puglia','Puglia','Apulia']
};
const places=[
 ['Lecce','La rosace de Santa Croce est sculptée dans la pierre claire de Lecce.','Il rosone di Santa Croce è scolpito nella chiara pietra leccese.','The rose window of Santa Croce is carved from pale Lecce stone.','El rosetón de Santa Croce está tallado en la piedra clara de Lecce.'],
 ['Otranto','Dans la cathédrale, cherchez l’arbre de vie sous vos pieds, dans la mosaïque médiévale.','In cattedrale, cerca l’Albero della Vita sotto i tuoi piedi, nel mosaico medievale.','Look down inside the cathedral to find the Tree of Life in its medieval mosaic.','Busca el árbol de la vida bajo tus pies en el mosaico medieval de la catedral.'],
 ['Gallipoli','Un pont relie la vieille ville, construite sur une île, au reste de Gallipoli.','Un ponte collega il centro storico, costruito su un’isola, al resto di Gallipoli.','A bridge connects the island of the old town to the rest of Gallipoli.','Un puente une el casco antiguo, construido en una isla, con el resto de Gallipoli.'],
 ['Santa Maria di Leuca','Combien de côtés compte la tour blanche du phare ? Huit !','Quanti lati ha la torre bianca del faro? Otto!','How many sides does the lighthouse’s white tower have? Eight!','¿Cuántos lados tiene la torre blanca del faro? ¡Ocho!'],
 ['Torre dell’Orso','Les deux rochers face à la plage sont surnommés « les Deux Sœurs ».','I due faraglioni davanti alla spiaggia si chiamano «Le Due Sorelle».','The two sea stacks off the beach are nicknamed the Two Sisters.','Las dos rocas frente a la playa se llaman «Las Dos Hermanas».'],
 ['Castro','La grotte de la Zinzulusa s’ouvre sur la mer Adriatique, près de Castro.','La grotta Zinzulusa si apre sul mare Adriatico, vicino a Castro.','The Zinzulusa cave opens onto the Adriatic Sea near Castro.','La cueva de la Zinzulusa se abre al mar Adriático cerca de Castro.']
];
let lang='fr';
try {lang=localStorage.getItem('myapuliatrip:lang')||localStorage.getItem('aracne-language')||'fr'}catch{}
const requested=new URLSearchParams(location.search).get('lang');
if(locales.includes(requested))lang=requested;
if(!locales.includes(lang))lang='fr';
const tr=key=>copy[key][locales.indexOf(lang)];
const moneyFields=['own','family','bank','price','works','agent','notary','tax'];
moneyFields.forEach((key,i)=>{
  const lab=document.createElement('label');
  lab.innerHTML='<span data-k="'+key+'"></span><span class="money"><input id="'+key+'" inputmode="decimal" type="text" maxlength="20" placeholder="0" autocomplete="off" spellcheck="false"><span>€</span></span>';
  $(i<3?'funds':i<5?'costs':'fees').append(lab);
});
function cents(raw){
  const n=raw.trim().replace(/[\s\u00a0\u202f€]/g,'');
  if(!n)return 0;
  let amount=n;
  if(/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(n))amount=n.replaceAll('.','');
  else if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(n))amount=n.replaceAll(',','');
  if(!/^\d{1,11}([.,]\d{0,2})?$/.test(amount))return null;
  const [whole,dec='']=amount.split(/[.,]/);
  return Number(whole)*100+Number(dec.padEnd(2,'0'));
}
function format(n){
  return (n/100).toLocaleString(lang==='en'?'en-IE':lang,{style:'currency',currency:'EUR',minimumFractionDigits:n%100?2:0,maximumFractionDigits:2});
}
function calc(){
  let vals=moneyFields.map(key=>{
    const v=cents($(key).value);
    $(key).setAttribute('aria-invalid',String(v===null));return v;
  });
  const bad=vals.includes(null);
  const [own,family,bank,price,works,agent,notary,tax]=vals;
  const budget=own+family+bank, purchase=price+agent+notary+tax, total=purchase+works, gap=budget-total;
  for (const [k,v] of Object.entries({budget,total,gap:Math.abs(gap),limit:Math.max(0,budget-purchase)}))$(k).textContent=bad?'—':format(v);
  $('results').classList.toggle('deficit',!bad&&gap<0);
  $('gapText').textContent=tr(!bad&&gap<0?'missing':'gap');
  $('bar').style.width=(bad?0:budget?Math.min(100,total*100/budget):total?100:0)+'%';
  $('warning').textContent=bad?tr('invalid'):'';
}
$('sums').addEventListener('submit',e=>e.preventDefault());
$('sums').addEventListener('input',calc);
$('reset').onclick=()=>{$('sums').reset();calc();$('own').focus()};
let deck=[],turns=0,first=-1,matched=new Set(),locked=false,timer,selected=-1;
function position(el,i){
  el.style.setProperty('--cx',[.35,50,99.65][i%3]+'%');
  el.style.setProperty('--cy',i<3?'0.5%':'99.5%');
}
function updateLabels(){
  $('board').setAttribute('aria-label',tr('cards'));
  [...$('board').children].forEach((el,num)=>{
    el.setAttribute('aria-label',tr('card')+' '+(num+1)+(el.classList.contains('open')?' · '+places[deck[num]][0]:''));
    el.setAttribute('aria-pressed',String(el.classList.contains('open')));
  });
  $('turns').textContent=turns;
  $('score').textContent=matched.size+'/6';
}
function fact(){
  const target=$('fact'),img=document.createElement('div'),detail=document.createElement('div'),strong=document.createElement('strong');
  img.className='thumb';img.setAttribute('aria-hidden','true');
  if(selected<0){img.classList.add('swallow');detail.textContent=tr('tip')}
  else {
    position(img,selected);
    strong.textContent=places[selected][0];
    detail.append(strong,places[selected][1+locales.indexOf(lang)]);
  }
  target.replaceChildren(img,detail);
  $('winner').textContent=matched.size===6?tr('win'):'';
  $('winner').hidden=matched.size!==6;
}
function flip(id){
  if(locked)return;
  const i=deck[id],cells=$('board').children;
  if(matched.has(i)){selected=i;fact();return}
  if(first===id)return;
  cells[id].classList.add('open');
  if(first<0){first=id;updateLabels();return}
  const a=first;first=-1;turns++;
  if(deck[a]===i){
    matched.add(i);selected=i;
    [cells[id],cells[a]].forEach(el=>el.classList.add('found'));
    if(matched.size===6)$('board').classList.add('done');
    fact();
  }else{
    locked=true;
    timer=setTimeout(()=>{cells[a].classList.remove('open');cells[id].classList.remove('open');locked=false;updateLabels()},950);
  }
  updateLabels();
}
function resetGame(){
  clearTimeout(timer);turns=0;selected=first=-1;matched.clear();locked=false;
  deck=[0,1,2,3,4,5,0,1,2,3,4,5];
  for(let i=11;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
  const board=$('board');board.replaceChildren();board.classList.remove('done');
  deck.forEach((item,num)=>{
    const b=document.createElement('button');b.type='button';b.className='tile';
    b.innerHTML='<span class="reverse" aria-hidden="true"></span><span class="front" aria-hidden="true"></span>';
    position(b,item);b.addEventListener('click',()=>flip(num));board.append(b);
  });
  updateLabels();fact();
}
$('restart').onclick=resetGame;
function localize(){
  document.documentElement.lang=lang;
  $('lang').value=lang;$('lang').setAttribute('aria-label',tr('language'));
  document.querySelectorAll('[data-k]').forEach(node=>node.textContent=tr(node.dataset.k));
  $('trip').href='./dist/index'+(lang==='fr'?'':'.'+lang)+'.html';
  $('publicTrip').href='./decouvrir/?lang='+lang;
  if(deck.length){updateLabels();fact()}
  calc();title();
}
function rememberLanguage(){
  try{localStorage.setItem('myapuliatrip:lang',lang);localStorage.setItem('aracne-language',lang)}catch{}
}
$('trip').addEventListener('click',rememberLanguage);
$('lang').onchange=e=>{
  lang=e.target.value;
  rememberLanguage();
  const url=new URL(location.href);
  if(url.searchParams.has('lang')){url.searchParams.set('lang',lang);history.replaceState(null,'',url)}
  localize();
};
let current='';
function title(){document.title='My Apulia Trip — '+(current==='jouer'?'Hirundu':current==='investir'?'Apulia Immobilier':[tr('visit'),tr('play'),tr('invest')].join(' · '))}
function render(){
  const hash=location.hash.slice(1);
  current=['jouer','investir'].includes(hash)?hash:'home';
  document.querySelectorAll('.view').forEach(s=>s.hidden=s.id!==current);
  document.body.dataset.view=current;
  document.querySelector('.return').hidden=current==='home';
  if(current==='jouer'&&!deck.length)resetGame();
  title();window.scrollTo(0,0);
  if(location.hash)$(current).querySelector('h1').focus({preventScroll:true});
}
window.addEventListener('hashchange',render);
window.addEventListener('pageshow',calc);
localize();render();
})();
