(() => {
  const panel = document.querySelector('#team-bonus');
  if (panel) {
    const buttons = panel.querySelectorAll('button[data-cleared]');
    const messages = [
      'The crew needs 995 correct cases to qualify. The records show three fewer.',
      'Two cases short. Check the paperwork for the two remaining disputes.',
      'One case short. A third correction would earn all eight people $75 each.',
      'Both targets met. The third correction brings the crew to exactly 99.5%. All eight people earn $75 each.',
    ];
    const show = (count) => {
      for (const b of buttons) b.setAttribute('aria-pressed', String(Number(b.dataset.cleared) === count));
      panel
        .querySelectorAll('.st-boxes span')
        .forEach((el, i) => el.classList.toggle('st-verified', i < count));
      panel.querySelector('[data-b-cases]').textContent = 992 + count + ' of 1,000';
      panel.querySelector('[data-b-rate]').textContent = ((992 + count) / 10).toFixed(1) + '%';
      panel.querySelector('[data-b-amount]').textContent = count === 3 ? '$600' : '$0';
      panel.querySelector('[data-b-note]').textContent = messages[count];
    };
    for (const button of buttons) button.addEventListener('click', () => show(+button.dataset.cleared));
  }
})();

(() => {
  for (const board of document.querySelectorAll('.mb-board')) {
    const toggle = board.querySelector('.mb-switch');
    const buttons = [...toggle.querySelectorAll('button')];
    const items = [...board.querySelectorAll('dd')];
    const sr = board.querySelector('.mb-sr');
    const show = (mode) => {
      const early = mode === 'early';
      board.dataset.mbState = mode;
      for (const b of buttons) b.setAttribute('aria-pressed', String(mode === b.dataset.mbCall));
      sr.textContent = early ? 'Call after the first row' : 'Call after the full load';
      items.forEach((d) => {
        const { mbBefore, mbTrial } = d.dataset;
        d.querySelector('strong').textContent = early ? mbTrial : mbBefore;
        d.querySelector('span').textContent = early ? 'Previously ' + mbBefore : mbTrial + ' in the trial';
      });
    };
    for (const b of buttons) b.addEventListener('click', () => show(b.dataset.mbCall));
    toggle.hidden = false;
  }
})();
