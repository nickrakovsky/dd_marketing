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
  const { accessKey, ctaId, ready } = resources[request];
  if (initialized.has(section)) return;
  const form = section.querySelector('form');
  const email = section.querySelector<HTMLInputElement>('input[name="email"]');
  const button = section.querySelector<HTMLButtonElement>('button[type="submit"]');
  const status = section.querySelector<HTMLElement>('[role="status"]');
  const heading = section.querySelector<HTMLElement>('h3');
  if (!form || !email || !button || !status || !heading) return;
  initialized.add(section);

  function showDownloads() {
    form!.hidden = true;
    form!.reset();
    heading!.textContent = ready;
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

  try {
    if (sessionStorage.getItem(accessKey) === 'granted') { showDownloads(); return; }
  } catch { /* Readers can still request files without browser storage. */ }

  email.disabled = false;
  button.disabled = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || form.hidden || !form.reportValidity()) return;
    button.disabled = true;
    email.readOnly = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Saving your request…';
    try {
      const context = captureContext(ctaId, 'inline');
      // Older versions offered the kit without asking readers to subscribe.
      if (form.hasAttribute('data-newsletter-signup')) context.metadata = { newsletterConsent: true };
      await captureLead(email.value, context, request);
      try { sessionStorage.setItem(accessKey, 'granted'); } catch { /* Keep access on this page. */ }
      showDownloads();
      heading.focus();
    } catch {
      status.textContent = 'We couldn’t confirm your request. Please try again.';
      email.focus();
    } finally {
      button.disabled = false;
      email.readOnly = false;
      form.removeAttribute('aria-busy');
    }
  });
}
