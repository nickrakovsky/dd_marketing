import { describe, expect, it } from 'vitest';
import { compareDoors } from './warehouse-twin-schedule';

describe('Warehouse twin dock schedule', () => {
  it('can load at Door 1 while the second crew is still at Door 2', () => {
    const plan = compareDoors(45, 2);
    expect(plan.preferred).toBe(2);
    expect(plan.assignments[0]).toMatchObject({ interval: '2:30–3:25', late: 25 });
    expect(plan.assignments[1]).toMatchObject({ interval: '2:40–3:35', late: 0 });
  });

  it('reserves the shared crew for turnover as well as unloading', () => {
    const plan = compareDoors(45, 1);
    expect(plan.preferred).toBe(1);
    expect(plan.assignments.map(plan => plan.late)).toEqual([25, 35]);
  });

  it('saves inbound wait when the earlier door can clear exactly on time', () => {
    expect(compareDoors(20, 2).preferred).toBe(1);
    expect(compareDoors(25, 2).preferred).toBe(2);
    expect(compareDoors(10, 1).preferred).toBe(1);
  });

  it('keeps every option on the same clock, including the latest possible release', () => {
    for (const crews of [1, 2] as const) {
      for (let unload = 10; unload <= 70; unload += 5) {
        const { assignments: [first, second], preferred } = compareDoors(unload, crews);
        expect(first.pickup).toBe(Math.max(30, unload + 10));
        expect(second.pickup).toBe(crews === 1 ? Math.max(30, unload + 20) : 30);
        expect(second.free).toBeLessThanOrEqual(90);
        expect(preferred).toBe(first.late > second.late ? 2 : 1);
      }
    }
    expect(compareDoors(70, 1).assignments[1].interval).toBe('2:40–4:00');
  });
});
