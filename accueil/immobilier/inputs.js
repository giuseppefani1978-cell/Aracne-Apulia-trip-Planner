// Defaults are technical assumptions only. No charges or income unless entered.
export const starting = {
  own:0, family:0, bank:0, bankRate:0, term:15, familyTerm:5, loanCover:0, loanFees:0,
  price:0, works:0, agent:0, notary:0, tax:0, entity:0, furniture:0, contingency:0, miscCap:0, grant:0,
  panelCount:0, panelWatts:400, panelPrice:0, installation:0,
  nights:0, rate:0, fees:0, unitCost:0, incomeTax:0, extraTax:0,
  elec:0, gas:0, water:0, insurance:0, condo:0, service:0, reserve:0, other:0, imu:0, tari:0,
  yield:0, self:0, retail:0, sell:0, fixedElec:0, pvFee:0, pvTax:0, loss:0, replYear:0, repl:0,
  growth:0, inflation:0, maintenance:0
};

export const bounds = {
  nights:[0,365,0], panelCount:[0,10000,0], panelWatts:[0,10000,2], term:[1,50,0], familyTerm:[1,50,0],
  replYear:[0,10,0], yield:[0,5000,2], retail:[0,100,5], sell:[0,100,5],
  growth:[-100,100,2], inflation:[-100,100,2], maintenance:[0,100,2]
};
export const percent = new Set(['fees','incomeTax','bankRate','contingency','self','pvTax','loss','growth','inflation','maintenance']);
export const range = key => bounds[key] ?? [0,percent.has(key)?100:100000000,2];

// Read the numeric property from an original uncompressed portal workbook.
// No formulas, names, arbitrary project keys or external links are imported.
export function readWorkbook(buffer){
  const bytes=new Uint8Array(buffer)
  if(bytes.length>1000000||bytes[0]!==80||bytes[1]!==75||bytes[2]!==3||bytes[3]!==4)return null
  const text=new TextDecoder().decode(bytes)
  const found=/name="MyApuliaTripV1"><vt:lpwstr>(\[[0-9.,eE+-]{1,2048}\])<\/vt:lpwstr>/.exec(text)
  if(!found)return null
  let values
  try{values=JSON.parse(found[1])}catch{return null}
  const keys=[...Object.keys(starting),'refRent','refArea']
  if(values.length!==keys.length)return null
  const data={}
  for(const [i,key] of keys.entries()){
    const [min,max,decimals]=key.startsWith('ref')?[0,1000000,2]:range(key)
    const n=values[i]
    if(!Number.isFinite(n)||n<min||n>max||Number(n.toFixed(decimals))!==n)return null
    data[key]=n
  }
  const firstSheet=text.match(/<c r="B1" s="1" t="inlineStr"><is><t xml:space="preserve">([^<]{0,440})<\/t>/);
  if(firstSheet){
    const name=firstSheet[1].replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
    if(name!=='My Apulia Trip')data.name=name.slice(0,70);
  }
  return data;
}
