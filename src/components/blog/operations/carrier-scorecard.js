(() => {
  const box = document.getElementById('score-calculator');
  if (!box) return;
  const get = (selector) => box.querySelector(selector);
  const list = (selector) => Array.from(box.querySelectorAll(selector));
  const options = list('.sc-modes button');
  const rows = list('.sc-line');
  const values = list('.sc-value');
  const sliders = list('.sc-drag');
  const overall = get('.sc-result strong');
  const results = list('.sc-result b');
  const advice = get('#sc-advice');
  const impact = get('#sc-impact');
  const compare = get('#sc-recheck');
  const defaultMessage = impact.textContent;
  const count = (n) => n.toLocaleString('en-US');
  const percent = (n) => (n === null ? '–' : (100 * n).toFixed(1) + '%');
  const rate = (n, d) => (n !== null && d > 0 ? n / d : null);
  const score = ([offers, accepted, delivered, onTime, clean]) => {
    const rates = [rate(accepted, offers), rate(onTime, delivered), rate(clean, delivered)];
    const total = rates.includes(null) ? null : rates.reduce((a, b) => a + b) / 3;
    return { rates, total };
  };

  // The baseline is always the workbook. The recheck changes only the on-time numerator.
  function showExamples() {
    rows.forEach((row) => {
      const sample = row.dataset.counts.split(',').map(Number);
      if (compare.checked) sample[3]++;
      const { rates, total } = score(sample);
      const punctual = row.querySelectorAll('.sc-rate')[1];
      punctual.querySelector('b').textContent = percent(rates[1]);
      punctual.querySelector('i').style.width = rates[1] * 100 + '%';
      punctual.querySelector('.sc-count').textContent = sample[3] + ' of ' + sample[2];
      row.querySelector('strong').textContent = percent(total);
    });
    impact.textContent = compare.checked
      ? 'C moves ahead. One correction adds 3.7 percentage points to C’s score across nine deliveries, but just 1.1 points to A’s across 29.'
      : defaultMessage;
  }
  compare.addEventListener('change', showExamples);
  options.forEach((button) =>
    button.addEventListener('click', () => {
      for (const option of options) {
        const current = option === button;
        option.setAttribute('aria-pressed', String(current));
        document.getElementById(option.getAttribute('aria-controls')).hidden = !current;
      }
    }),
  );

  // Never rewrite another input while the reader is changing a count.
  const parents = [null, 0, 1, 2, 2];
  const labels = list('.sc-field label').map((label) => label.textContent.toLowerCase());
  const parse = (text) => {
    const v = text.trim();
    if (!v) return null;
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(v)) return NaN;
    const n = Number(v.replaceAll(',', ''));
    return Number.isSafeInteger(n) ? n : NaN;
  };
  let offerScale = 100;
  function update() {
    const data = values.map((field) => parse(field.value));
    const [offers, accepted, delivered, onTime, clean] = data;
    let error = '';
    for (const [i, slider] of sliders.entries()) {
      const n = data[i];
      const parent = parents[i];
      const maximum = parent === null ? offerScale : data[parent];
      const invalid = Number.isNaN(n) || (parent !== null && maximum !== null && n > maximum);
      values[i].setAttribute('aria-invalid', String(invalid));
      if (invalid && !error) {
        error = Number.isNaN(n)
          ? 'Use a whole number of zero or more for ' + labels[i] + '.'
          : 'Check ' +
            labels[i] +
            '. You entered ' +
            count(n) +
            ' but have only ' +
            count(maximum) +
            ' ' +
            labels[parent] +
            '.';
      }
      slider.disabled = !Number.isFinite(maximum) || maximum === 0;
      slider.max = slider.disabled ? 1 : maximum;
      slider.value = slider.disabled || invalid || n === null ? 0 : n;
      slider.setAttribute(
        'aria-valuetext',
        invalid ? 'Check count' : n === null ? 'No count entered' : count(n),
      );
      slider.parentElement.style.setProperty('--fraction', slider.valueAsNumber / Number(slider.max));
    }
    const { rates, total } = score(data);
    overall.textContent = error || total === null ? 'Pending' : percent(total);
    results.forEach((value, i) => {
      value.textContent = error ? '–' : percent(rates[i]);
    });
    let note;
    if (error) note = error;
    else if (offers === 0) note = 'You need at least one load offered to calculate acceptance.';
    else if (offers === null) note = 'How many loads did you offer this carrier?';
    else if (accepted === null) note = 'How many of those loads did the carrier accept?';
    else if (accepted === 0 || delivered === 0)
      note = 'With no deliveries to review, only acceptance can be scored.';
    else if (delivered === null) note = 'Of the accepted loads, how many reached the receiver?';
    else if (onTime === null || clean === null)
      note = 'Count on-time and error-free deliveries separately. A load can pass both checks.';
    else {
      const pending = accepted - delivered;
      const matched = Math.min(onTime, clean);
      const minimum = Math.max(0, onTime - (delivered - clean));
      note =
        delivered === 1
          ? matched
            ? 'The delivery passed both checks.'
            : 'The delivery failed at least one check.'
          : matched === minimum
            ? count(matched) + ' of ' + count(delivered) + ' deliveries passed both checks.'
            : 'Between ' +
              count(minimum) +
              ' and ' +
              count(matched) +
              ' of ' +
              count(delivered) +
              ' deliveries passed both checks. Match shipment IDs for the exact count.';
      if (pending)
        note +=
          ' Check the status of ' +
          count(pending) +
          (pending === 1 ? ' undelivered load.' : ' undelivered loads.');
      if (delivered < 20) note += ' With fewer than 20 deliveries, review the sample before moving freight.';
    }
    advice.textContent = note;
  }

  function adjustScale() {
    const n = parse(values[0].value);
    offerScale = n > 100 ? Math.ceil(n / 100) * 100 : 100;
    update();
  }
  for (const [i, field] of values.entries()) {
    field.addEventListener('input', i === 0 ? adjustScale : update);
    const slider = sliders[i];
    const setCount = () => {
      field.value = slider.value;
      update();
    };
    slider.addEventListener('input', setCount);
    // An untouched range starts at zero. A tap at the start still means zero.
    slider.addEventListener('click', () => {
      if (!field.value) setCount();
    });
    slider.addEventListener('keydown', (event) => {
      if (!field.value && ['Home', 'ArrowLeft', 'ArrowDown'].includes(event.key)) setCount();
    });
  }
  values[0].addEventListener('paste', (event) => {
    const cells = event.clipboardData?.getData('text').trim().split(/\s+/) || [];
    if (cells.length !== 5 || cells.some((cell) => !Number.isFinite(parse(cell)))) return;
    event.preventDefault();
    cells.forEach((v, i) => {
      values[i].value = v;
    });
    adjustScale();
  });
  adjustScale();
  showExamples();
  get('.sc-modes').hidden = false;
  get('.sc-switch').hidden = false;
})();

(() => {
  for (const figure of document.querySelectorAll('.ss-time')) {
    const ranges = figure.querySelector('.ss-range');
    const [minutes, loads] = ranges.querySelectorAll('input');
    const [perLoad, volume] = ranges.querySelectorAll('b');
    const dial = figure.querySelector('.ss-wedge'),
      hand = figure.querySelector('.ss-hand');
    const [number, unit, formula] = figure.querySelector('output').children;
    const fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
    const refresh = () => {
      const m = minutes.valueAsNumber,
        n = loads.valueAsNumber,
        sum = m * n;
      for (const slider of [minutes, loads]) {
        slider.style.setProperty('--fraction', slider.valueAsNumber / Number(slider.max));
      }
      perLoad.textContent = fmt.format(m);
      volume.textContent = fmt.format(n);
      minutes.setAttribute('aria-valuetext', m + (m === 1 ? ' minute' : ' minutes') + ' saved per load');
      loads.setAttribute('aria-valuetext', volume.textContent + ' loads per month');
      dial.setAttribute('stroke-dasharray', m + ' 60');
      hand.setAttribute('transform', 'rotate(' + m * 6 + ' 75 78)');
      const short = sum > 0 && sum < 60;
      const value = short ? sum : sum / 60;
      const approx = !short && sum % 6 !== 0;
      number.textContent = (approx ? '≈\u2009' : '') + fmt.format(value);
      unit.textContent = short
        ? 'minutes per month'
        : value === 1
          ? 'truck-hour per month'
          : 'truck-hours per month';
      formula.textContent = m + ' min × ' + volume.textContent + ' loads = ' + fmt.format(sum) + ' min';
    };
    refresh();
    ranges.addEventListener('input', refresh);
    ranges.addEventListener('change', refresh);
    ranges.hidden = false;
  }
})();
