import {payment, operatingYear, capitalBreakdown, cents, solarPlan} from './flows.js';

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

export const example = {
  ...starting, own:70000, family:10000, bank:70000, bankRate:3.5, term:20, familyTerm:10, loanCover:120, loanFees:500,
  price:100000, works:16000, agent:3500, notary:2000, tax:6000, furniture:4800, contingency:10, miscCap:400,
  panelCount:8, panelPrice:350, installation:1800, nights:145, rate:125, fees:14, unitCost:9, incomeTax:18,
  elec:1100, gas:300, water:240, insurance:260, condo:480, service:580, reserve:500, other:240, imu:510, tari:240,
  yield:1400, self:35, retail:0.23, sell:0.075, fixedElec:150, pvFee:90, loss:0.5, growth:2, inflation:2, maintenance:1
};

export function estimate(values) {
  const d = {...values, tax:values.incomeTax, solar:true, pvMode:'panels'};
  const budget = cents(d.own + d.family + d.bank);
  const c = {bank:d.bank, agent:d.agent, taxesAtPurchase:{tax:values.tax}, contingency:cents(d.works*d.contingency/100)};
  const capital = capitalBreakdown(d,c);
  const total = cents(Object.values(capital).reduce((a,b)=>a+b,0));
  const upfront = Math.min(d.grant, total);
  const remaining = cents(budget-total), afterAid = cents(remaining+upfront);
  const limit = Math.max(0, Math.floor((budget-total+capital.building)/(1+d.contingency/100)+1e-8));
  const pmt = payment(d.bank,d.bankRate,d.term);
  let balance = 0;
  const years = Array.from({length:10}, (_,i)=>{
    const bank = i < d.term && d.bank > 0 ? 12*pmt + d.loanCover : 0;
    const family = i < d.familyTerm ? d.family/d.familyTerm : 0;
    const y = operatingYear(d, d.imu, i+1, bank+family);
    balance += y.net;
    return {...y, flow:y.net, afterRelief:balance, grant:0, credit:0};
  });
  return {...years[0], years, capital, budget, total, remaining, upfront, afterAid, limit, pmt, pv:solarPlan(d)};
}

export const bounds = {
  nights:[0,365,0], panelCount:[0,10000,0], panelWatts:[0,10000,2], term:[1,50,0], familyTerm:[1,50,0],
  replYear:[0,10,0], yield:[0,5000,2], retail:[0,100,5], sell:[0,100,5],
  growth:[-100,100,2], inflation:[-100,100,2], maintenance:[0,100,2]
};
export const percent = new Set(['fees','incomeTax','bankRate','contingency','self','pvTax','loss','growth','inflation','maintenance']);
export const range = key => bounds[key] ?? [0,percent.has(key)?100:100000000,2];

// Accept common EU/UK paste formats. A third decimal is significant for €/kWh.
export function parse(key, text) {
  const [min,max,precision] = range(key);
  let raw = text.trim().replace(/[\s\u00a0\u202f]/g,'').replace(/^(€)/,'').replace(/[€%]$/,'');
  if (!raw) return min === 0 || min < 0 ? 0 : null;
  if (max >= 1000 && precision <= 2 && /^[1-9]\d{0,2}(?:\.\d{3})+(?:,\d{1,2})?$/.test(raw)) raw = raw.replaceAll('.','');
  else if (max >= 1000 && precision <= 2 && /^[1-9]\d{0,2}(?:,\d{3})+(?:\.\d{1,2})?$/.test(raw)) raw = raw.replaceAll(',','');
  raw = raw.replace(',','.');
  if (!/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw) || (raw.split('.')[1]?.length ?? 0)>precision) return null;
  const n = Number(raw);
  return n>=min && n<=max ? n : null;
}
