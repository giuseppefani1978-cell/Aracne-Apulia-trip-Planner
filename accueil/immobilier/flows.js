/** EUR, full operating years after purchase. All rates are percentages. */
export const cents = x => Math.round((x + 1e-10) * 100) / 100;

export function payment(capital, rate, years) {
  const i = rate / 1200, n = 12 * Math.max(years, 1);
  return i ? capital * i / -Math.expm1(-n * Math.log1p(i)) : capital / n;
}

// Older estimates have an installed capacity and full quote, no panel count.
export function solarPlan(d) {
  const byPanel = d.pvMode === 'panels';
  const active = d.solar && (!byPanel || d.panelCount > 0);
  const kw = byPanel ? d.panelCount * d.panelWatts / 1000 : d.kw;
  const price = byPanel ? cents(d.panelCount * d.panelPrice + d.installation) : d.pvCost;
  return { active, kw: active ? kw : 0, cost: active ? price : 0 };
}

export function operatingYear(d, imu, yr, debt) {
  const i = yr - 1, infl = (1 + d.inflation / 100) ** i;
  const maintenance = (1 + (d.inflation + d.maintenance) / 100) ** i;
  const rate = d.rate * (1 + d.growth / 100) ** i;
  const pv = solarPlan(d);
  const production = pv.kw * d.yield * (1 - d.loss / 100) ** i;
  const usable = Math.max(0, d.elec - d.fixedElec) * infl;
  const used = Math.min(production * d.self / 100, d.retail ? usable / d.retail : 0);
  const saving = used * d.retail, exported = production - used, sold = exported * d.sell;
  const pvService = pv.active ? d.pvFee * infl : 0;
  const pvTax = sold * d.pvTax / 100;
  const replacement = pv.active && d.replYear === yr ? d.repl : 0;
  const pvExpense = pvService + pvTax + replacement;
  const revenuePV = sold - pvExpense, benefit = revenuePV + saving;
  const rent = rate * d.nights;
  const variable = rent * d.fees / 100 + d.unitCost * infl * d.nights;
  const tax = rent * d.tax / 100 + d.extraTax;
  const reserve = d.reserve * maintenance;
  const local = (imu + d.tari) * infl;
  const utilities = Math.max(0, (d.elec + d.water + d.gas) * infl - saving);
  const upkeep = d.service * maintenance;
  const property = (d.insurance + d.condo + d.other) * infl;
  const expenses = {local, utilities, upkeep, property, variable, pvService};
  const opex = local + utilities + upkeep + property + variable + pvService;
  const annual = local + utilities + saving + upkeep + property + reserve;
  const income = rent + sold;
  const surplus = income - opex;
  const operating = surplus - reserve - pvTax - replacement;
  const net = operating - tax - debt;
  const unit = rate * (1 - (d.fees + d.tax) / 100) - d.unitCost * infl;
  const burden = annual + debt + d.extraTax - benefit;
  const threshold = burden <= 0 ? 0 : unit <= 0 ? null : Math.ceil(burden / unit - 1e-8);
  const minPrice = d.nights && d.fees + d.tax < 100
    ? Math.max(0, (burden / d.nights + d.unitCost * infl) / (1 - (d.fees + d.tax) / 100)) : null;
  return { yr, rate, rent, annual, variable, tax, production, used, saving, exported, sold,
    pvExpense, revenuePV, benefit, operating, debt, net, unit, threshold, minPrice,
    pvTax, replacement, reserve, expenses, opex, income, surplus };
}

// Grouping used by both dashboards. Funding and later payments are never CAPEX.
export function capitalBreakdown(d, c) {
  return {
    purchase: d.price,
    closing: cents(c.agent + d.notary + c.taxesAtPurchase.tax + d.entity),
    building: cents(d.works + c.contingency),
    equipment: d.furniture,
    panels: solarPlan(d).cost,
    otherCap: cents(d.miscCap + (c.bank > 0 ? d.loanFees : 0))
  };
}

// A fixed-rate bank loan is paid monthly. The family advances capital at 0%
// with four equal instalments a year. No cash, grants or property cover here.
export function loanSchedule({bank,family,bankRate,term,familyTerm,loanCover}) {
  const instalment = payment(bank,bankRate,term);
  const familyAnnual = family/Math.max(1,familyTerm);
  const monthlyRate = bankRate/1200;
  const length = Math.max(10,bank ? term : 0,family ? familyTerm : 0);
  let outstanding = bank;
  return Array.from({length},(_,i)=>{
    const yr = i+1, active = bank>0 && yr<=term;
    // Remaining annuity value, computed backwards to avoid accumulating
    // rounding errors on long loans. Force the last balance to exactly zero.
    const n = Math.max(0,term-yr)*12;
    const bankBalance = !active || !n ? 0 : monthlyRate
      ? instalment*(-Math.expm1(-n*Math.log1p(monthlyRate)))/monthlyRate
      : instalment*n;
    const principal = Math.max(0,outstanding-bankBalance);
    const bankPay = active ? instalment*12 : 0;
    const interest = monthlyRate ? Math.max(0,bankPay-principal) : 0;
    outstanding = bankBalance;
    const privatePay = yr<=familyTerm ? familyAnnual : 0;
    const familyBalance = Math.max(0,familyTerm-yr)*familyAnnual;
    const loanInsurance = active ? loanCover : 0;
    return {yr,principal,interest,bankPay,privatePay,loanInsurance,bankBalance,familyBalance,
      balance:bankBalance+familyBalance,debt:bankPay+privatePay+loanInsurance};
  });
}
