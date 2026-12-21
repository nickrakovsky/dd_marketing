// Inputs are local minutes after midnight or dollar amounts. Keep money in
// cents until display, including when a partial hour is billed.
const cents = (value: number) => Math.round(value * 100);
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const money = (amount: number) => usd.format(amount / 100).replace(/\.00$/, '');

export function clock(minutes: number) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return pad(Math.floor(minutes / 60) % 24) + ':' + pad(minutes % 60);
}

export function timeOfDay(minutes: number) {
  return (Math.floor(minutes / 60) % 12 || 12) + clock(minutes).slice(2) + (minutes >= 720 ? ' PM' : ' AM');
}

export function measureVisit(times: number[]) {
  // A single midnight crossing is allowed, but never a visit of a day or more.
  const stages = times.slice(1).map((time, i) => (time - times[i] + 1440) % 1440);
  const total = stages.reduce((sum, duration) => sum + duration, 0);
  if (!(total > 0 && total < 1440)) return null;
  const outside = total - stages[2];
  const longest = Math.max(stages[0], stages[1], stages[3]);
  const focus = outside ? [1, 3, 0].find(i => stages[i] === longest)! : 2;
  return { stages, total, outside, focus, crossed: times[0] + total >= 1440 };
}

export function stockCoverage([count, parts, hourly, arrival, handling]: number[]) {
  const ready = arrival + handling;
  if (hourly <= 0 || arrival < count || ready >= 1440) return null;
  const delay = ready - count;
  const supply = parts * 60 / hourly;
  // Round up only the part shortfall, never the number of minutes on hand.
  const need = Math.max(0, Math.ceil((delay * hourly - 60 * parts) / 60));
  const latest = Math.floor(count + supply - handling);
  return { delay, supply, need, latest, ready };
}

export function compareCrews([quote, people, minutes, rate, supplies, extra]: number[]) {
  const labor = Math.round(people * minutes * cents(rate) / 60);
  const base = labor + cents(supplies);
  const total = base + cents(extra);
  const gap = cents(quote) - base;
  return { labor, base, total, gap, difference: gap - cents(extra) };
}

export function compareLane([loads, minutes, free, rate, rent, moves, cost, labor, extra]: number[]) {
  // Compare in sixtieths of a cent so break-even volume is independent of
  // display rounding. Round once per month rather than once per load.
  const variable = (moves * cents(cost) + cents(labor)) * 60;
  const fixed = (cents(rent) + cents(extra)) * 60;
  const wait = Math.max(0, minutes - free) * cents(rate);
  const live = Math.round(loads * wait / 60);
  const drop = Math.round((fixed + loads * variable) / 60);
  if (![loads * wait, fixed + loads * variable].every(Number.isSafeInteger)) return null;
  const saving = wait - variable;
  let note: string;
  if (saving > 0) {
    const n = Math.ceil(fixed / saving);
    const volume = n.toLocaleString('en-US') + (n === 1 ? ' delivery' : ' deliveries') + ' a month.';
    note = fixed === 0 ? 'Drop costs less on every delivery.' : fixed % saving === 0 ?
      'The two options break even at ' + volume : 'Drop costs less from ' + volume;
  } else {
    note = saving === 0 && fixed === 0 ? 'The two options cost the same at every volume.' :
      'Higher volume alone can’t make drop cheaper at these rates.';
  }
  const diff = live - drop;
  const title = diff === 0 ? 'Same monthly cost' :
    (diff > 0 ? 'Drop trailer' : 'Live unload') + ' costs ' + money(Math.abs(diff)) + ' less per month';
  return { live, drop, title, note };
}

export function detentionInvoice([appointment, gate, release, free, rate, increment]: number[]) {
  if (release < gate || increment <= 0) return null;
  const start = Math.max(appointment, gate);
  const elapsed = Math.max(0, release - start);
  const over = Math.max(0, elapsed - free);
  const blocks = Math.ceil(over / increment);
  const billed = blocks * increment;
  const charge = Math.round(billed * cents(rate) / 60);
  const note = over ? increment === 1 ? 'Billed by the minute.' :
    blocks + ' × ' + increment + ' min. Rounding adds ' + (billed - over) + ' min to the bill.' :
    release < start ? 'The driver was released before the appointment.' :
    'No charge. ' + (start + free - release) + ' min of free time remained at release.';
  return { start, elapsed, over, billed, charge, note };
}
