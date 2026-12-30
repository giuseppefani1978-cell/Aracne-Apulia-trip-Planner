// A4, PDF 1.4 with selectable WinAnsi text and clickable reference links.
// Use the built-in Helvetica faces, so generating a report needs no network.
const regular=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const bold=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
const width=(str,b)=>Array.from(str.normalize('NFD').replace(/[\u0300-\u036f]/g,''),ch=>
  (b?bold:regular)[ch.charCodeAt(0)-32]??(ch==='·'?278:ch==='—'?1000:ch==='’'?222:556)).reduce((a,v)=>a+v,0)/1000;
const cp={'€':128,'œ':156,'Œ':140,'’':146,'‘':145,'“':147,'”':148,'…':133,'–':150,'—':151,'−':45,'•':149};
function quote(str) {
  return '('+Array.from(str,c=>{
    const v=cp[c]??c.charCodeAt(0);
    if(v>255)return '?';
    if(v>126||v<32)return '\\'+v.toString(8).padStart(3,'0');
    return '()\\'.includes(c)?'\\'+c:c;
  }).join('')+')';
}
const clean=str=>String(str).replace(/\s/g,' ');
const color=hex=>[0,2,4].map(i=>(parseInt(hex.slice(i,i+2),16)/255).toFixed(3)).join(' ')+' rg ';
const n=v=>Number(v.toFixed(2));
export function pdfDocument() {
  const pages=[];
  let current;
  function page(){current={content:'',links:[]};pages.push(current)}
  function box(x,y,w,h,fill){
    current.content+=color(fill)+`${n(x)} ${n(842-y-h)} ${n(w)} ${n(h)} re f\n`;
  }
  function text(str,x,y,size,fill,b=false,max=515,right=false){
    const value=clean(str), em=width(value,b);
    const pt=Math.min(size,max/Math.max(.01,em));
    current.content+=color(fill)+`BT /F${b?2:1} ${n(pt)} Tf ${n(x-(right?pt*em:0))} ${n(842-y)} Td ${quote(value)} Tj ET\n`;
  }
  function paragraph(str,x,y,size,fill,max=510,leading=14,b=false){
    let line='';
    for(const word of clean(str).split(' ')){
      const candidate=line?line+' '+word:word;
      if(line&&width(candidate,b)*size>max){
        text(line,x,y,size,fill,b,max);line=word;y+=leading;
      }else line=candidate;
    }
    text(line,x,y,size,fill,b,max);return y+leading;
  }
  function link(url,x,y,w,h){
    current.links.push(`<< /Type /Annot /Subtype /Link /Rect [${x} ${842-y-h} ${x+w} ${842-y}] /Border [0 0 0] /A << /S /URI /URI ${quote(url)} >> >>`);
  }
  function bytes(){
    const objects=['<< /Type /Catalog /Pages 2 0 R >>','',
      ...['Helvetica','Helvetica-Bold'].map(face=>`<< /Type /Font /Subtype /Type1 /BaseFont /${face} /Encoding /WinAnsiEncoding >>`)];
    const ids=[];
    for(const {content,links} of pages){
      const stream=objects.push(`<< /Length ${content.length} >>\nstream\n${content}endstream`);
      ids.push(objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${stream} 0 R /Annots [${links.join(' ')}] >>`)+' 0 R');
    }
    objects[1]=`<< /Type /Pages /Count ${ids.length} /Kids [${ids.join(' ')}] >>`;
    let out='%PDF-1.4\n',xref='xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n';
    objects.forEach((v,i)=>{
      xref+=String(out.length).padStart(10,'0')+' 00000 n \n';
      out+=(i+1)+' 0 obj\n'+v+'\nendobj\n';
    });
    return new TextEncoder().encode(out+xref+'trailer\n<< /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+out.length+'\n%%EOF\n');
  }
  return {page,box,text,paragraph,link,bytes};
}
