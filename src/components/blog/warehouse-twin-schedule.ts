// Minutes from 2:30 p.m. Both doors can receive the inbound, but only
// Door 1 can load the pickup. A crew stays through the ten-minute turnover.
const appointment = 30;
const turnover = 10;
const doorTwoAvailable = 10;

function clock(offset: number) {
  const minutes = 150 + offset;
  return Math.floor(minutes / 60) + ':' + String(minutes % 60).padStart(2, '0');
}

export function compareDoors(unload: number, crews: 1 | 2) {
  const occupied = unload + turnover;
  function assignment(door: 1 | 2) {
    const start = door === 1 ? 0 : doorTwoAvailable;
    const free = start + occupied;
    const blockedUntil = door === 1 || crews === 1 ? free : 0;
    const pickup = Math.max(appointment, blockedUntil);
    const late = pickup - appointment;
    return {
      door, start, free, pickup, late,
      interval: clock(start) + '–' + clock(free),
      result: 'Pickup at ' + clock(pickup) + ' p.m. (' + (late ? late + ' min late' : 'on time') + ')',
    };
  }
  const first = assignment(1);
  const second = assignment(2);
  // Prioritise the pickup. On equal pickup times, avoid making the inbound wait.
  const preferred = first.pickup <= second.pickup ? first : second;
  const why = first.late === 0
    ? 'Both plans keep the pickup on time. Door 1 saves the inbound driver a ' + doorTwoAvailable + '-minute wait.'
    : preferred === first
      ? 'One crew has to finish receiving before it can load the pickup. Starting now cuts the pickup delay from ' + second.late + ' to ' + first.late + ' minutes.'
      : 'The inbound driver waits ' + doorTwoAvailable + ' minutes, but the other crew can start loading at 3 p.m. That saves the pickup driver ' + first.late + ' minutes.';
  return { assignments: [first, second], preferred: preferred.door, why };
}
