(() => {
  const trial = document.querySelector('#content .pd-cost');
  if (trial) {
    const choices = trial.querySelector('.pd-choices');
    choices.hidden = false;
    const money = (n) => '$' + n.toLocaleString('en-US');
    for (const button of choices.children) {
      button.addEventListener('click', () => {
        for (const item of choices.children) item.setAttribute('aria-pressed', item === button);
        const charges = Number(button.dataset.bills);
        const bill = charges * 150;
        const total = bill + 600;
        trial.querySelector('[data-total]').textContent = money(total);
        trial.querySelector('[data-bill]').textContent = charges + ' charges (' + money(bill) + ')';
        trial.querySelector('[data-charges]').style.width = (100 * bill) / 1950 + '%';
        trial.querySelector('output').textContent =
          total === 1800
            ? 'The trial breaks even at $1,800'
            : money(Math.abs(total - 1800)) + (total > 1800 ? ' over' : ' under') + ' the original bill';
      });
    }
  }

  const editor = document.querySelector('#warehouse-job-ad-template');
  if (!editor) return;
  const ads = editor.querySelectorAll('textarea');
  const choices = editor.querySelector('.pd-choices');
  const copy = editor.querySelector('[data-copy]');
  const restore = editor.querySelector('[data-restore]');
  const status = editor.querySelector('[role=status]');
  const undo = new Map();
  let active = ads[0];
  function update() {
    status.textContent = '';
    restore.disabled = active.value === active.defaultValue && !undo.has(active);
    restore.textContent = undo.has(active) ? 'Undo reset' : 'Reset this ad';
    copy.disabled = !active.value.trim();
  }
  ads.forEach((ad, index) => {
    choices.children[index].addEventListener('click', () => {
      active = ad;
      ads.forEach((item, i) => {
        item.hidden = item !== active;
        choices.children[i].setAttribute('aria-pressed', item === active);
      });
      update();
    });
    ad.addEventListener('input', () => {
      undo.delete(ad);
      update();
    });
  });
  restore.addEventListener('click', () => {
    if (undo.has(active)) {
      active.value = undo.get(active);
      undo.delete(active);
    } else {
      undo.set(active, active.value);
      active.value = active.defaultValue;
    }
    active.scrollTop = 0;
    update();
  });
  copy.addEventListener('click', async () => {
    const ad = active;
    const text = ad.value;
    try {
      await navigator.clipboard.writeText(text);
      if (ad === active && text === ad.value) status.textContent = 'Job ad copied';
    } catch {
      if (ad !== active) return;
      ad.focus();
      ad.select();
      status.textContent = 'Text selected. Choose Copy on your device.';
    }
  });
  choices.hidden = editor.querySelector('.pd-toolbar').hidden = false;
  update();
})();
