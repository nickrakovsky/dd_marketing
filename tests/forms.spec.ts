import { test, expect } from '@playwright/test';
import { BENTO_FORWARDED_METHODS } from '../src/lib/bento-config.mjs';

/**
 * Form submission tests targeting the actual DOM structure in:
 *   - src/components/blog/ArticleResource.astro (article downloads)
 *   - src/components/home/CTA.astro        (homepage bottom CTA, id="cta-bento-form")
 *   - src/components/pages/HomePage.astro  (homepage hero, id="book-demo")
 */

// Form readiness is asserted below; unrelated images need not finish loading.
test.describe('Bento SDK via Partytown', () => {
  // Validates that the Partytown forward list in astro.config.mjs covers every method
  // we care about. If the SDK fails to load (e.g. blocked by CSP, Partytown misconfig,
  // or forward list drift), the `window.bento.<method>` proxy stubs won't exist and
  // this test fails — the only automated signal we have that Bento is wired up.
  test('forwarded methods are available on window.bento', async ({ page }) => {
    const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
    expect(response?.status(), `Homepage response: ${response?.url() ?? page.url()}`).toBe(200);

    // Partytown creates proxy stubs on window.bento for every forwarded method,
    // queuing calls until the worker-side SDK is ready. Wait up to 10s — the
    // script is deferred and the worker takes a moment to spin up.
    await page.waitForFunction(
      () => typeof (window as { bento?: unknown }).bento !== 'undefined',
      null,
      { timeout: 10_000 }
    );

    for (const method of BENTO_FORWARDED_METHODS) {
      const type = await page.evaluate(
        (m) => typeof (window as { bento?: Record<string, unknown> }).bento?.[m],
        method
      );
      expect(type, `window.bento.${method} should be a function (forward list drift?)`).toBe('function');
    }
  });

  test('form submit sends the demo capture request to the Bento proxy', async ({ page }) => {
    // Assert the actual form POST, not an unrelated SDK asset request.
    // Fulfill it locally so tests never create a real lead.
    await page.route('**/api/bento-track', route =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })
    );
    await page.route('https://assets.calendly.com/**', route => route.abort());
    await page.route('**/_astro/vendor/calendly*', route => route.abort());
    await page.addInitScript(() => {
      window.open = () => null;
      window.Calendly = { initPopupWidget() {} };
    });
    const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
    expect(response?.status(), `Homepage response: ${response?.url() ?? page.url()}`).toBe(200);

    const heroForm = page.locator('form#book-demo');
    await expect(heroForm).toBeVisible();
    await heroForm.locator('input[name="email"]').fill('bento-e2e@example.com');
    const [request] = await Promise.all([
      page.waitForRequest(req => new URL(req.url()).pathname === '/api/bento-track' && req.method() === 'POST'),
      heroForm.locator('button[type="submit"]').click(),
    ]);
    expect(request.postDataJSON()).toMatchObject({
      email: 'bento-e2e@example.com',
      event: 'Demo Subscriber',
      source: '/',
    });
  });
});


test('a single scorecard signup reveals all three workbook links', async ({ page }) => {
  const requests: unknown[] = [];
  await page.route('**/api/bento-track', async route => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({ json: { ok: true } });
  });

  const source = '/posts/carrier-scorecards';
  const response = await page.goto(source, { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);
  const offers = page.locator('[data-article-resource]');
  await expect(offers).toHaveCount(3);
  const first = offers.first();
  await expect(first.locator('a[download]')).toBeHidden();
  await first.getByLabel('Email address').fill('reader@example.com');
  await first.getByRole('button', { name: 'Subscribe & get the workbook' }).click();

  for (const offer of await offers.all()) {
    await expect(offer.locator('form')).toBeHidden();
    await expect(offer.locator('a[download]')).toBeVisible();
    await expect(offer.locator('a[download]')).toHaveAttribute('href', '/files/Carrier_Scorecard_DataDocks.xlsx');
  }
  expect(requests).toEqual([expect.objectContaining({
    email: 'reader@example.com', event: '$subscribescorecards', source, ctaId: 'resource-top',
    metadata: { newsletterConsent: true },
  })]);
});


test.describe('CTA Form (Homepage — bottom section)', () => {
  test('submits email to /api/bento-track and opens Calendly popup', async ({ page }) => {
    let bentoPayload: Record<string, unknown> | null = null;

    await page.route('**/api/bento-track', async (route) => {
      const req = route.request();
      if (req.method() === 'POST') {
        bentoPayload = JSON.parse(req.postData() || '{}');
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ ok: true }),
        });
      } else {
        await route.continue();
      }
    });

    // Block the real Calendly widget assets and stub initPopupWidget so we
    // can capture the call without depending on Calendly's CDN.
    await page.route('https://assets.calendly.com/**', (route) => route.abort());
    await page.route('**/_astro/vendor/calendly*', (route) => route.abort());
    await page.addInitScript(() => {
      (window as any).__calendlyCalls = [];
      (window as any).Calendly = {
        initPopupWidget: (opts: { url: string }) => {
          (window as any).__calendlyCalls.push(opts);
        },
      };
    });

    const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
    expect(response?.status(), `Homepage response: ${response?.url() ?? page.url()}`).toBe(200);

    const ctaForm = page.locator('#cta-bento-form');
    await ctaForm.scrollIntoViewIfNeeded();
    await expect(ctaForm).toBeVisible();

    await ctaForm.locator('input[name="email"]').fill('e2e-test@datadocks.com');
    await ctaForm.locator('button[type="submit"]').click();

    // Wait for the form's Calendly popup invocation to land.
    await expect.poll(async () =>
      page.evaluate(() => ((window as any).__calendlyCalls || []).length)
    ).toBeGreaterThan(0);

    const calls: Array<{ url: string }> = await page.evaluate(
      () => (window as any).__calendlyCalls || []
    );
    expect(calls[0].url).toContain('calendly.com');

    expect(bentoPayload).not.toBeNull();
    expect((bentoPayload as Record<string, unknown>).email).toBe('e2e-test@datadocks.com');
    expect((bentoPayload as Record<string, unknown>).event).toBe('Demo Subscriber');
  });
});


test.describe('Hero Form (Homepage — above the fold)', () => {
  test('submits email to /api/bento-track and opens Calendly popup', async ({ page }) => {
    let bentoPayload: Record<string, unknown> | null = null;

    await page.route('**/api/bento-track', async (route) => {
      const req = route.request();
      if (req.method() === 'POST') {
        bentoPayload = JSON.parse(req.postData() || '{}');
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ ok: true }),
        });
      } else {
        await route.continue();
      }
    });

    await page.route('https://assets.calendly.com/**', (route) => route.abort());
    await page.route('**/_astro/vendor/calendly*', (route) => route.abort());
    await page.addInitScript(() => {
      (window as any).__calendlyCalls = [];
      (window as any).Calendly = {
        initPopupWidget: (opts: { url: string }) => {
          (window as any).__calendlyCalls.push(opts);
        },
      };
    });

    const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
    expect(response?.status(), `Homepage response: ${response?.url() ?? page.url()}`).toBe(200);

    const heroForm = page.locator('form#book-demo');
    await expect(heroForm).toBeVisible();

    await heroForm.locator('input[name="email"]').fill('e2e-hero@datadocks.com');
    await heroForm.locator('button[type="submit"]').click();

    await expect.poll(async () =>
      page.evaluate(() => ((window as any).__calendlyCalls || []).length)
    ).toBeGreaterThan(0);

    const calls: Array<{ url: string }> = await page.evaluate(
      () => (window as any).__calendlyCalls || []
    );
    expect(calls[0].url).toContain('calendly.com');

    expect(bentoPayload).not.toBeNull();
    expect((bentoPayload as Record<string, unknown>).email).toBe('e2e-hero@datadocks.com');
  });
});
