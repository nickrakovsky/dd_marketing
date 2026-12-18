import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initResourceDownload } from './resource-download';
import { buildBentoEvent } from './bento-track-payload';

const event = 'Warehouse Setup Checklist Requested';
const source = '/posts/warehouse-setup-checklist';

function renderDownload() {
  document.body.innerHTML = `<section>
    <h3 tabindex="-1">Warehouse setup checklist</h3>
    <div data-file-url="/downloads/warehouse-setup-checklist.csv"><strong data-file-title>Editable worksheet (CSV)</strong></div>
    <form data-newsletter-signup><input type="email" name="email" required disabled>
      <button type="submit" disabled>Subscribe &amp; get the CSV</button><p role="status"></p>
    </form>
  </section>`;
  const section = document.querySelector('section')!;
  initResourceDownload(section, event);
  return section;
}

beforeEach(() => {
  sessionStorage.clear();
  history.replaceState(null, '', source);
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('setup checklist download', () => {
  it('unlocks only the setup worksheet and attributes the signup after an acknowledged opt-in', async () => {
    const send = vi.fn().mockResolvedValue(new Response('{"ok":true}'));
    vi.stubGlobal('fetch', send);
    sessionStorage.setItem('dd_warehouse_receiving_kit_access', 'granted');
    const section = renderDownload();
    expect(section.querySelector('a[download]')).toBeNull();
    section.querySelector('input')!.value = 'operator@example.com';
    section.querySelector('button')!.click();
    await vi.waitFor(() => expect(section.querySelector('form')!.hidden).toBe(true));
    expect(section.querySelector('a[download]')!.getAttribute('href')).toBe('/downloads/warehouse-setup-checklist.csv');
    const payload = JSON.parse(String(send.mock.calls[0][1].body));
    expect(send.mock.calls[0][0]).toBe('/api/bento-track');
    expect(buildBentoEvent(payload)).toMatchObject({
      type: '$subscribe', email: 'operator@example.com',
      fields: { dd_resource_request_name: 'warehouse_setup_checklist', dd_resource_request_page: source },
      details: { action_kind: 'resource_request', cta_id: 'warehouse-setup-download',
        metadata: { newsletterConsent: true, newsletter: 'DataDocks', resource: 'warehouse_setup_checklist' } },
    });
    expect(buildBentoEvent({ ...payload, metadata: { newsletterConsent: false } }).type).toBe(event);
    expect(renderDownload().querySelectorAll('a[download]')).toHaveLength(1);
    expect(send).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(sessionStorage)).not.toContain('operator');
  });

  it('keeps the form open without exposing the download if the request was rejected', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"ok":false}')));
    const section = renderDownload();
    section.querySelector('input')!.value = 'operator@example.com';
    section.querySelector('button')!.click();
    await vi.waitFor(() => expect(section.querySelector('[role="status"]')!.textContent).toContain('Please try again'));
    expect(section.querySelector('a[download]')).toBeNull();
    expect(section.querySelector('form')!.hidden).toBe(false);
    expect(sessionStorage.getItem('dd_warehouse_setup_checklist_access')).toBeNull();
  });
});
