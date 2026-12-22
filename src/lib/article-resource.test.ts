import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { articleResources } from '../components/blog/article-resources';
import { articlePlacements } from './article-resource-placements';
import { initArticleResources } from './resource-download';
import { buildBentoEvent } from './bento-track-payload';
import { RESOURCE_NAMES } from './bento-profile-fields';

const email = 'reader@example.com';
const receivedAt = new Date('2026-12-17T10:00:00Z');

describe('article resource signups', () => {
  it.each(Object.entries(articlePlacements))('validates the source, action and consent for %s', (_id, { event, slug, ctaId }) => {
    const source = '/posts/' + slug;
    const input = { email, event, source, ctaId, metadata: { newsletterConsent: true } };
    expect(buildBentoEvent(input, receivedAt)).toMatchObject({
      type: '$subscribe',
      fields: {
        dd_resource_request_name: RESOURCE_NAMES[event],
        dd_resource_request_cta: ctaId,
        dd_newsletter_opt_in_requested_at: receivedAt.toISOString(),
        dd_newsletter_opt_in_requested_from: source,
      },
      details: {
        action_kind: 'resource_request', cta_id: ctaId, source,
        metadata: { newsletterConsent: true, newsletter: 'DataDocks', resource: RESOURCE_NAMES[event] },
      },
    });
    for (const override of [
      { source: '/posts/another-article' }, { ctaId: 'unrelated' }, { ctaId: undefined },
      { metadata: { newsletterConsent: 'true' } }, { metadata: { newsletterConsent: false } },
    ]) {
      expect(() => buildBentoEvent({ ...input, ...override })).toThrow(/matching resource form/);
    }
    if (event !== '$subscribescorecards' && event !== '$subscribeLCCP') {
      expect(() => buildBentoEvent({ ...input, metadata: {} })).toThrow(/matching resource form/);
    }
  });

  it.each([
    ['$subscribeWarehouseAudit', 'warehouse-audit-checklist', undefined],
    ['$subscribeWarehouseAudit', 'warehouse-audit-overview/', undefined],
    ['$subscribescorecards', 'carrier-scorecards', 'resource-middle'],
    ['$subscribeLCCP', 'logistics-coordinator-career-path', 'resource-inline'],
  ])('does not infer newsletter consent from legacy %s requests', (event, slug, ctaId) => {
    const output = buildBentoEvent({ event, email, source: '/posts/' + slug, ctaId,
      metadata: { newsletter_opt_in_requested: true }, fields: { dd_newsletter_opt_in_requested_at: 'forged' } });
    expect(output.type).toBe(event);
    expect(output.fields).not.toHaveProperty('dd_newsletter_opt_in_requested_at');
    expect(output.details).not.toHaveProperty('metadata.newsletterConsent');
  });

  it('keeps the worksheets, workbooks, log and thumbnail files available', () => {
    for (const offer of Object.values(articleResources)) {
      for (const { name } of offer.files) {
        const bytes = readFileSync('public/files/' + name);
        if (name.endsWith('.csv')) expect(bytes.toString()).toContain('Gate arrival');
        else expect(bytes.subarray(0, 2).toString()).toBe(name.endsWith('.pdf') ? '%P' : 'PK');
      }
      if (offer.size === 'small') continue;
      const previews = offer.size === 'big' ? offer.files.map(file => file.preview) : offer.covers;
      expect(previews.length).toBeGreaterThan(0);
      for (const { src } of previews) expect(readFileSync('public' + src).length).toBeGreaterThan(0);
    }
  });
});

describe('multiple article resource placements', () => {
  beforeEach(() => {
    history.replaceState(null, '', '/posts/carrier-scorecards');
    sessionStorage.clear();
  });
  afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  });

  function render() {
    document.body.innerHTML = ['scorecard-1', 'scorecard-2', 'scorecard-3'].map(id =>
      `<aside data-article-resource id="${id}">
        <h3>Editable carrier scorecard</h3>
        <form data-newsletter-signup>
          <input type="email" name="email" required disabled />
          <button type="submit" disabled>Subscribe</button><p role="status"></p>
        </form>
        <div data-downloads hidden><a href="/files/Carrier_Scorecard_DataDocks.xlsx" download>Download</a></div>
      </aside>`
    ).join('');
    initArticleResources();
    initArticleResources();
    return Array.from(document.querySelectorAll('form'));
  }

  it('shares one acknowledged request, focus and anonymous session access', async () => {
    const send = vi.fn().mockResolvedValue(new Response('{"ok":true}'));
    vi.stubGlobal('fetch', send);
    const forms = render();
    forms.forEach(form => { form.querySelector('input')!.value = email; });
    forms[1].querySelector('button')!.click();
    forms[0].querySelector('button')!.click();
    await vi.waitFor(() => expect(forms.every(form => form.hidden)).toBe(true));
    expect(send).toHaveBeenCalledOnce();
    expect(buildBentoEvent(JSON.parse(send.mock.calls[0][1].body))).toMatchObject({
      type: '$subscribe', details: { cta_id: 'resource-middle' },
    });
    expect(document.activeElement).toBe(document.querySelector('#scorecard-2 a'));
    expect(JSON.stringify(sessionStorage)).not.toContain(email);
    expect(render().every(form => form.hidden)).toBe(true);
    expect(document.querySelectorAll('[data-downloads]:not([hidden])')).toHaveLength(3);
  });

  it('keeps all download links hidden and permits retry when the proxy cannot confirm signup', async () => {
    const send = vi.fn().mockResolvedValue(new Response('{"ok":false}'));
    vi.stubGlobal('fetch', send);
    const forms = render();
    forms[2].querySelector('input')!.value = email;
    forms[2].querySelector('button')!.click();
    await vi.waitFor(() => expect(forms[2].querySelector('[role=status]')!.textContent).toContain('Please try again'));
    expect(document.querySelectorAll('[data-downloads][hidden]')).toHaveLength(3);
    expect(forms.every(form => !form.querySelector('button')!.disabled)).toBe(true);
    expect(sessionStorage.length).toBe(0);
  });
});
