const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const withCents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function money(cents: number) {
  return (cents % 100 ? withCents : dollars).format(cents / 100);
}

export function initCoordinatorOffer(offer: HTMLElement) {
  const inputs = ['rate', 'hours', 'weeks', 'salary-offer'].map(id =>
    offer.querySelector<HTMLInputElement>('#' + id)!);
  const answer = offer.querySelector<HTMLElement>('#annual')!;
  const difference = offer.querySelector<HTMLElement>('#difference')!;

  function update() {
    const [rate, hours, weeks, annual] = inputs.map(input => {
      const valid = input.validity.valid && Number.isFinite(input.valueAsNumber);
      input.setAttribute('aria-invalid', String(!valid));
      return valid ? input.valueAsNumber : NaN;
    });
    const salaryCents = Math.round(annual * 100);
    const hourlyCents = Math.round(Math.round(rate * 100) * hours * weeks);
    if (!Number.isSafeInteger(hourlyCents) || !Number.isSafeInteger(salaryCents)) {
      answer.textContent = 'Check your figures';
      difference.textContent = 'Enter both offers, 1 to 168 hours per week and 1 to 52 paid weeks.';
      return;
    }

    const gap = hourlyCents - salaryCents;
    answer.textContent = money(hourlyCents) + ' a year at the hourly rate';
    difference.textContent = gap === 0
      ? 'The two offers pay the same base amount.'
      : (gap > 0 ? 'The hourly job' : 'The annual offer') + ' pays ' + money(Math.abs(gap)) + ' more per year.';
  }

  offer.querySelector('fieldset')!.disabled = false;
  offer.addEventListener('input', update);
  window.addEventListener('pageshow', update);
  update();
}
