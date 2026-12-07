import { test, expect } from '@playwright/test';

const yardGuide = '/posts/best-yard-management-options';
const guideRedirects = [
  ['/posts/comparison', '/comparison'],
  ['/posts/datadocks-vs-opendock', '/datadocks-vs-opendock'],
  ['/yard-management', yardGuide],
  ['/posts/what-is-a-yard-management-system-yms', yardGuide],
  ['/posts/yard-management-vs-dock-scheduling-vs-yms', yardGuide],
  ['/posts/time-slot-', '/posts/time-slot-management'],
  ['/posts/yard-management-recommendations', yardGuide],
  ['/posts/how-shippers-and-receivers-are-eliminating-detention-and-demurrage-fees', '/posts/truck-detention-accessorial-fees'],
] as const;

const trackingQuery = '?utm_source=redirect-regression&utm_campaign=comparison%20test';

test.describe('Legacy guide redirects', () => {
  for (const [source, destination] of guideRedirects) {
    for (const method of ['GET', 'HEAD']) {
      for (const suffix of ['', '/', trackingQuery, `/${trackingQuery}`]) {
        test(`${method} ${source}${suffix} returns a permanent redirect`, async ({ request }) => {
          // Following redirects here would hide the original duplicate-page bug.
          const response = await request.fetch(`${source}${suffix}`, {
            method,
            maxRedirects: 0,
          });

          expect(response.status()).toBe(301);
          const location = response.headers().location;
          expect(location, 'The response must redirect the client, not serve the destination HTML').toBeTruthy();

          const redirectURL = new URL(location, response.url());
          expect(redirectURL.origin).toBe(new URL(response.url()).origin);
          expect(redirectURL.pathname).toBe(destination);
          expect(redirectURL.search).toBe(suffix.includes('?') ? trackingQuery : '');
        });
      }
    }
  }

  for (const destination of new Set(guideRedirects.map(([, path]) => path))) {
    test(`${destination} remains directly available`, async ({ request }) => {
      const response = await request.get(destination, { maxRedirects: 0 });
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('text/html');
    });
  }

  test('only the canonical yard guide appears across the static and article sitemaps', async ({ request }) => {
    const retired = guideRedirects.filter(([, target]) => target === yardGuide).map(([source]) => source);
    for (const sitemap of ['/sitemap-0.xml', '/sitemap-posts.xml']) {
      const response = await request.get(sitemap);
      expect(response.status()).toBe(200);
      const xml = await response.text();
      const paths = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), match => new URL(match[1]).pathname);
      expect(paths.filter(path => path === yardGuide)).toHaveLength(sitemap === '/sitemap-posts.xml' ? 1 : 0);
      for (const path of retired) expect(paths).not.toContain(path);
    }
  });

  test('published articles still render and unknown article URLs remain missing', async ({ request }) => {
    const article = await request.get('/posts/what-is-dock-scheduling', { maxRedirects: 0 });
    expect(article.status()).toBe(200);
    expect(article.headers()['content-type']).toContain('text/html');

    const missing = await request.get('/posts/comparison-redirect-regression-missing', { maxRedirects: 0 });
    expect(missing.status()).toBe(404);
  });
});
