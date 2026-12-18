import { money } from './article-calculators';
import { isInvalid, paintTrack } from './calculator-controls';

// The number field allows an exact amount, including fractional dollars
// and amounts above the slider's default range.
export function laneInputs(form: HTMLFormElement) {
  const rows = [...form.querySelectorAll('.lt-row')].map(row => {
    const [range, exact] = row.querySelectorAll('input');
    const step = Number(range.step);
    range.oninput = () => { exact.value = range.value; };
    exact.onfocus = () => exact.select();
    return { range, exact, step };
  });
  return () => rows.map(({ range, exact, step }) => {
    if (isInvalid(exact)) return NaN;
    const value = exact.valueAsNumber;
    // Keep an off-step exact entry in sync without rounding it to a preset.
    if (document.activeElement !== range) {
      range.step = value % step ? exact.step : String(step);
      range.max = String(Math.max(Number(range.dataset.limit), Math.ceil(value / step) * step));
    }
    range.value = exact.value;
    paintTrack(range, range.dataset.unit === '$' ? money(Math.round(value * 100)) : (value + ' ' + range.dataset.unit).trim());
    return value;
  });
}
