// Without JavaScript each entry remains a usable disclosure.
export function initColdChainSelector(box: HTMLElement) {
  const toolbar = box.querySelector<HTMLElement>('.cc-look-controls')!;
  const locationField = toolbar.querySelector<HTMLSelectElement>('#cc-look-region')!;
  const foodDocument = toolbar.querySelector<HTMLElement>('#cc-look-food-doc')!;
  const productDocument = toolbar.querySelector<HTMLElement>('#cc-look-product-doc')!;
  const categories = Array.from(toolbar.querySelectorAll<HTMLInputElement>('[name="cc-look-category"]'));
  const products = Array.from(toolbar.querySelectorAll<HTMLSelectElement>('select[data-category]'));
  const cards = Array.from(box.querySelectorAll<HTMLDetailsElement>('.cc-look-result'));
  const status = box.querySelector<HTMLElement>('#cc-look-status')!;

  function update(announce = true) {
    const category = categories.find(input => input.checked)?.value;
    const field = products.find(select => select.dataset.category === category);
    const product = field?.value ?? category;
    const result = cards.find(card => card.dataset.product === product &&
      (!card.dataset.region || card.dataset.region === locationField.value));
    if (!result) return;

    foodDocument.hidden = category !== 'food';
    for (const select of products) select.parentElement!.hidden = select !== field;
    locationField.parentElement!.hidden = !result.dataset.region;
    productDocument.hidden = !!result.dataset.region;
    if (!productDocument.hidden) {
      productDocument.querySelector('dd')!.textContent = field?.selectedOptions[0]?.dataset.document ?? '';
    }
    for (const card of cards) {
      card.hidden = card !== result;
      card.open = card === result;
    }
    if (announce) {
      status.textContent = result.querySelector('summary')!.textContent + '. ' + result.querySelector('h3')!.textContent;
    }
  }

  function reveal() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;

    const entry = cards.find(item => item === target);
    if (entry) {
      const { product, region } = entry.dataset;
      const field = products.find(select => Array.from(select.options).some(option => option.value === product));
      const category = categories.find(input => input.value === (field?.dataset.category ?? product));
      if (!category || !product) return;
      category.checked = true;
      if (field) field.value = product;
      if (region) locationField.value = region;
      update();
      box.scrollIntoView({ block: 'start' });
      return;
    }

    const group = target.closest<HTMLDetailsElement>('.cold-chain-guide .cc-bib-group');
    if (group && group !== target) {
      group.open = true;
      target.scrollIntoView({ block: 'start' });
    }
  }

  toolbar.addEventListener('change', () => update());
  window.addEventListener('hashchange', reveal);
  window.addEventListener('pageshow', () => update(false));
  // Clicking the same citation twice does not trigger hashchange.
  document.addEventListener('click', event => {
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (link && !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && link.hash === location.hash) {
      reveal();
    }
  });

  update(false);
  box.dataset.interactive = 'true';
  toolbar.hidden = false;
  reveal();
}
