import { test, expect, type Locator } from '@playwright/test';
import { textContrast } from './text-contrast';

test.use({ reducedMotion: 'reduce', serviceWorkers: 'block' });

async function readable(locator: Locator, pseudo?: '::placeholder') {
  await expect(locator).toBeVisible();
  const { ratio } = await textContrast(locator, pseudo);
  expect(ratio, String(locator) + (pseudo ?? '')).toBeGreaterThanOrEqual(4.5);
}

for (const [slug, heading] of [
  ['3pl-carrier-no-shows', '#a1-title'],
  ['inventory-and-cash', '#buying-title'],
  ['costs-arrive-with-the-load', '[data-incoming-load] .dd-figure-title'],
] as const) {
  test(slug + ' keeps the tool heading readable when the article theme changes', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/posts/' + slug);
    const title = page.locator(heading);
    await expect(page.locator('#theme-toggle')).toHaveAttribute('aria-pressed', 'true');
    await readable(title);
    await page.locator('#theme-toggle').click();
    await expect(page.locator('#theme-toggle')).toHaveAttribute('aria-pressed', 'false');
    await readable(title);
  });
}

for (const width of [390, 1360]) {
  test('freight instructions, units and results stay readable at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/micro-apps/ltl-freight-class-calculator');
    const calculator = page.locator('article astro-island').filter({ has: page.locator('#ltl-length') });
    // The server-rendered fields are visible before React can receive input.
    await expect(calculator).not.toHaveAttribute('ssr', '');
    const toggle = calculator.getByRole('button', { name: /metric/i });
    const reset = calculator.getByRole('button', { name: /clear all values/i });
    await readable(page.locator('main header p'));
    await readable(calculator.getByText(/Estimate density and NMFC/));
    await readable(calculator.getByText('Awaiting Data'));
    await readable(calculator.getByText(/Results appear once/));
    await readable(calculator.getByText(/Density is only one/));
    await readable(toggle);
    await readable(reset);
    for (const [field, value] of Object.entries({ length: '48', width: '48', height: '48', weight: '500' })) {
      const label = calculator.locator('label[for="ltl-' + field + '"]');
      const input = calculator.locator('#ltl-' + field);
      await readable(label);
      await readable(label.locator('span'));
      await readable(input, '::placeholder');
      await input.fill(value);
    }
    await expect(calculator.getByText('7.81', { exact: true })).toBeVisible();
    await readable(calculator.getByText('Shipment Density'));
    await readable(calculator.getByText('PCF', { exact: true }));
    await readable(calculator.getByText('Est. NMFC Class'));
    await readable(calculator.getByText(/Total Volume/));
    await toggle.click();
    await readable(calculator.getByText('(kg)', { exact: true }));
    await readable(calculator.getByText('(cm)', { exact: true }).first());
    await reset.click();
    await readable(calculator.getByText(/Results appear once/));
  });
}

test('the requirements tool keeps instructions legible before and after a match', async ({ page }) => {
  await page.goto('/comparison');
  const tool = page.locator('#requirements-tool');
  await tool.scrollIntoViewIfNeeded();
  await expect(tool.locator('astro-island')).not.toHaveAttribute('ssr', '');
  await readable(tool.getByText(/Share what's relevant/));
  for (const name of ['50–250', '5–15', '5 Days']) {
    const option = tool.getByRole('button', { name, exact: true });
    await option.click();
    await expect(option).toHaveAttribute('aria-pressed', 'true');
  }
  await readable(tool.getByText(/The more detail you add/));
  await tool.getByRole('button', { name: 'View Recommended Tools' }).click();
  await readable(tool.getByText(/These results update as you go/));
});

test('yard match guidance stays readable as the visitor selects a facility', async ({ page }) => {
  await page.goto('/posts/best-yard-management-options');
  const tool = page.locator('.yard-selector');
  await tool.scrollIntoViewIfNeeded();
  await expect(page.locator('astro-island').filter({ has: tool })).not.toHaveAttribute('ssr', '');
  await readable(tool.getByText('YMS Requirements Explorer', { exact: true }));
  await tool.getByRole('button', { name: /^Select Road Freight/ }).click();
  await tool.getByRole('button', { name: /^Select Warehouse & Distribution/ }).click();
  await readable(tool.locator('#yt-match-list-label'));
  await readable(tool.getByText(/Scores indicate category/).filter({ visible: true }));
  await readable(tool.getByRole('button', { name: /Start over/i }));
});

test('the expanded dwell guidance keeps the link legible and underlined', async ({ page }) => {
  await page.goto('/posts/dwell-time-in-trucking');
  const row = page.locator('#dwell-reductions details').filter({ hasText: 'digital check-in and shared records' });
  await row.locator('summary').click();
  const link = row.getByRole('link', { name: 'digital check-in and shared records' });
  await readable(link);
  await expect(link).toHaveCSS('text-decoration-line', 'underline');
  await link.hover();
  await readable(link);
});
