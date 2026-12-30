'use strict';
(()=>{
const $=id=>document.getElementById(id);
const locales=['fr','it','en','es'];
const copy={
  language:['Langue','Lingua','Language','Idioma'],
  home:['Accueil','Inizio','Home','Inicio'],
  puglia:['Les Pouilles,','Puglia,','Puglia,','Apulia,'],
  question:['qu’avez-vous envie d’y faire ?','cosa ti va di fare?','what would you like to do?','¿qué te apetece hacer?'],
  tripText:["Préparez votre itinéraire dans les Pouilles.","Organizza il tuo itinerario in Puglia.","Plan your route through Puglia.","Organiza tu viaje por Apulia."],
  memory:["Jeu de mémoire","Gioco di memoria","Memory game","Juego de memoria"],
  playText:["Survolez le Salento avec Hirundu.","Sorvola il Salento con Hirundu.","Fly over Salento with Hirundu.","Sobrevuela el Salento con Hirundu."],
  investText:["Estimez votre projet immobilier.","Calcola il budget per la casa.","Set your property budget.","Calcula tu presupuesto inmobiliario."],
  visit:['Visiter','Visitare','Visit','Visitar'],play:['Jouer','Giocare','Play','Jugar'],invest:['Investir','Investire','Invest','Invertir'],
  explore:["Jouer aussi au jeu des paires du Salento","Gioca anche al memory del Salento","Try the Salento matching game","Prueba el juego de parejas del Salento"],
  gameTitle:['Les secrets du Salento','I segreti del Salento','Secrets of Salento','Los secretos del Salento'],
  how:['Retournez deux cartes à la fois. Retrouvez les six paires en un minimum de coups.','Gira due carte alla volta. Trova le sei coppie con il minor numero di mosse.','Turn over two cards at a time. Find all six pairs in as few moves as possible.','Gira dos cartas a la vez. Encuentra las seis parejas en el menor número de intentos.'],
  pairs:['Paires','Coppie','Pairs','Parejas'],rounds:['Coups','Mosse','Moves','Intentos'],
  newgame:['Rejouer','Rigioca','Play again','Repetir'],
  teaser:["Jouer à Hirundu","Gioca a Hirundu","Play Hirundu","Jugar a Hirundu"],
  cards:['Cartes du Salento','Carte del Salento','Salento cards','Cartas del Salento'],
  card:['Carte','Carta','Card','Carta'],
  tip:['Chaque paire révèle une histoire. Touchez une paire retrouvée pour la relire.','Ogni coppia svela una storia. Tocca una coppia trovata per rileggerla.','Every pair reveals a story. Tap a matching pair again to reread it.','Cada pareja revela una historia. Toca una pareja encontrada para volver a leerla.'],
  win:['Bravo ! Les six lieux sont à vous.','Hai scoperto tutti e sei i luoghi!','You’ve discovered all six places!','¡Has descubierto los seis lugares!'],
  privacy:['Calcul sur cet appareil, sans envoi ni sauvegarde des montants.','Calcolo su questo dispositivo. Gli importi non vengono inviati o salvati.','Calculated on this device. Amounts are not sent or saved.','Cálculo en este dispositivo. Los importes no se envían ni guardan.'],
  more:['Ouvrir Salento sur invitation','Apri Salento su invito','Open Salento with an invitation','Abrir Salento con invitación'],
  guest:['Pour enregistrer ce calcul, téléchargez son Excel dans le tableau de bord. Dans Salento, choisissez « Reprendre un Excel de My Apulia Trip ». Aucun transfert automatique.','Scarica il file Excel dal riepilogo. In Salento scegli « Riprendi un Excel di My Apulia Trip ». Nessun trasferimento automatico.','Download the workbook from the dashboard. In Salento choose “Resume a My Apulia Trip workbook”. Nothing is transferred automatically.','Descarga el Excel del resumen. En Salento selecciona “Resume a My Apulia Trip workbook”. No hay transferencia automática.'],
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
  $('trip').href='./visiter/'+(lang==='fr'?'':'index.'+lang+'.html');
  $('arcade').href=$('actualGame').href='./hirundu/?lang='+lang;
  if(deck.length){updateLabels();fact()}
  document.dispatchEvent(new Event('apulia-language'));title();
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
function title(){document.title='My Apulia Trip — '+(current==='cartes'?tr('gameTitle'):current==='investir'?'Apulia Immobilier':[tr('visit'),tr('play'),tr('invest')].join(' · '))}
function render(){
  const hash=location.hash.slice(1);
  if(hash==='jouer'){location.replace('./hirundu/?lang='+lang);return}
  current=['cartes','investir'].includes(hash)?hash:'home';
  document.querySelectorAll('.view').forEach(s=>s.hidden=s.id!==current);
  document.body.dataset.view=current;
  document.querySelector('.return').hidden=current==='home';
  if(current==='cartes'&&!deck.length)resetGame();
  title();window.scrollTo(0,0);
  if(location.hash)$(current).querySelector('h1').focus({preventScroll:true});
}
window.addEventListener('hashchange',render);

localize();render();
})();
