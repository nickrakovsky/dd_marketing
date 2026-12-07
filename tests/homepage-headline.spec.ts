import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 412, height: 823 }, serviceWorkers: 'block' });

test('mobile homepage headline keeps its line breaks while the shared font loads', async ({ page }) => {
  const sharedFont = '**/BrutaGlbCompressed-ExtraBold*.woff2';
  const fontRequested = page.waitForRequest(sharedFont);
  let releaseFont!: () => void;
  const holdFont = new Promise<void>(resolve => { releaseFont = resolve; });
  await page.route(sharedFont, async route => {
    await holdFont;
    await route.continue();
  });

  const headline = page.locator('#hero-title');
  const measure = () => headline.evaluate(element => ({
    height: element.getBoundingClientRect().height,
    lastLineWidth: element.querySelector('span')!.getBoundingClientRect().width,
  }));
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await fontRequested;
    await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length > 0);
    const firstPaint = await measure();
    releaseFont();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    expect(await measure()).toEqual(firstPaint);
  } finally {
    releaseFont();
  }
});
