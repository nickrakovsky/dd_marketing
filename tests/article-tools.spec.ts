import { test, expect } from '@playwright/test';

test('a blocked door is cleared before the incoming trailer goes to the dock', async ({ page }) => {
  await page.goto('/posts/drop-trailer-vs-live-unload', { waitUntil: 'domcontentloaded' });
  const sequence = page.locator('#content .dv-moves');
  await expect(sequence.locator('li b')).toHaveText(['Park trailer A', 'Move trailer B', 'Bring trailer A to the door']);
  await expect(sequence).not.toContainText('empty');
  await expect(sequence.locator('li').nth(1)).toContainText('Door 4 to yard space B13');
  await expect(sequence.locator('li').last()).toContainText('Yard space B12 to Door 4');
});

test('the scorecard separates sample data and manual entry', async ({ page }) => {
  await page.goto('/posts/carrier-scorecards', { waitUntil: 'domcontentloaded' });
  const box = page.locator('#score-calculator');
  await box.getByRole('button', { name: 'Score my carrier' }).click();
  await expect(box.locator('#sc-samples')).toBeHidden();
  await expect(box.locator('#sc-personal')).toBeVisible();
  await expect(box.locator('#sc-input-0')).toHaveValue('');
  const counts = box.getByRole('slider');
  await expect(counts).toHaveCount(5);
  await expect(box.locator('.dd-range-ticks')).toHaveCount(0);
  await expect(counts.nth(1)).toBeDisabled();
  await box.locator('#sc-input-0').fill('140');
  await expect(counts.first()).toHaveValue('140');
  await expect(counts.first()).toHaveAttribute('max', '200');
  await counts.first().press('ArrowRight');
  await expect(counts.first()).toHaveCSS('outline-style', 'none');
  await expect(box.locator('#sc-input-0')).toHaveValue('141');
  await expect(counts.nth(1)).toHaveAttribute('max', '141');
  await counts.nth(1).press('End');
  await expect(box.locator('#sc-input-1')).toHaveValue('141');
  await box.locator('#sc-input-0').evaluate(input => {
    const data = new DataTransfer();
    data.setData('text/plain', '50\t45\t40\t35\t30');
    input.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, cancelable: true }));
  });
  expect(await counts.evaluateAll(sliders => sliders.map(input => (input as HTMLInputElement).value)))
    .toEqual(['50', '45', '40', '35', '30']);
  await box.getByRole('button', { name: 'Compare examples' }).click();
  await expect(box.locator('#sc-samples')).toBeVisible();
});

test('the two-door schedule can eliminate the queue without changing the last departure', async ({ page }) => {
  await page.goto('/posts/loading-dock-congestion', { waitUntil: 'domcontentloaded' });
  const schedule = page.locator('#arrival-pattern');
  await schedule.locator('[data-batch="4"]').click();
  await expect(schedule.locator('output strong')).toHaveText(['6', '18 hrs', '1 pm']);
  await schedule.locator('[data-batch="2"]').click();
  await expect(schedule.locator('output strong')).toHaveText(['0', '0 hrs', '1 pm']);
});

test('the audit exposes 28 checks in eight areas and starts video only on request', async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({ contentType: 'text/html', body: '' }));
  await page.goto('/posts/warehouse-audit-checklist', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#practical-checklist details')).toHaveCount(8);
  await expect(page.locator('#practical-checklist .audit-check')).toHaveCount(28);
  const clip = page.locator('.article-clip');
  await expect(clip.locator('iframe')).toHaveCount(0);
  await expect(clip.locator('.clip-source')).toBeHidden();
  await clip.locator('.clip-poster').click();
  await expect(clip.locator('iframe')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/_Tzt10Q2yTA/);
  await expect(clip.locator('.clip-source')).toBeVisible();
});
