import { smallPhonePages, phonePages, widePhonePages } from './gallery-phone';
import { tabletPages, desktopPages } from './gallery-mosaics';

type Page = { keys: string[]; tracks: string; areas: string };

function pagesForWidth(width: number): Page[] {
  if (width < 360) return smallPhonePages;
  if (width <= 480) return phonePages;
  if (width <= 700) return widePhonePages;
  return width <= 1100 ? tabletPages : desktopPages;
}

export function initReviewGallery(root: HTMLElement) {
  const grid = root.querySelector<HTMLElement>('[data-review-grid]')!;
  const items = Array.from(grid.querySelectorAll<HTMLElement>('[data-review-item]'));
  const cards = new Map(items.map(item => [item.dataset.evidenceKey!, item]));
  const previous = root.querySelector<HTMLButtonElement>('[data-review-previous]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-review-next]')!;
  const status = root.querySelector<HTMLElement>('[data-review-status]')!;
  const controls = root.querySelector<HTMLElement>('.review-mosaic__controls')!;
  let pages = pagesForWidth(window.innerWidth);
  let pageIndex = 0;

  function arrange(surface: HTMLElement, page: Page, elements: HTMLElement[]) {
    surface.style.gridTemplateColumns = page.tracks;
    surface.style.gridTemplateAreas = page.areas;
    elements.forEach((element, index) => { element.style.gridArea = String.fromCharCode(97 + index); });
    surface.append(...elements);
  }

  function show(index: number) {
    pageIndex = Math.min(pages.length - 1, Math.max(0, index));
    const page = pages[pageIndex];
    const visible = page.keys.map(key => cards.get(key)!);
    items.forEach(item => { item.hidden = !visible.includes(item); });
    arrange(grid, page, visible);
    const offset = pages.slice(0, pageIndex).reduce((sum, item) => sum + item.keys.length, 0);
    visible.forEach((item, index) => {
      const kind = item.dataset.evidenceKey === 'report-outages' ? 'Data summary' : 'Review excerpt';
      item.setAttribute('aria-label', `${kind}, card ${offset + index + 1} of ${items.length}`);
    });
    status.textContent = `Page ${pageIndex + 1} of ${pages.length}`;
    const focused = document.activeElement;
    previous.disabled = pageIndex === 0;
    next.disabled = pageIndex === pages.length - 1;
    if (focused === previous && previous.disabled) next.focus({ preventScroll: true });
    if (focused === next && next.disabled) previous.focus({ preventScroll: true });
  }

  // Keep the phone's reading position steady when switching between long and short reviews.
  function reserveStackHeight() {
    const measure = document.createElement('div');
    measure.className = 'composition-measure';
    measure.style.width = grid.clientWidth + 'px';
    measure.inert = true;
    measure.setAttribute('aria-hidden', 'true');
    const surfaces = pages.map(page => {
      const surface = document.createElement('div');
      surface.className = 'review-mosaic__grid';
      const clones = page.keys.map(key => {
        const card = cards.get(key)!.cloneNode(true) as HTMLElement;
        card.hidden = false;
        card.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
        return card;
      });
      arrange(surface, page, clones);
      measure.append(surface);
      return surface;
    });
    root.append(measure);
    try {
      grid.style.minHeight = Math.ceil(Math.max(...surfaces.map(surface => surface.getBoundingClientRect().height))) + 'px';
    } finally {
      measure.remove();
    }
  }

  let frame = 0;
  function refresh() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const layouts = pagesForWidth(window.innerWidth);
      if (layouts !== pages) {
        const focus = document.activeElement;
        const focusedCard = focus instanceof HTMLElement && grid.contains(focus) ? focus.closest<HTMLElement>('[data-review-item]') : null;
        const anchor = focusedCard?.dataset.evidenceKey ?? pages[pageIndex].keys[0];
        pages = layouts;
        show(pages.findIndex(page => page.keys.includes(anchor)));
        if (focusedCard && focus instanceof HTMLElement) focus.focus({ preventScroll: true });
      }
      if (window.innerWidth <= 700) reserveStackHeight();
      else grid.style.removeProperty('min-height');
    });
  }

  previous.addEventListener('click', () => show(pageIndex - 1));
  next.addEventListener('click', () => show(pageIndex + 1));
  controls.addEventListener('keydown', event => {
    if (event.target !== previous && event.target !== next) return;
    const keys: Record<string, number> = { ArrowRight: pageIndex + 1, ArrowLeft: pageIndex - 1, Home: 0, End: pages.length - 1 };
    if (Object.hasOwn(keys, event.key)) {
      event.preventDefault();
      show(keys[event.key]);
    }
  });
  controls.hidden = false;
  show(0);
  let lastWidth = -1;
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === lastWidth) return;
    lastWidth = entry.contentRect.width;
    refresh();
  }).observe(root);
  // A page-width breakpoint can change while the gallery is at its maximum width.
  window.addEventListener('resize', refresh, { passive: true });
  root.querySelectorAll('img').forEach(image => image.addEventListener('load', refresh, { once: true }));
  document.fonts.ready.then(refresh);
  document.fonts.addEventListener('loadingdone', refresh);
}
