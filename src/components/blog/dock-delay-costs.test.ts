import { describe, expect, it } from 'vitest';
import { compareDelayCosts } from './dock-delay-costs';

const regular = { weeks: 1, loads: 100, minutes: 30, rate: 75 };

describe('Dock delay costs', () => {
  it('reproduces the example before and after the reduction', () => {
    expect(compareDelayCosts([regular], [1000, 300, 300], 15)).toMatchObject({
      period: '1 week', hours: '50 billed hours', detention: '$3,750',
      extra: '$1,600', total: '$5,350', savings: '$1,875', revised: '$3,475',
    });
  });

  it('prices each week type at its own rate and includes one-off charges only once', () => {
    const peak = { weeks: 2, loads: 120, minutes: 45, rate: 100 };
    const costs = compareDelayCosts([{ ...regular, weeks: 10 }, peak], [500, 300, 210.50], 15);
    expect(costs).toMatchObject({
      period: '12 weeks', hours: '680 billed hours', detention: '$55,500',
      total: '$56,510.50', savings: '$24,750', revised: '$31,760.50',
    });
  });

  it('caps the savings separately for each average and retains other charges', () => {
    const peak = { weeks: 1, loads: 1, minutes: 60, rate: 100 };
    expect(compareDelayCosts([regular, peak], [60, 25, 0], 45)).toMatchObject({
      total: '$3,935', savings: '$3,825', revised: '$110',
    });
  });

  it('adds only the specific charges avoided and caps them at the recorded cost', () => {
    expect(compareDelayCosts([regular], [1000, 300, 300], 15, 500))
      .toMatchObject({ total: '$5,350', revised: '$2,975', savings: '$2,375' });
    expect(compareDelayCosts([regular], [100], 0, 105))
      .toMatchObject({ revised: '$3,750', savings: '$100' });
  });

  it('handles no billable time, no change and fractional rates', () => {
    expect(compareDelayCosts([{ ...regular, loads: 0 }], [0, 0, 0], 30))
      .toMatchObject({ total: '$0', revised: '$0', shareSaved: 0 });
    expect(compareDelayCosts([{ ...regular, loads: 2, rate: 73.49 }], [0, 0, 0], 0))
      .toMatchObject({ hours: '1 billed hour', total: '$73.49', savings: '$0', revised: '$73.49' });
  });
});
