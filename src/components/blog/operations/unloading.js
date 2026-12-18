(() => {
  for (const story of document.querySelectorAll('.ps-count')) {
    const buttons = story.querySelectorAll('[data-ps-units]');
    const fee = story.querySelector('#ps-fee');
    const line = fee.querySelector('.ps-row span');
    const result = fee.querySelector('.ps-row strong');
    const note = fee.querySelector('p');
    const original = [line.textContent, result.textContent, note.textContent];
    for (const button of buttons) {
      button.disabled = false;
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        const extra = button.dataset.psUnits === '18';
        for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
        fee.classList.toggle('ps-over', extra);
        const copy = extra
          ? [
              '18 × $10 = $180',
              '$60 overcharge',
              'The crew built six pallets on the dock. Ask for the unloading line to show 12 pallets and keep the $48 sorting charge separate.',
            ]
          : original;
        line.textContent = copy[0];
        result.textContent = copy[1];
        note.textContent = copy[2];
      });
    }
  }
})();
