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
