interface WeekType {
  weeks: number;
  loads: number;
  minutes: number;
  rate: number;
}

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const money = (cents: number) => dollars.format(cents / 100).replace(/\.00$/, '');

export function compareDelayCosts(periods: WeekType[], extraCharges: number[], reduction: number, avoidedCharges = 0) {
  let duration = 0;
  let billedMinutes = 0;
  let current = 0;
  let revised = 0;
  for (const { weeks, loads, minutes, rate } of periods) {
    const loadCount = weeks * loads;
    const hourlyCents = Math.round(rate * 100);
    duration += weeks;
    billedMinutes += loadCount * minutes;
    current += loadCount * minutes * hourlyCents;
    // A cut larger than this group's average eliminates its detention at most.
    revised += loadCount * Math.max(0, minutes - reduction) * hourlyCents;
  }

  // Round the period estimate once. Chargebacks, overtime and replacement
  // freight come from period totals, so a one-off expense is counted once.
  const detention = Math.round(current / 60);
  const extra = extraCharges.reduce((sum, amount) => sum + Math.round(amount * 100), 0);
  // Other fees are only avoidable when the operator identifies a separate saving.
  const avoided = Math.min(extra, Math.max(0, Math.round(avoidedCharges * 100)));
  const savings = detention - Math.round(revised / 60) + avoided;
  const total = detention + extra;
  return {
    period: number.format(duration) + (duration === 1 ? ' week' : ' weeks'),
    hours: number.format(billedMinutes / 60) + (billedMinutes === 60 ? ' billed hour' : ' billed hours'),
    detention: money(detention),
    extra: money(extra),
    total: money(total),
    savings: money(savings),
    revised: money(total - savings),
    shareSaved: total ? savings / total : 0,
  };
}
