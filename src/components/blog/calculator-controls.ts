// Initialize once per article, including when Astro navigates without a reload.
export function onArticle<T extends HTMLElement>(id: string, setup: (element: T) => void) {
  function initialize() {
    const element = document.getElementById(id) as T | null;
    if (!element || element.hasAttribute('data-calculator-ready')) return;
    setup(element);
    element.setAttribute('data-calculator-ready', '');
  }
  initialize();
  document.addEventListener('astro:page-load', initialize);
}

export function onCalculator(id: string, setup: (form: HTMLFormElement) => () => void) {
  onArticle<HTMLFormElement>(id, form => {
    const update = setup(form);
    form.addEventListener('submit', event => event.preventDefault());
    // Native reset flattens the structured output to a text node.
    form.addEventListener('reset', event => {
      event.preventDefault();
      for (const field of form.querySelectorAll('input')) field.value = field.defaultValue;
      update();
    });
    form.addEventListener('input', event => {
      if (!(event.target as Element).closest('output')) update();
    });
    update();
  });
}

export function mark(button: HTMLElement, pressed: boolean) {
  button.setAttribute('aria-pressed', String(pressed));
}

export function paintTrack(slider: HTMLInputElement, label: string) {
  const fraction = (slider.valueAsNumber - Number(slider.min)) / (Number(slider.max) - Number(slider.min));
  slider.style.setProperty('--fraction', String(fraction || 0));
  slider.setAttribute('aria-valuetext', label);
}

export function readField(input: HTMLInputElement) {
  return input.valueAsNumber / (input.type === 'time' ? 60000 : 1);
}

export function isInvalid(input: HTMLInputElement) {
  return !input.value || !input.validity.valid;
}

export function showWarning(form: HTMLFormElement, message = '') {
  form.querySelector('[data-error]')!.textContent = message;
  form.querySelector('output')!.toggleAttribute('data-invalid', Boolean(message));
}
