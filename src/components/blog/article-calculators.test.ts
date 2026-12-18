import { describe, expect, it } from 'vitest';
import { clock, compareCrews, compareLane, detentionInvoice, measureVisit, stockCoverage, timeOfDay } from './article-calculators';

describe('Truck dwell time', () => {
  it('uses the entire gate-to-gate visit and isolates time outside unloading', () => {
    expect(measureVisit([480, 495, 525, 575, 585])).toMatchObject({
      stages: [15, 30, 50, 10], total: 105, outside: 55, focus: 1, crossed: false,
    });
  });
  it('allows one midnight crossing, but rejects zero or 24 hours and inconsistent dates', () => {
    expect(measureVisit([1435, 5, 25, 30, 40])).toMatchObject({ total: 45, crossed: true });
    expect(clock(1480)).toBe('00:40');
    expect(measureVisit([0, 0, 0, 0, 0])).toBeNull();
    expect(measureVisit([5, 7, 9, 10, 5])).toBeNull();
    expect(measureVisit([100, 200, 190, 230, 240])).toBeNull();
  });
});

describe('Parts available at the line', () => {
  it('includes transfer time, with and without the spare parts', () => {
    expect(stockCoverage([480, 120, 60, 540, 30])).toMatchObject({ need: 0, ready: 570, latest: 570 });
    expect(stockCoverage([480, 120, 60, 590, 30])).toMatchObject({ need: 20, ready: 620, latest: 570 });
    expect(stockCoverage([480, 140, 60, 590, 30])).toMatchObject({ need: 0, latest: 590 });
  });
  it('rounds a partial part up and rejects invalid same-day comparisons', () => {
    expect(stockCoverage([480, 1, 1, 540, 1])?.need).toBe(1);
    expect(stockCoverage([480, 1, 0, 540, 30])).toBeNull();
    expect(stockCoverage([480, 1, 1, 450, 30])).toBeNull();
    expect(stockCoverage([480, 1, 1, 1430, 10])).toBeNull();
  });
});

describe('Unloading costs in cents', () => {
  it('adds coverage once and identifies the break-even amount before coverage', () => {
    expect(compareCrews([168, 2, 90, 32, 24, 65])).toEqual({
      labor: 9600, base: 12000, total: 18500, gap: 4800, difference: -1700,
    });
    expect(compareCrews([168, 2, 90, 32, 24, 0]).difference).toBe(4800);
    expect(compareCrews([168, 2, 90, 32, 24, 48]).difference).toBe(0);
  });
  it('handles cents and a quote below the base labor cost', () => {
    expect(compareCrews([98.45, 2, 90, 20, 24, 14.45]).difference).toBe(0);
    expect(compareCrews([98.45, 2, 90, 32, 24, 0]).gap).toBe(-2155);
  });
});

describe('Drop and live unload totals', () => {
  const lane = (loads: number, extra = 0) => compareLane([loads, 160, 120, 75, 900, 2, 10, 5, extra]);
  it('keeps rent and other monthly costs separate from per-load charges', () => {
    expect(lane(40)).toMatchObject({ live: 200000, drop: 190000 });
    expect(lane(30)).toMatchObject({ live: 150000, drop: 165000 });
    expect(lane(40, 150)).toMatchObject({ live: 200000, drop: 205000 });
    expect(lane(36)?.title).toBe('Same monthly cost');
    expect(lane(0)).toMatchObject({ live: 0, drop: 90000 });
  });
  it('distinguishes an exact break-even volume from the first cheaper load', () => {
    expect(lane(40)?.note).toContain('break even at 36 deliveries');
    expect(lane(40, .01)?.note).toContain('less from 37 deliveries');
    expect(compareLane([60, 1, 0, 1, 1, 0, 0, 0, 0])).toMatchObject({ live: 100, drop: 100 });
  });
  it('avoids misleading thresholds without per-load savings or safe cent precision', () => {
    expect(compareLane([40, 30, 120, 75, 900, 2, 10, 5, 0])?.note).toContain('can’t make drop cheaper');
    expect(compareLane([1e8, 160, 120, 75, 900, 1e6, 10, 5, 0])).toBeNull();
  });
});

describe('Detention invoice', () => {
  it('starts at the later time and rounds each started billing block up', () => {
    expect(detentionInvoice([540, 535, 700, 120, 80, 15])).toMatchObject({
      start: 540, elapsed: 160, over: 40, billed: 45, charge: 6000,
    });
    expect(detentionInvoice([540, 560, 700, 120, 80, 15])).toMatchObject({ start: 560, billed: 30, charge: 4000 });
  });
  it('rounds minute billing to cents only after multiplying by elapsed billable time', () => {
    expect(detentionInvoice([540, 535, 700, 120, 80, 1])?.charge).toBe(5333);
    expect(detentionInvoice([540, 535, 700, 120, 80, 60])?.charge).toBe(8000);
    expect(detentionInvoice([540, 535, 700, 160, 80, 15])?.charge).toBe(0);
  });
  it('keeps noon and midnight distinct and rejects release before gate check-in', () => {
    expect(timeOfDay(0)).toBe('12:00 AM');
    expect(timeOfDay(720)).toBe('12:00 PM');
    expect(detentionInvoice([540, 1280, 700, 120, 80, 15])).toBeNull();
    expect(detentionInvoice([540, 510, 530, 0, 80, 15])?.charge).toBe(0);
  });
});
