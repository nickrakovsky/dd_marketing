import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block' });

test.beforeEach(async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  await page.route('**/*', async route => {
    const request = route.request();
    if (new URL(request.url()).origin === origin && ['GET', 'HEAD'].includes(request.method())) {
      return route.continue();
    }
    return route.abort();
  });
});

const categoryName = 'Select Road Freight, Trailers or Containers category';
const subtypeName = 'Select Warehouse & Distribution Center Yards sub-category';
const deferredModule = /\/Yard(?:TypeMatches|SystemDetailPanel)[.]/;

async function openSelector(page: Page) {
  const response = await page.goto('/posts/best-yard-management-options');
  expect(response?.status(), `Yard article response: ${response?.url() ?? page.url()}`).toBe(200);
  const selector = page.locator('astro-island[component-url*="YardTypeSelector"]');
  await selector.scrollIntoViewIfNeeded();
  await expect(selector).not.toHaveAttribute('ssr', '');
  return selector;
}

for (const width of [390, 1280]) {
  test(`category buttons reserve their grid columns before images load at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    let releaseImages!: () => void;
    const imageGate = new Promise<void>(resolve => { releaseImages = resolve; });
    const imageRequests = new Set<string>();
    await page.route('**/images/temp/yard-quadrant-*', async route => {
      imageRequests.add(route.request().url());
      await imageGate;
      await route.continue();
    });

    try {
      await page.goto('/posts/best-yard-management-options', { waitUntil: 'domcontentloaded' });
      const buttons = page.getByRole('button', { name: /^Select .+ category$/ });
      const images = buttons.locator('img');
      await expect(buttons).toHaveCount(4);
      await buttons.last().scrollIntoViewIfNeeded();
      await expect.poll(() => imageRequests.size).toBeGreaterThanOrEqual(4);
      await expect(page.locator('link[data-dd-async-css]')).toHaveCount(0);
      await page.evaluate(() => document.fonts.ready);
      expect(await images.evaluateAll(nodes => nodes.map(node => (node as HTMLImageElement).naturalWidth))).toEqual([0, 0, 0, 0]);

      const geometry = () => buttons.evaluateAll(nodes => {
        const gridTop = nodes[0].parentElement!.offsetTop;
        return nodes.map(node => {
          const button = node as HTMLButtonElement;
          const cell = button.parentElement!;
          return {
            width: button.offsetWidth,
            height: button.offsetHeight,
            columnWidth: cell.clientWidth,
            rowTop: cell.offsetTop - gridTop,
          };
        });
      });
      const before = await geometry();
      releaseImages();
      await images.evaluateAll(nodes => Promise.all(nodes.map(node => (node as HTMLImageElement).decode())));

      expect(before.map(button => button.width)).toEqual(before.map(button => button.columnWidth));
      expect(await geometry()).toEqual(before);
    } finally {
      releaseImages();
    }
  });
}

for (const { width, largeText } of [{ width: 360, largeText: false }, { width: 600, largeText: true }]) {
  test(`deferred article reserves space and supports heading links at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(scaled => localStorage.setItem('text-scaled', String(scaled)), largeText);
    const url = '/posts/best-yard-management-options';
    await page.goto(url);
    const article = page.locator('article#content');
    await expect(article).toHaveCSS('content-visibility', 'auto');
    await expect(article).not.toBeInViewport();
    await expect(article).toHaveAttribute('data-yard-skipped', '');
    const reservedHeight = await article.evaluate(element => element.getBoundingClientRect().height);

    const heading = article.locator('h3[id]').last();
    const anchor = await heading.getAttribute('id');
    await page.goto(`${url}#${anchor}`);
    await expect(heading).toBeInViewport();
    await expect(article).not.toHaveAttribute('data-yard-skipped', '');
    await page.evaluate(() => document.fonts.ready);
    const renderedHeight = await article.evaluate(element => element.getBoundingClientRect().height);
    expect(Math.abs(reservedHeight - renderedHeight)).toBeLessThan(renderedHeight * 0.05);
  });
}

test('article screenshots apply outline styles without animating them', async ({ page }) => {
  await page.goto('/posts/best-yard-management-options', { waitUntil: 'domcontentloaded' });
  const screenshot = page.locator('article#content p > img').first();
  const outlineTransitions = await screenshot.evaluate(image => {
    // Apply the same kind of style change as the deferred typography stylesheet.
    const offset = parseFloat(getComputedStyle(image).outlineOffset);
    image.style.outlineOffset = `${offset + 2}px`;
    return image.getAnimations().filter(animation =>
      animation instanceof CSSTransition && animation.transitionProperty === 'outline-offset'
    ).length;
  });
  expect(outlineTransitions).toBe(0);
});

for (const moduleName of ['YardTypeMatches', 'YardSystemDetailPanel']) {
  test(`category opens while ${moduleName} is still downloading`, async ({ page }) => {
    let release!: () => void;
    const downloadGate = new Promise<void>(resolve => { release = resolve; });
    const requests: string[] = [];
    page.on('request', request => {
      if (deferredModule.test(new URL(request.url()).pathname)) requests.push(request.url());
    });
    await page.route(`**/*${moduleName}*`, async route => {
      await downloadGate;
      await route.continue();
    });

    try {
      const selector = await openSelector(page);
      expect(requests).toEqual([]);
      await selector.getByRole('button', { name: categoryName, exact: true }).tap();
      const subtype = selector.getByRole('button', { name: subtypeName, exact: true });
      await expect(subtype).toBeVisible();
      await expect(subtype).toBeEnabled();
      await expect(selector.getByText('Loading recommendations…', { exact: true })).toHaveCount(0);
      expect(requests.some(url => url.includes(moduleName))).toBe(true);

      await subtype.tap();
      await expect(selector.getByText('Loading recommendations…', { exact: true })).toBeVisible();
      await expect(subtype).toBeDisabled();
      release();
      await expect(selector.getByRole('heading', { name: 'DataDocks', exact: true })).toBeVisible();
      await expect(selector.getByRole('button', { name: 'Book a Demo', exact: true })).toBeVisible();
      await expect(selector.getByRole('alert')).toHaveCount(0);
    } finally {
      release();
    }
  });
}

test('going back cancels a pending selection without losing the loaded modules', async ({ page }) => {
  let release!: () => void;
  const downloadGate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/*YardTypeMatches*', async route => {
    await downloadGate;
    await route.continue();
  });
  try {
    const selector = await openSelector(page);
    const category = selector.getByRole('button', { name: categoryName, exact: true });
    const subtype = selector.getByRole('button', { name: subtypeName, exact: true });
    await category.tap();
    await expect(subtype).toBeEnabled();
    await subtype.tap();
    await expect(selector.getByText('Loading recommendations…', { exact: true })).toBeVisible();
    await selector.getByRole('button', { name: 'Go back', exact: true }).tap();
    await expect(category).toBeVisible();
    await expect(category).toBeEnabled();
    release();
    await category.tap();
    await expect(subtype).toBeEnabled();
    await subtype.tap();
    await expect(selector.getByRole('heading', { name: 'DataDocks', exact: true })).toBeVisible();
    await expect(selector.getByRole('alert')).toHaveCount(0);
  } finally {
    release();
  }
});

test('failed downloads preserve category navigation and report errors at the results step', async ({ page }) => {
  await page.route('**/*YardTypeMatches*', route => route.abort('failed'));
  const selector = await openSelector(page);
  const category = selector.getByRole('button', { name: categoryName, exact: true });
  await category.tap();
  const subtype = selector.getByRole('button', { name: subtypeName, exact: true });
  await expect(subtype).toBeEnabled();
  await expect(selector.getByRole('alert')).toHaveCount(0);
  await subtype.tap();
  await expect(selector.getByRole('alert')).toContainText('Recommendations could not load');
  await expect(subtype).toBeEnabled();
  await selector.getByRole('button', { name: 'Go back', exact: true }).tap();
  await expect(category).toBeVisible();
  await expect(selector.getByRole('alert')).toHaveCount(0);
});
