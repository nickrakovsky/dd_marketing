import { articlePlacements } from './article-resource-placements';
import type { ArticlePlacement } from './article-resource-placements';
import { captureLead } from './home-demo-capture';
import { captureContext } from './lead-context';

import type { BentoWebsiteEvent } from './bento-profile-fields';

const resources = {
  'Warehouse Receiving Kit Requested': {
    accessKey: 'dd_warehouse_receiving_kit_access',
    ctaId: 'warehouse-receiving-kit',
    ready: 'Your receiving templates are ready',
  },
  'Warehouse Setup Checklist Requested': {
    accessKey: 'dd_warehouse_setup_checklist_access',
    ctaId: 'warehouse-setup-download',
    ready: 'Your setup checklist is ready',
  },
} satisfies Partial<Record<BentoWebsiteEvent, { accessKey: string; ctaId: string; ready: string }>>;

const initialized = new WeakSet<HTMLElement>();

export function initResourceDownload(section: HTMLElement, request: keyof typeof resources) {
  const { ctaId, ...options } = resources[request];
  initDownloadGroup([{ section, ctaId }], request, options);
}

interface Placement {
  section: HTMLElement;
  ctaId: string;
}

export function initArticleResources() {
  const groups = new Map<BentoWebsiteEvent, Placement[]>();
  for (const section of document.querySelectorAll<HTMLElement>('[data-article-resource]')) {
    if (!Object.hasOwn(articlePlacements, section.id)) continue;
    const { event, ctaId } = articlePlacements[section.id as ArticlePlacement];
    const group = groups.get(event) ?? [];
    group.push({ section, ctaId });
    groups.set(event, group);
  }
  for (const [request, group] of groups) {
    initDownloadGroup(group, request, { accessKey: 'dd_article_access_' + request });
  }
}

function initDownloadGroup(group: Placement[], request: BentoWebsiteEvent, { accessKey, ready }: { accessKey: string; ready?: string }) {
  const offers = group.flatMap(({ section, ctaId }) => {
    if (initialized.has(section)) return [];
    const form = section.querySelector('form');
    const email = section.querySelector<HTMLInputElement>('input[name="email"]');
    const button = section.querySelector<HTMLButtonElement>('button[type="submit"]');
    const status = section.querySelector<HTMLElement>('[role="status"]');
    const heading = section.querySelector<HTMLElement>('h3');
    if (!form || !email || !button || !status || !heading) return [];
    initialized.add(section);
    return [{ section, ctaId, form, email, button, status, heading }];
  });
  if (!offers.length) return;

  function showDownloads() {
    for (const { section, form, heading } of offers) {
      form.hidden = true;
      form.reset();
      if (ready) heading.textContent = ready;
      const downloadList = section.querySelector<HTMLElement>('[data-downloads]');
      if (downloadList) downloadList.hidden = false;
      for (const row of section.querySelectorAll<HTMLElement>('[data-file-url]')) {
        const title = row.querySelector<HTMLElement>('[data-file-title]');
        if (!title) continue;
        const link = document.createElement('a');
        link.href = row.dataset.fileUrl!;
        link.download = '';
        link.textContent = 'Download ' + title.textContent;
        title.replaceChildren(link);
      }
    }
  }

  try {
    if (sessionStorage.getItem(accessKey) === 'granted') { showDownloads(); return; }
  } catch { /* Readers can still request files without browser storage. */ }

  function setPending(busy: boolean) {
    for (const { button, email, status } of offers) {
      button.disabled = busy;
      email.readOnly = busy;
      if (busy) status.textContent = '';
    }
  }

  for (const { section, ctaId, form, email, button, status, heading } of offers) {
    email.disabled = false;
    button.disabled = false;
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (button.disabled || form.hidden || !form.reportValidity()) return;
      setPending(true);
      form.setAttribute('aria-busy', 'true');
      status.textContent = 'Saving your request…';
      try {
        const context = captureContext(ctaId, 'inline');
        // Older versions offered the kit without asking readers to subscribe.
        if (form.hasAttribute('data-newsletter-signup')) context.metadata = { newsletterConsent: true };
        await captureLead(email.value, context, request);
        try { sessionStorage.setItem(accessKey, 'granted'); } catch { /* Keep access on this page. */ }
        showDownloads();
        (section.querySelector<HTMLElement>('[data-downloads] a') ?? heading).focus();
      } catch {
        status.textContent = 'We couldn’t confirm your request. Please try again.';
        email.focus();
      } finally {
        setPending(false);
        form.removeAttribute('aria-busy');
      }
    });
  }
}
