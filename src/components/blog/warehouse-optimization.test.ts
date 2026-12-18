import { describe, expect, it } from 'vitest';
import { comparePickRoute, compareSlots, putawaySchedule } from './warehouse-optimization';

describe('Pick route with a second SKU', () => {
  it.each([
    [1, 900, 2, 1],
    [3, 1050, 1, 2],
    [4, 1200, 0, 3],
  ])('stops at the farthest required bay when another pick is in bay %i', (bay, closer, saved, addedLabor) => {
    expect(comparePickRoute(bay)).toMatchObject({ original: 1200, closer, saved, addedLabor });
  });
});

describe('Warehouse slotting trial', () => {
  it('counts travel and the final refill for the next run', () => {
    expect(compareSlots(12, 3)).toMatchObject({ current: 11, trial: 12, refills: 2, outcome: '1 minute more work' });
    expect(compareSlots(24, 3)).toMatchObject({ trial: 9, refills: 1, outcome: '2 minutes less work' });
  });
  it('accounts for extra trips and the break-even point', () => {
    expect(compareSlots(8, 1)).toMatchObject({ current: 9, trial: 9, refills: 3, outcome: 'No change in total labor' });
    expect(compareSlots(6, 0.5)).toMatchObject({ current: 8.5, trial: 8, refills: 4, outcome: '0.5 minutes less work' });
    expect(compareSlots(10, 2).refills).toBe(3);
  });
});

describe('Putaway coverage', () => {
  it('keeps work sequential and reports a missed cutoff', () => {
    const schedule = putawaySchedule(560);
    expect(schedule).toMatchObject({ finish: '10:05', margin: '5 min late', longest: 25, idle: 0 });
    expect(schedule.jobs[1].start).toBe(schedule.jobs[0].end);
  });
  it('cannot put away a load before it is ready', () => {
    const early = putawaySchedule(530);
    expect(early).toMatchObject({ finish: '9:55', idle: 20, longest: 5 });
    expect(early.jobs[2].start).toBe(580);
    expect(putawaySchedule(550)).toMatchObject({ finish: '9:55', idle: 0, longest: 15 });
    expect(putawaySchedule(555).margin).toBe('on time');
  });
});
