import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../pages/api/bento-track';
import { initReceivingKit } from './receiving-kit';
import { buildBentoEvent } from './bento-track-payload';

const source = '/posts/warehouse-receiving-process';

function renderKit(newsletter = true) {
  document.body.innerHTML = `<section><h3 id="receiving-kit-title" tabindex="-1">Warehouse receiving kit</h3>
    <ul>${['sop.pdf','checklist.csv','record.csv'].map(file =>
      `<li data-file-url="/downloads/warehouse-receiving-${file}"><strong data-file-title>${file}</strong></li>`
    ).join('')}</ul><form ${newsletter ? 'data-newsletter-signup' : ''}><input type="email" name="email" required disabled>
    <button type="submit" disabled>${newsletter ? 'Subscribe & get the kit' : 'Get the three files'}</button><p role="status"></p></form></section>`;
  const kit = document.querySelector('section')!;
  initReceivingKit(kit);
  return kit;
}
function submit(kit: HTMLElement) {
  kit.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

beforeEach(() => {
  sessionStorage.clear();
  history.replaceState(null, '', source + '?utm_source=receiving');
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('receiving kit', () => {
  it('unlocks all files after one acknowledged newsletter opt-in with the source and resource attribution', async () => {
    const upstream = vi.fn().mockResolvedValue(new Response(JSON.stringify({ results: 1, failed: 0 })));
    vi.stubGlobal('fetch', (url: string, init: RequestInit) => {
      if (url === '/api/bento-track') return POST({
        request: new Request('https://datadocks.com' + url, init),
        locals: { runtime: { env: { PUBLIC_BENTO_SITE_UUID: 'test-site', BENTO_PUBLISHABLE_KEY: 'test-public', BENTO_SECRET_KEY: 'test-secret' } } },
      } as unknown as Parameters<typeof POST>[0]);
      if (new URL(url).hostname !== 'app.bentonow.com') throw Error('Unexpected mocked route');
      return upstream(url, init);
    });
    let kit = renderKit();
    initReceivingKit(kit);
    expect(kit.querySelectorAll('a[download]')).toHaveLength(0);
    kit.querySelector('input')!.value = 'operator@example.com';
    submit(kit); submit(kit);
    await vi.waitFor(() => expect(kit.querySelector('form')!.hidden).toBe(true));
    expect(upstream).toHaveBeenCalledTimes(1);
    const [event] = JSON.parse(String(upstream.mock.calls[0][1].body)).events;
    expect(event).toMatchObject({
      email: 'operator@example.com', type: '$subscribe',
      fields: { dd_resource_request_name: 'warehouse_receiving_kit', dd_resource_request_page: source },
      details: { action_kind: 'resource_request', cta_id: 'warehouse-receiving-kit', current_touch: { utm_source: 'receiving' },
        metadata: { newsletterConsent: true, newsletter: 'DataDocks', resource: 'warehouse_receiving_kit' } },
    });
    expect(event).not.toHaveProperty('unsubscribed_at');
    expect(event).not.toHaveProperty('tags');
    expect(document.activeElement).toBe(kit.querySelector('h3'));
    expect(kit.querySelectorAll('a[download]')).toHaveLength(3);
    expect(JSON.stringify(sessionStorage)).not.toContain('operator');
    kit = renderKit();
    expect(kit.querySelector('form')!.hidden).toBe(true);
    expect(kit.querySelectorAll('a[download]')).toHaveLength(3);
    expect(upstream).toHaveBeenCalledTimes(1);
  });

  it('keeps older kit requests resource-only when the signup disclosure is absent', async () => {
    const send = vi.fn().mockResolvedValue(new Response('{"ok":true}'));
    vi.stubGlobal('fetch', send);
    const kit = renderKit(false);
    kit.querySelector('input')!.value = 'operator@example.com';
    submit(kit);
    await vi.waitFor(() => expect(kit.querySelector('form')!.hidden).toBe(true));
    const payload = JSON.parse(String(send.mock.calls[0][1].body));
    expect(buildBentoEvent(payload).type).toBe('Warehouse Receiving Kit Requested');
    expect(payload.metadata).toBeUndefined();
    expect(buildBentoEvent({ ...payload, event: 'Demo Subscriber', metadata: { newsletterConsent: true } }).type).toBe('Demo Subscriber');
  });

  it('rejects invalid input and keeps the address for an explicit retry on unconfirmed delivery', async () => {
    const send = vi.fn().mockResolvedValueOnce(new Response('{"ok":false}')).mockResolvedValueOnce(new Response('{"ok":true}'));
    vi.stubGlobal('fetch', send);
    const kit = renderKit(), input = kit.querySelector('input')!;
    input.value = 'invalid'; submit(kit); expect(send).not.toHaveBeenCalled();
    input.value = 'operator@example.com'; submit(kit);
    await vi.waitFor(() => expect(kit.querySelector('[role="status"]')!.textContent).toContain('Please try again'));
    expect(kit.querySelectorAll('a[download]')).toHaveLength(0);
    expect(kit.querySelector('button')!.disabled).toBe(false);
    expect(input.value).toBe('operator@example.com');
    expect(sessionStorage.length).toBe(0);
    submit(kit);
    await vi.waitFor(() => expect(kit.querySelectorAll('a[download]')).toHaveLength(3));
    expect(send).toHaveBeenCalledTimes(2);
  });
});
