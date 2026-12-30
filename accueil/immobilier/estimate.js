import {payment, loanSchedule, operatingYear, capitalBreakdown, cents, solarPlan} from './flows.js?v=2';

import {range} from './inputs.js?v=2';
import {starting} from './inputs.js?v=2';
export {starting,range,percent,bounds} from './inputs.js?v=2';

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
  const schedule = loanSchedule(d);
  let balance = 0;
  const years = schedule.slice(0,10).map(part=>{
    const y = operatingYear(d, d.imu, part.yr, part.debt);
    balance += y.net;
    return {...y,...part,flow:y.net,afterRelief:balance,grant:0,credit:0};
  });
  return {...years[0],years,schedule,portal:true,inputs:{...values},capital,budget,total,remaining,upfront,afterAid,limit,pmt,pv:solarPlan(d)};
}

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
