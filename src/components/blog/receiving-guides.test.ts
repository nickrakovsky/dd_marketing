import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { groups, requirements, sources } from './cold-chain-requirements';
import { initColdChainSelector } from './cold-chain-selector';
import { initCoordinatorOffer } from './coordinator-offer';

afterEach(() => {
  document.body.replaceChildren();
  history.replaceState(null, '', '/');
});

describe('Cold chain receiving guide', () => {
  it('lists every cited source once and keeps internal references resolvable', () => {
    const ids = groups.flatMap(group => group.sections.flatMap(section => section.ids));
    expect(ids.sort()).toEqual(Object.keys(sources).sort());
    for (const result of requirements) {
      expect(result.links.length).toBeGreaterThan(0);
      for (const { href } of result.links) {
        if (href.startsWith('#ref-')) expect(ids).toContain(href.slice(5));
        else expect(Object.values(sources).map(source => source.href)).toContain(href);
      }
    }
  });

  it('matches exactly one answer to each choice and supports product and citation links', () => {
    const view = readFileSync('src/components/blog/ColdChainGuide.astro', 'utf8');
    const controls = view.slice(view.indexOf('<div class="cc-look-controls"'), view.indexOf('<div class="cc-look-results"'));
    const cards = requirements.map(({ id, product, region, title, summary }) =>
      `<details class="cc-look-result" id="${id ?? ''}" data-product="${product}" data-region="${region ?? ''}">
        <summary>${summary}</summary><h3>${title}</h3>
      </details>`);
    document.body.innerHTML = `<div class="cold-chain-guide">
        <div class="cc-look">${controls}${cards.join('')}<span id="cc-look-status"></span></div>
        <details class="cc-bib-group"><summary>Sources</summary><p id="ref-haccp"></p></details>
      </div>`;
    const box = document.querySelector<HTMLElement>('.cc-look')!;
    const select = (id: string) => box.querySelector<HTMLSelectElement>('#cc-look-' + id)!;
    const visible = () => box.querySelectorAll<HTMLDetailsElement>('.cc-look-result[open]:not([hidden])');
    const region = select('region');
    initColdChainSelector(box);
    expect(visible()[0].id).toBe('food-requirements');

    const answers = new Set<HTMLDetailsElement>();
    for (const category of box.querySelectorAll<HTMLInputElement>('[name="cc-look-category"]')) {
      category.click();
      const field = box.querySelector<HTMLSelectElement>('select[data-category="' + category.value + '"]');
      for (const product of field ? Array.from(field.options, item => item.value) : ['food']) {
        if (field) field.value = product;
        for (const option of region.options) {
          region.value = option.value;
          region.dispatchEvent(new Event('change', { bubbles: true }));
          const choices = visible();
          expect(choices).toHaveLength(1);
          const answer = choices[0];
          answers.add(answer);
          expect(answer.dataset.product).toBe(product);
          expect(region.parentElement!.hidden).toBe(!answer.dataset.region);
          if (answer.dataset.region) expect(answer.dataset.region).toBe(option.value);
          else expect(select('product-doc').textContent).toContain(field!.selectedOptions[0].dataset.document);
        }
      }
    }
    expect(answers.size).toBe(requirements.length);

    box.scrollIntoView = vi.fn();
    history.replaceState(null, '', '#vaccine-requirements');
    window.dispatchEvent(new Event('hashchange'));
    expect(visible()[0].id).toBe('vaccine-requirements');
    expect(select('health').value).toBe('vaccine');
    expect(region.value).toBe('us');
    expect(box.scrollIntoView).toHaveBeenCalledOnce();

    const source = document.getElementById('ref-haccp')!;
    source.scrollIntoView = vi.fn();
    history.replaceState(null, '', '#ref-haccp');
    window.dispatchEvent(new Event('hashchange'));
    expect(source.closest('details')?.open).toBe(true);
    expect(source.scrollIntoView).toHaveBeenCalledOnce();
  });
});

describe('Logistics coordinator offer comparison', () => {
  it('compares base pay, including fractional hours, ties, higher hourly pay and invalid entries', () => {
    const view = readFileSync('src/components/blog/CoordinatorGuide.astro', 'utf8');
    document.body.innerHTML = view.slice(view.indexOf('<div id="offer"'), view.indexOf("{section === 'international'"));
    const offer = document.getElementById('offer')!;
    expect(offer.querySelector('fieldset')).toBeDisabled();
    initCoordinatorOffer(offer);
    expect(offer.querySelector('fieldset')).toBeEnabled();
    const change = (id: string, value: string) => {
      const field = offer.querySelector<HTMLInputElement>('#' + id)!;
      field.value = value;
      field.dispatchEvent(new Event('input', { bubbles: true }));
    };
    expect(offer).toHaveTextContent('$49,920 a year at the hourly rate');
    expect(offer).toHaveTextContent('The annual offer pays $80 more per year.');
    change('hours', '37.5');
    expect(offer).toHaveTextContent('The annual offer pays $3,200 more per year.');
    change('salary-offer', '46800');
    expect(offer).toHaveTextContent('The two offers pay the same base amount.');
    change('rate', '24.01');
    expect(offer).toHaveTextContent('The hourly job pays $19.50 more per year.');
    for (const invalid of ['53', '', '0']) {
      change('weeks', invalid);
      expect(offer).toHaveTextContent('Check your figures');
      expect(offer.querySelector('#weeks')).toHaveAttribute('aria-invalid', 'true');
    }
    change('weeks', '52');
    expect(offer.querySelector('#weeks')).toHaveAttribute('aria-invalid', 'false');
    expect(offer).toHaveTextContent('The hourly job pays $19.50 more per year.');
  });
});
