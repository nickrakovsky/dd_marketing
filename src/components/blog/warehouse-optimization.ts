// Both runs start at packing and retrace the same cross aisle. The other
// stops before the last turn don't affect how far the picker has to go.
export function comparePickRoute(otherBay: number) {
  const approach = 300;
  const spacing = 75;
  const originalBay = 4;
  const closerBay = 2;
  const feetPerMinute = 150;
  const roundTrip = (bay: number) => 2 * (approach + spacing * Math.max(bay, otherBay));
  const original = roundTrip(originalBay);
  const closer = roundTrip(closerBay);
  const saved = (original - closer) / feetPerMinute;
  const extraRefill = 3;
  return { original, closer, saved, addedLabor: extraRefill - saved, lastBay: Math.max(closerBay, otherBay) };
}

// Same 40-line run in both locations. Restock the shelf for the next run.
export function compareSlots(capacity: number, refillMinutes: number) {
  const boxes = 24;
  const refills = Math.ceil(boxes / capacity);
  const current = 8 + refillMinutes;
  const trial = 6 + refills * refillMinutes;
  const change = trial - current;
  const minutes = Math.abs(change);
  const outcome = change === 0
    ? 'No change in total labor'
    : minutes + (minutes === 1 ? ' minute' : ' minutes') + (change > 0 ? ' more work' : ' less work');
  return { current, trial, refills, outcome, scale: Math.max(current, trial) };
}

export function clockTime(minutes: number) {
  return Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0');
}

// Times are minutes after midnight. One operator takes the loads in release order.
export function putawaySchedule(available: number) {
  let free = available;
  let idle = 0;
  const jobs = [540, 550, 580].map(ready => {
    const start = Math.max(free, ready);
    idle += start - free;
    free = start + 15;
    return { ready, start, end: free, wait: start - ready };
  });
  const difference = free - 600;
  const margin = difference === 0 ? 'on time' : Math.abs(difference) + ' min ' + (difference > 0 ? 'late' : 'early');
  return { jobs, idle, margin, finish: clockTime(free), longest: Math.max(...jobs.map(job => job.wait)) };
}
