(() => {
  const panel = document.getElementById('arrival-pattern');
  if (!panel) return;
  const picker = panel.querySelector('.cg-schedules');
  const buttons = Array.from(picker.querySelectorAll('button'));
  const waiting = Array.from(panel.querySelectorAll('.cg-wait'));
  const [peak, total] = panel.querySelectorAll('output strong');
  const description = panel.querySelector('.cg-explanation');
  const allAtOnce = description.textContent;
  const notes = {
    12: allAtOnce,
    4: 'Four arrive at 7, four at 8 and four at 9. The line grows by two each hour. The last pair waits three hours.',
    2: 'Each pair goes straight to the doors. The shift ends at the same time, with no waiting. Even one long unload could change that.',
  };
  function show(button) {
    const batch = Number(button.dataset.batch);
    let hours = 0,
      queue = 0;
    // Each row is a pair, one truck per door. The start of unloading is fixed.
    waiting.forEach((bar, start) => {
      const arrival = Math.floor((start * 2) / batch);
      const duration = start - arrival;
      bar.style.setProperty('--duration', duration);
      hours += duration * 2;
      const arrived = Math.min(12, (start + 1) * batch);
      queue = Math.max(queue, arrived - (start + 1) * 2);
    });
    for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
    peak.textContent = queue;
    total.textContent = hours + ' hrs';
    description.textContent = notes[batch];
  }
  for (const button of buttons) button.addEventListener('click', () => show(button));
  picker.hidden = false;
})();
