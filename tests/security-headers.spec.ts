import { test, expect } from '@playwright/test';

const ARTICLE = '/posts/dwell-time-in-trucking';
const REPRESENTATIVE_ROUTES = ['/', '/integrations', '/posts', ARTICLE];
type CspProbeWindow = Window & {
  evalProbeBlocked?: boolean;
  unreviewedInlineRan?: boolean;
  evalProbeRan?: boolean;
  ddGetAttribution?: unknown;
};

test.describe('Enforced inline event policy', () => {
  test('production renders precompiled images and leaves the image endpoint disabled', async ({ request }) => {
    const image = '/brand-assets/logo-orange.svg';
    expect((await request.get(image)).status()).toBe(200);
    const response = await request.get(`/_image?href=${encodeURIComponent(image)}`, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
    expect(response.headers()['cache-control']).toBe('no-store');

    for (const pathname of ['/', ARTICLE]) {
      const page = await request.get(pathname);
      expect(page.status(), pathname).toBe(200);
      const html = await page.text();
      expect(html, pathname).not.toMatch(/(?:src|srcset)="[^"]*\/_image\?/);
      expect(html, pathname).toMatch(/src="\/_astro\/[^"]+\.webp"/);
    }
  });

  test('static and Worker HTML share the enforced policy and security headers', async ({ request }) => {
    for (const pathname of REPRESENTATIVE_ROUTES) {
      const response = await request.get(pathname);
      expect(response.status(), pathname).toBe(200);
      const headers = response.headers();
      const policy = headers['content-security-policy'];
      for (const value of policy.split(',')) {
        const directives = value.split(';').map(directive => directive.trim().split(/\s+/)[0]).filter(Boolean);
        expect(new Set(directives).size, `${pathname}: duplicate CSP directive`).toBe(directives.length);
      }
      expect(policy, pathname).toContain("script-src-attr 'none'");
      expect(policy, pathname).toMatch(/(?:^|[;,]\s*)script-src 'self' 'sha256-/);
      const scriptSources = policy.match(/(?:^|[;,]\s*)script-src\s+([^;,]+)/)?.[1].split(/\s+/) ?? [];
      expect(scriptSources.filter(source => !source.startsWith("'")), pathname).toEqual([
        'https://www.youtube.com/iframe_api', 'https://www.youtube.com/s/player/',
      ]);
      expect(policy, pathname).toContain("frame-ancestors 'self'");
      expect(policy, pathname).not.toMatch(/unsafe-inline|unsafe-eval|strict-dynamic/);
      expect(headers['x-content-type-options'], pathname).toBe('nosniff');
      // Includes build-generated CSS tags, not just the Astro source templates.
      expect(await response.text(), pathname).not.toMatch(/\s(?:onload|onclick)\s*=\s*["']/i);
    }
  });

  test('unapproved inline scripts and document eval are blocked while a reviewed script and CSS loader execute', async ({ page }) => {
    await page.route('**/__csp-test/eval-probe.js', route => route.fulfill({
      contentType: 'application/javascript',
      body: "try { new Function('window.evalProbeRan = true')(); } catch { window.evalProbeBlocked = true; }",
    }));
    await page.goto('/integrations');
    await page.evaluate(() => {
      const inline = document.createElement('script');
      inline.textContent = 'window.unreviewedInlineRan = true';
      document.head.appendChild(inline);
      const external = document.createElement('script');
      external.src = '/__csp-test/eval-probe.js';
      document.head.appendChild(external);
    });
    await expect.poll(() => page.evaluate(() => (window as CspProbeWindow).evalProbeBlocked)).toBe(true);
    expect(await page.evaluate(() => (window as CspProbeWindow).unreviewedInlineRan)).toBeUndefined();
    expect(await page.evaluate(() => (window as CspProbeWindow).evalProbeRan)).toBeUndefined();
    expect(await page.evaluate(() => typeof (window as CspProbeWindow).ddGetAttribution)).toBe('function');
    await expect(page.locator('link[data-dd-async-css][href^="/_astro/"]')).toHaveCount(0);
  });

  test('injected click attributes are blocked while event listeners still execute', async ({ page }) => {
    await page.goto('/integrations');
    await page.evaluate(() => {
      document.addEventListener('securitypolicyviolation', (event) => {
        if (event.disposition === 'enforce' && event.effectiveDirective === 'script-src-attr') {
          document.documentElement.dataset.cspAttrBlocked = 'true';
        }
      });
      const button = document.createElement('button');
      button.id = 'csp-attribute-probe';
      button.textContent = 'CSP attribute probe';
      button.setAttribute('onclick', "this.dataset.attributeRan = 'true'");
      button.addEventListener('click', () => { button.dataset.listenerRan = 'true'; });
      document.body.appendChild(button);
    });
    const button = page.locator('#csp-attribute-probe');
    await button.click();
    await expect(button).toHaveAttribute('data-listener-ran', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-csp-attr-blocked', 'true');
    await expect(button).not.toHaveAttribute('data-attribute-ran', 'true');
  });

  for (const pathname of ['/', '/integrations']) {
    test(`delayed full CSS applies without blocking critical CSS on ${pathname}`, async ({ page }) => {
      let release!: () => void;
      const held = new Promise<void>(resolve => { release = resolve; });
      await page.route('**/_astro/*.css', async route => {
        await held;
        const response = await route.fetch();
        await route.fulfill({
          response,
          body: `${await response.text()}\n#csp-css-probe { color: rgb(1, 2, 3); }`,
        });
      });
      try {
        await page.goto(pathname, { waitUntil: 'domcontentloaded' });
        const sheet = page.locator('link[data-dd-async-css][href^="/_astro/"]').first();
        await expect(sheet).toHaveCount(1);
        // Static pages retain preload priority; Worker pages retain print-media loading.
        expect(await sheet.getAttribute('rel')).toMatch(/^(?:preload|stylesheet)$/);
        await expect(page.locator('head style').first()).toHaveCount(1);
        await expect(page.locator('h1').first()).toBeVisible();
        await page.evaluate(() => {
          const probe = document.createElement('span');
          probe.id = 'csp-css-probe';
          probe.textContent = 'CSS probe';
          document.body.appendChild(probe);
        });
        release();
        await expect(page.locator('#csp-css-probe')).toHaveCSS('color', 'rgb(1, 2, 3)');
        await expect(page.locator('link[data-dd-async-css][href^="/_astro/"]')).toHaveCount(0);
      } finally {
        release();
      }
    });
  }

  test('already loaded print and preload CSS recover when the listener arrives late', async ({ page, request }) => {
    const html = await (await request.get('/integrations')).text();
    const loader = Array.from(html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))
      .map(match => match[1]).find(script => script.includes('data-dd-async-css'));
    expect(loader).toBeTruthy();
    await page.route('**/__csp-test/print.css', route => route.fulfill({
      contentType: 'text/css', body: '#print-probe { color: rgb(1, 2, 3); }',
    }));
    await page.route('**/__csp-test/preload.css', route => route.fulfill({
      contentType: 'text/css', body: '#preload-probe { color: rgb(4, 5, 6); }',
    }));
    await page.route('**/__csp-test/loader.js', async route => {
      // Miss both resource load events deliberately, as can happen with cached CSS.
      await page.waitForFunction(() => {
        const print = document.querySelector<HTMLLinkElement>('#print-sheet');
        const preload = document.querySelector<HTMLLinkElement>('#preload-sheet');
        return !!print?.sheet && !!preload && performance.getEntriesByName(preload.href, 'resource').length > 0;
      });
      await route.fulfill({ contentType: 'application/javascript', body: loader! });
    });
    await page.route('**/__csp-test/late-loader', route => route.fulfill({
      contentType: 'text/html',
      headers: { 'Content-Security-Policy': "script-src-attr 'none'" },
      body: `<!doctype html><html><head>
        <link id="print-sheet" rel="stylesheet" media="print" data-dd-async-css href="/__csp-test/print.css">
        <link id="preload-sheet" rel="preload" as="style" data-dd-async-css="preload" href="/__csp-test/preload.css">
        <script src="/__csp-test/loader.js"></script></head><body>
        <span id="print-probe">Print CSS</span><span id="preload-probe">Preload CSS</span></body></html>`,
    }));
    await page.goto('/__csp-test/late-loader');
    await expect(page.locator('#print-probe')).toHaveCSS('color', 'rgb(1, 2, 3)');
    await expect(page.locator('#preload-probe')).toHaveCSS('color', 'rgb(4, 5, 6)');
  });

  test.describe('Touch citation links', () => {
    test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    test('full citation closes the mobile sheet and keeps anchor navigation', async ({ page }) => {
      await page.goto(ARTICLE);
      const reference = page.locator('#content [data-smartlink-type="academic"][data-smartlink-bibref^="#ref-"]').first();
      await expect(reference).toHaveCount(1);
      await expect(reference).toHaveAttribute('data-smartlink-events-bound', 'true');
      await reference.click();
      const citation = page.locator('#sl-mobile-actions').getByRole('link', { name: 'Full citation' });
      await expect(citation).toBeVisible();
      const target = await citation.getAttribute('href');
      await citation.click();
      await expect(page.locator('#smartlink-scrim')).toBeHidden();
      expect(new URL(page.url()).hash).toBe(target);
    });
  });
});
