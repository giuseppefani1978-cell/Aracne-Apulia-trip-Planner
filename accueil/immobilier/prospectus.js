import {pdfDocument} from './pdf.js?v=2';

export function prospectus(doc){
  const {c,d,y,yr,w,t,a,years,notes,threshold,items,l,title,date,cashLines,sources,
    money,pct,num,loanKeys,totals}=doc;
  const {page,box,text,paragraph,link,bytes}=pdfDocument();
  const navy='12384B', teal='087465', fog='F1F6F7', mint='DEF3ED', red='AF422D',
    gray='496373', light='DDE8EB', white='FFFFFF', ink='153546';
  const tone=v=>v<-.005?red:teal;
  const right=(s,x,y,pt=10,color=ink,b=false,max=110)=>text(s,x,y,pt,color,b,max,true);
  function open(n,heading,subtitle){
    page();box(0,0,595,6,teal);
    text('MY APULIA TRIP    /    SALENTO',38,35,10,teal,true);
    right(date+'     ·     0'+n+' / 04',557,35,10,gray,true,185);
    text(heading,38,78,26,navy,true,519);
    text(subtitle,38,99,11,gray,false,519);
    box(38,793,519,1,light);
    text(a('estimates'),38,815,9,gray,false,410);
    right('APULIA    /    0'+n,557,815,9,teal,true);
  }
  function card(x,top,label,val,note,fill=navy){
    box(x,top,253,88,fill);
    text(label,x+15,top+22,10,white,true,222);
    text(val,x+15,top+53,23,white,true,222);
    text(note,x+15,top+74,9.5,white,false,222);
  }
  function heading(str,top){text(str,38,top,14,navy,true,518)}
  function pair(label,val,x,top,width=519,strong=false,negative=false){
    box(x,top,width,22,strong?mint:fog);
    text(label,x+8,top+15,10,strong?teal:ink,strong,width*.60-10);
    right(val,x+width-8,top+15,10.5,negative?red:strong?teal:ink,true,width*.4-8);
  }
  function table(top,headers,rows,weights,highlight=()=>false){
    function line(fields,position,head,em){
      box(38,position,519,head?28:25,head?navy:em?mint:fog);
      let left=38;
      fields.forEach((v,i)=>{
        const weight=weights[i];
        const shade=head?white:em?teal:ink;
        if(!i)text(v,left+8,position+(head?18:16),head?9:10,shade,head||em,weight-12);
        else right(v,left+weight-7,position+(head?18:16),head?9:10,shade,head||em,weight-10);
        left+=weight;
      });
    }
    line(headers,top,true,false);
    rows.forEach((row,i)=>line(row,top+29+i*26,false,highlight(i)));
  }
  const annual=yr(y.yr);
  open(1,title,a('sub')+'   /   '+annual);
  card(38,121,'CAPEX',money(c.total),t('capex'));
  card(304,121,'OPEX   /   '+annual,money(y.opex),t('opex'),teal);
  heading(w('funds'),244);
  [[w('own'),d.own],[w('bank'),d.bank],[w('family'),d.family],[t('aid'),c.upfront],
    [t('gap'),c.afterAid]].forEach(([k,v],i)=>pair(k,money(v),38,257+i*24,519,i===4,v<0));
  for(const [x,category,total,parts,color] of [[38,'CAPEX',c.total,c.capital,navy],[304,'OPEX',y.opex,y.expenses,teal]]){
    text(category+'    /    '+(x===38?w('acquisition'):annual),x,406,13,color,true,251);
    Object.entries(parts).forEach(([k,v],i)=>{
      const top=429+i*26;
      text(t(k),x,top,9.5,ink,false,161);
      right(money(v),x+251,top,9.5,ink,true,87);
      box(x,top+5,250,3,light);
      if(total&&v)box(x,top+5,250*v/total,3,color);
    });
  }
  box(38,588,519,182,fog);
  text(t('cash')+'   /   '+annual,51,613,12,navy,true,237);
  right(money(y.flow),541,615,18,tone(y.flow),true,229);
  text(w('nights')+' · '+num(d.nights)+'   /   '+w('rate')+' · '+money(y.rate),51,637,10,gray,false,482);
  text(t('break')+' · '+threshold+'    /    '+t('ratio')+' · '+pct(c.total?y.surplus/c.total:null),51,655,10,gray,false,480);
  let cursor=683;
  for(const s of notes.slice(0,3)){
    box(51,cursor-7,5,5,teal);
    cursor=paragraph(s,65,cursor,10.5,ink,471,13)+5;
  }

  open(2,t('debt'),annual+'    /    '+w('bankRate')+' · '+num(d.bankRate)+' %');
  table(122,[annual,t('annualPay'),t('monthlyPay'),a('total')+' · '+t('schedule')],
    loanKeys.map(k=>[t(k==='principal'?'partPrincipal':k==='interest'?'partInterest':k),money(y[k]),money(y[k]/12),money(totals[k])]),[169,107,107,136],i=>i===0||i===5);
  paragraph(a('scheduleNote'),38,329,10.3,gray,511,14);
  pair(t('bankBalance'),money(y.bankBalance),38,364,254);
  pair(t('familyBalance'),money(y.familyBalance),303,364,254);
  pair(a('endBank'),d.bank?yr(d.term):'—',38,389,254);
  pair(a('endFamily'),d.family?yr(d.familyTerm):'—',303,389,254);
  pair(t('quarterly'),money(y.privatePay/4),38,414);
  heading(t('table')+'    /    '+annual,467);
  cashLines.forEach(([k,v],i)=>pair(t(k),money(v),38,479+i*24,519,k==='cash'||k==='before',k==='cash'&&v<0));

  open(3,t('timeline'),a('beforeSale'));
  const flow=years.map(v=>v.flow), high=Math.max(0,...flow),low=Math.min(0,...flow);
  const factor=135/((high-low)||1),zeroTop=130+factor*high;
  box(38,zeroTop,519,1,gray);
  years.forEach((v,i)=>{
    const x=45+i*52;
    const h=Math.abs(v.flow)*factor;
    box(x,zeroTop-(v.flow>0?h:0),35,h,tone(v.flow));
    const label=money(Math.round(v.flow));
    right(label,x+38,v.flow<0?zeroTop+h+10:zeroTop-h-5,8,tone(v.flow),true,44);
    if(i===y.yr-1)box(x,281,35,17,navy);
    right(v.yr,x+21,293,9,i===y.yr-1?white:ink,true);
  });
  table(314,[t('yr'),t('income'),'OPEX',a('repayments'),t('cash'),a('running')],
    years.map(z=>[z.yr,z.income,z.opex,z.debt,z.flow,z.afterRelief].map((v,i)=>i?money(v):v)),
    [42,88,80,96,98,115],i=>i===y.yr-1);
  pair(t('cum'),money(years[9].afterRelief),38,617,519,true,years[9].afterRelief<0);
  paragraph(notes[3],38,667,11,ink,514,14,true);
  paragraph(t('warning'),38,699,10.2,gray,511,14);
  paragraph(t('homeCover')+' · '+money(d.insurance*(1+d.inflation/100)**(y.yr-1))+
    '    /    IMU · '+money(d.imu*(1+d.inflation/100)**(y.yr-1))+'    /    TARI · '+money(d.tari*(1+d.inflation/100)**(y.yr-1)),38,745,10,ink,511,14);

  open(4,l('location'),l('title')+'    /    '+yr(1));
  paragraph(l('scope'),38,128,10.5,ink,515,14);
  pair(l('refRent'),d.refRent?money(d.refRent):'—',38,157,254);
  pair(l('refArea'),d.refArea?num(d.refArea)+' m²':'—',303,157,254);
  table(197,[yr(1),t('amounts'),l('location')],
    items.map(i=>[w(i.key),i.actual,i.label]),[186,146,187]);
  cursor=356;
  for(const item of items){
    text(w(item.key),38,cursor,11,navy,true);
    cursor=paragraph(item.note,38,cursor+16,10.2,gray,511,13);
    if(item.detail)cursor=paragraph(item.detail,38,cursor+2,10,teal,509,13,true);
    cursor+=15;
  }
  heading(t('sources'),666);
  sources.forEach(([name,url],i)=>{
    const x=38+265*(i%2),top=689+Math.floor(i/2)*23;
    box(x,top-12,252,19,mint);
    text(name,x+6,top+1,9.5,teal,true,238);link(url,x,top-12,252,19);
  });
  return bytes();
}
