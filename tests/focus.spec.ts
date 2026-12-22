import { expect, test, type Locator } from '@playwright/test';

test.use({ reducedMotion: 'reduce', serviceWorkers: 'block' });
test.beforeEach(async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  await page.route('**/*', route => {
    const request = route.request();
    return request.method() === 'GET' && new URL(request.url()).origin === origin
      ? route.continue()
      : route.abort();
  });
});

async function expectBottomEdge(target: Locator, placement: 'inside' | 'outside' = 'inside', accent?: string) {
  const color = accent ?? await target.evaluate(element => getComputedStyle(element).color);
  const edge = placement === 'inside' ? '0px -3px 0px 0px inset' : '0px 3px 0px 0px';
  await expect(target).toHaveCSS('outline-style', 'none');
  await expect(target).toHaveCSS('box-shadow', `${color} ${edge}`);
}

test('tabbing distinguishes a button, a text link with an icon and an image link', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('#hero-email').press('Tab');
  const button = page.locator('#book-demo button');
  await expect(button).toBeFocused();
  await expectBottomEdge(button, 'inside', 'rgb(0, 0, 0)');

  await page.keyboard.press('Tab');
  const link = page.getByRole('link', { name: 'Watch a customer story' });
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS('text-decoration-line', 'underline');
  await expect(link).toHaveCSS('outline-style', 'none');
  await expect(link).toHaveCSS('box-shadow', 'none');

  await page.keyboard.press('Tab');
  const image = page.locator('.product-window');
  await expect(image).toBeFocused();
  await expectBottomEdge(image, 'outside');
});

test('FAQ focus follows the current question and remains visible when opened', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const rows = page.locator('.faq-rows summary');
  await rows.nth(1).press('Shift+Tab');
  await expect(rows.first()).toBeFocused();
  await expectBottomEdge(rows.first());
  await page.keyboard.press('Enter');
  await expectBottomEdge(rows.first());
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(rows.first()).toHaveCSS('outline-style', 'solid');
  await expect(rows.first()).toHaveCSS('outline-width', '2px');
});

test('mobile keyboard focus moves from the visible radio label to its native select', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/posts/cold-chain-compliance', { waitUntil: 'domcontentloaded' });
  const choices = page.locator('.cc-look-segment label');
  await choices.first().locator('input').press('ArrowRight');
  const selected = choices.nth(1);
  await expect(selected.locator('input')).toBeFocused();
  await expectBottomEdge(selected, 'inside', 'rgb(254, 80, 0)');
  await expect(selected.locator('span')).toHaveCSS('outline-style', 'none');

  await page.keyboard.press('Tab');
  const select = page.locator('#cc-look-health');
  await expect(select).toBeFocused();
  await expectBottomEdge(select);
  await expect(selected).toHaveCSS('box-shadow', 'none');
});

test('comparison puts focus on the visible control over its transparent select', async ({ page }) => {
  await page.goto('/comparison', { waitUntil: 'domcontentloaded' });
  const select = page.getByRole('combobox', { name: 'First system' });
  const wrapper = page.locator('.dd-select-proxy').filter({ has: select });
  await wrapper.scrollIntoViewIfNeeded();
  await expect(page.locator('astro-island[ssr]').filter({ has: select })).toHaveCount(0);
  await page.getByRole('button', { name: 'Add another system' }).press('Shift+Tab');
  await expect(select).toBeFocused();
  await expectBottomEdge(wrapper);
  await expect(select).toHaveCSS('box-shadow', 'none');
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(wrapper).toHaveCSS('outline-style', 'solid');
  await expect(wrapper).toHaveCSS('outline-width', '2px');
});
