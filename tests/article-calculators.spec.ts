import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 601, height: 744 }, reducedMotion: 'reduce' });

test('dwell model projects a shorter visit and the reductions open one at a time', async ({ page }) => {
  await page.goto('/posts/dwell-time-in-trucking', { waitUntil: 'domcontentloaded' });
  const form = page.locator('#dwell-calculator[data-calculator-ready]');
  await expect(form.locator('.dv-total')).toContainText('105 minutes on site');
  await form.locator('[data-phase="2"]').click();
  await form.locator('#dwell-adjust').press('ArrowRight');
  await expect(form.locator('.dv-model')).toContainText('Leave at 09:29');
  await form.locator('[type="reset"]').click();
  await expect(form.locator('[data-phase="1"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#dwell-bookings [data-choice="6"]').click();
  await expect(page.locator('#dwell-bookings .dv-answer')).toContainText('All 24 morning slots are booked');
  const fixes = page.locator('.dv-fix');
  await expect(fixes).toHaveCount(7);
  await fixes.nth(1).locator('summary').click();
  await expect(page.locator('.dv-fix[open]')).toHaveCount(1);
  await expect(fixes.nth(1).locator('p')).toBeVisible();
  await page.locator('#dwell-recovery [data-choice="2"]').click();
  await expect(page.locator('#dwell-recovery .dv-answer')).toContainText('10 hours saved across 200 visits');
});

test('manufacturing stock presets, slider and exact entry stay in sync', async ({ page }) => {
  await page.goto('/posts/comprehensive-guide-to-manufacturing-logistics', { waitUntil: 'domcontentloaded' });
  const form = page.locator('#stock-calculator[data-calculator-ready]');
  await expect(form.locator('output strong')).toHaveText('20 extra parts needed');
  await form.locator('[data-load="2"]').click();
  await expect(form.locator('#stock-1')).toHaveValue('140');
  await expect(form.locator('output strong')).toHaveText('Stock covers the wait');
  await form.locator('input[type="range"]').last().press('ArrowRight');
  await expect(form.locator('output strong')).toHaveText('1 extra part needed');
  await form.locator('#stock-1').fill('141');
  await expect(form.locator('output strong')).toHaveText('Stock covers the wait');
});

test('unloading quote uses the same brand orange and hatching for the bars and their keys', async ({ page }) => {
  await page.goto('/posts/lumper-services', { waitUntil: 'domcontentloaded' });
  const form = page.locator('#unload-cost[data-calculator-ready]');
  await expect(form.locator('output')).toContainText('The contractor costs $17 less');
  const marks = await form.locator('.st-chart').evaluate(chart =>
    ['.st-base', '.st-extra', '[data-normal]', '[data-premium]'].map((selector, i) => {
      const style = getComputedStyle(chart.querySelector(selector)!, i < 2 ? null : '::before');
      return { fill: style.backgroundColor, pattern: style.backgroundImage };
    }));
  expect(marks.slice(0, 2)).toEqual(marks.slice(2));
  for (const mark of marks) expect(mark.fill).toBe('rgb(253, 79, 0)');
  expect(marks[0].pattern).toBe('none');
  expect(marks[1].pattern).toContain('repeating-linear-gradient');
  await form.locator('[data-prem="equal"]').click();
  await expect(form.locator('output')).toContainText('Both crews cost $168');
  await form.locator('#crew-ot').press('ArrowRight');
  await expect(form.locator('output')).toContainText('The contractor costs $1 less');
  await form.locator('summary').click();
  await form.locator('#crew-quote').fill('98.45');
  await expect(form.locator('[data-prem="equal"]')).toBeDisabled();
  await form.locator('[type="reset"]').click();
  await expect(form.locator('output')).toContainText('The contractor costs $17 less');
});

test('drop monthly comparison handles preset, break-even and the shared slider design', async ({ page }) => {
  await page.goto('/posts/drop-trailer-vs-live-unload', { waitUntil: 'domcontentloaded' });
  const form = page.locator('#drop-calculator[data-calculator-ready]');
  const total = form.locator('output strong');
  await expect(total).toContainText('Drop trailer costs $100 less');
  await form.locator('[data-scenario="1"]').click();
  await expect(total).toContainText('Live unload costs $150 less');
  await form.locator('#lt-x0').fill('36');
  await expect(total).toHaveText('Same monthly cost');
  const slider = form.locator('.lt-row input[type="range"]').first();
  await expect(slider).toHaveValue('36');
  await expect(slider).toHaveCSS('height', '44px');
  await expect(slider).toHaveCSS('clip-path', /polygon/);
  await expect(form.locator('.dd-range-ticks')).toHaveCount(0);
  await expect(form.locator('.lt-exact').first()).toHaveCSS('box-shadow', /inset/);
  await slider.press('ArrowRight');
  await expect(slider).toHaveCSS('outline-style', 'none');
  await expect(slider).toHaveCSS('box-shadow', 'none');
  await expect(form.locator('#lt-x0')).toHaveValue('37');
  await expect(total).toContainText('Drop trailer costs $25 less');

  // The precision field can extend the slider scale without rounding a price.
  await form.locator('#lt-x3').fill('240.25');
  await expect(form.locator('.lt-row input[type="range"]').nth(3)).toHaveValue('240.25');
});

test('a labelled scale keeps the same grip and keyboard feedback as a plain slider', async ({ page }) => {
  await page.goto('/datadocks-vs-opendock', { waitUntil: 'domcontentloaded' });
  const plain = page.locator('#daily-loads');
  await plain.press('ArrowRight');
  await expect(page.locator('#load-output')).toHaveText('35');
  await expect(plain).toHaveCSS('outline-style', 'none');
  const grip = await plain.evaluate(input => getComputedStyle(input).getPropertyValue('--range-grip'));
  expect(grip).toContain('repeating-linear-gradient');

  await page.goto('/posts/forklift-breakdowns-beyond-repair-bill', { waitUntil: 'domcontentloaded' });
  const demand = page.locator('.fdi-controls input[name=demand]');
  await expect(page.locator('.fdi-controls input[name=demand] + .dd-range-ticks > i')).toHaveCount(16);
  await expect(page.locator('.fdi-controls .is-marked')).toHaveCount(2);
  await demand.press('ArrowRight');
  await expect(demand).toHaveAttribute('aria-valuetext', '26 pallets per hour');
  await expect(demand).toHaveCSS('height', '44px');
  expect(await demand.evaluate(input => getComputedStyle(input).getPropertyValue('--range-grip'))).toBe(grip);

  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await expect(demand).toHaveCSS('outline-style', 'none');
  await expect(demand).toHaveCSS('box-shadow', 'none');
  const focusFace = await demand.evaluate(input => getComputedStyle(input).getPropertyValue('--range-face'));
  await page.keyboard.press('Tab');
  await expect(page.locator('.fdi-controls input[name=duration]')).toBeFocused();
  expect(await demand.evaluate(input => getComputedStyle(input).getPropertyValue('--range-face'))).not.toBe(focusFace);
});

test('detention clock, rounding, validation and reset reflect the selected invoice', async ({ page }) => {
  await page.goto('/posts/truck-detention-accessorial-fees', { waitUntil: 'domcontentloaded' });
  const form = page.locator('#detention-calculator[data-calculator-ready]');
  const charge = form.locator('output strong');
  await expect(charge).toHaveText('$60 detention charge');
  await form.locator('[data-block="1"]').click();
  await expect(charge).toHaveText('$53.33 detention charge');
  await form.locator('[data-clock="1"]').click();
  await form.locator('#lt-hour').fill('9');
  await form.locator('#lt-minute').fill('20');
  await expect(charge).toHaveText('$26.67 detention charge');
  await form.locator('[data-period="1"]').click();
  await expect(form.locator('[data-error]')).toContainText('same day');
  await expect(charge).toBeHidden();
  await form.locator('[type="reset"]').click();
  await expect(form.locator('[data-clock="0"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(charge).toBeVisible();
  await expect(charge).toHaveText('$60 detention charge');
});
