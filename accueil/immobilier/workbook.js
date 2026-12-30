// Small, dependency-free OOXML writer. All values are explicit numbers or
// inline strings. Only formulas constructed by the exporter are executable.
const xml = s=>String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replaceAll('&','&amp;')
  .replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const enc = new TextEncoder();
const u16 = n=>[n&255,n>>>8&255];
const u32 = n=>[...u16(n),...u16(n>>>16)];
function zip(files) {
  const local=[], central=[];
  let offset=0, size=0;
  for(const [path,source] of Object.entries(files)){
    const name=enc.encode(path), bytes=enc.encode(source);
    let crc=-1;
    for(const byte of bytes){
      crc^=byte;
      for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
    }
    const header=[...u16(20),...u16(0),...u16(0),...u16(0),...u16(33),
      ...u32(~crc),...u32(bytes.length),...u32(bytes.length),...u16(name.length),0,0];
    const record=Uint8Array.from([...u32(0x04034b50),...header,...name]);
    const entry=Uint8Array.from([...u32(0x02014b50),...u16(20),...header,0,0,0,0,0,0,0,0,0,0,...u32(offset),...name]);
    local.push(record,bytes);central.push(entry);
    size+=entry.length;offset+=record.length+bytes.length;
  }
  const end=Uint8Array.from([...u32(0x06054b50),0,0,0,0,...u16(central.length),...u16(central.length),...u32(size),...u32(offset),0,0]);
  const result=new Uint8Array(offset+size+end.length);
  let index=0;
  for(const block of [...local,...central,end]){result.set(block,index);index+=block.length}
  return result;
}
const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const office='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const rels=links=>`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${links.map(([kind,to,external],i)=>
  `<Relationship Id="rId${i+1}" Type="${office}/${kind}" Target="${xml(to)}"${external?' TargetMode="External"':''}/>`).join('')}</Relationships>`;
const styles=`<styleSheet xmlns="${ns}">
<numFmts count="3"><numFmt numFmtId="164" formatCode="#,##0.00&quot; €&quot;;[Red](#,##0.00&quot; €&quot;);0.00&quot; €&quot;"/>
<numFmt numFmtId="165" formatCode="0.00%"/><numFmt numFmtId="166" formatCode="0.00###"/></numFmts>
<fonts count="4">${['142F46','FFFFFF','076E61','15689A'].map((rgb,i)=>`<font>${i===1||i===2?'<b/>':i===3?'<u/>':''}<sz val="11"/><color rgb="FF${rgb}"/><name val="Calibri"/></font>`).join('')}</fonts>
<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${['14384E','E0F3EF','F0F5F8'].map(rgb=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${rgb}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="10">${[[0,0,0],[1,2,0],[0,0,164],[0,0,165],[2,3,0],[2,3,164],[0,4,0],[3,0,0],[0,0,166],[0,0,1]].map(([font,fill,fmt])=>
  `<xf numFmtId="${fmt}" fontId="${font}" fillId="${fill}" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>`).join('')}</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

export function workbook(sheets,portalValues) {
  const files={}, entries=[], links=[['styles','styles.xml']];
  const types=[['/xl/workbook.xml','sheet.main'],['/xl/styles.xml','styles']];
  const rootLinks=[['officeDocument','xl/workbook.xml']];
  if(portalValues){
    rootLinks.push(['custom-properties','docProps/custom.xml']);
    files['docProps/custom.xml']='<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/custom-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">'+
      '<property fmtid="{D5CDD505-2E9C-101B-9397-08002B2CF9AE}" pid="2" name="MyApuliaTripV1"><vt:lpwstr>'+
      xml(JSON.stringify(portalValues))+'</vt:lpwstr></property></Properties>';
  }
  files['_rels/.rels']=rels(rootLinks);
  files['xl/styles.xml']=styles;
  sheets.forEach(({title,widths,rows,frozen=1},i)=>{
    const name='sheet'+(i+1)+'.xml', external=[], anchors=[];
    types.push(['/xl/worksheets/'+name,'worksheet']);
    links.push(['worksheet','worksheets/'+name]);
    entries.push(`<sheet name="${xml(title)}" sheetId="${i+1}" r:id="rId${links.length}"/>`);
    const data=rows.map(({values,style,height},row)=>{
      const cells=values.map((cell,j)=>{
        if(cell==null)return '';
        const {v,s,f,url}=typeof cell==='object'?cell:{v:cell};
        const ref=String.fromCharCode(65+j)+(row+1);
        if(url){
          external.push(['hyperlink',url,true]);
          anchors.push(`<hyperlink ref="${ref}" r:id="rId${external.length}"/>`);
        }
        const num=Number.isFinite(v);
        const id=s??(style===4&&num?5:style??(num?2:0));
        const body=num?(f?'<f>'+xml(f)+'</f>':'')+'<v>'+v+'</v>':'<is><t xml:space="preserve">'+xml(v??'')+'</t></is>';
        return `<c r="${ref}" s="${id}" t="${num?'n':'inlineStr'}">${body}</c>`;
      }).join('');
      return `<row r="${row+1}" ht="${height??(style===1?38:24)}" customHeight="1">${cells}</row>`;
    }).join('');
    files['xl/worksheets/'+name]=`<worksheet xmlns="${ns}" xmlns:r="${office}">
    <sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
    <sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane xSplit="1" ySplit="${frozen}" topLeftCell="B${frozen+1}" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>
    <cols>${widths.map((w,k)=>`<col min="${k+1}" max="${k+1}" width="${w}" customWidth="1"/>`).join('')}</cols>
    <sheetData>${data}</sheetData>${anchors.length?'<hyperlinks>'+anchors.join('')+'</hyperlinks>':''}
    <pageMargins left=".28" right=".28" top=".5" bottom=".5" header=".2" footer=".2"/>
    <pageSetup orientation="${widths.length>4?'landscape':'portrait'}" fitToWidth="1" fitToHeight="0" paperSize="9"/></worksheet>`;
    if(external.length)files['xl/worksheets/_rels/'+name+'.rels']=rels(external);
  });
  files['xl/workbook.xml']=`<workbook xmlns="${ns}" xmlns:r="${office}"><sheets>${entries.join('')}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`;
  files['xl/_rels/workbook.xml.rels']=rels(links);
  files['[Content_Types].xml']=`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${portalValues?'<Override PartName="/docProps/custom.xml" ContentType="application/vnd.openxmlformats-officedocument.custom-properties+xml"/>':''}${types.map(([p,t])=>`<Override PartName="${p}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.${t}+xml"/>`).join('')}</Types>`;
  return zip(files);
}
