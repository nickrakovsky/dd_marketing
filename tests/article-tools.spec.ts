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

test('one confirmed signup unlocks the dock sheet and the warehouse audit pack', async ({ page }) => {
  const requests: unknown[] = [];
  await page.route('**/api/bento-track', route => {
    requests.push(route.request().postDataJSON());
    return route.fulfill({ json: { ok: requests.length > 1 } });
  });
  const source = '/posts/warehouse-audit-checklist';
  await page.goto(source + '#dock-audit-sheet', { waitUntil: 'domcontentloaded' });
  const sheet = page.locator('#dock-audit-sheet');
  const link = sheet.locator('a[download]');
  const pack = page.locator('#warehouse-audit-sheet');
  await expect(sheet.locator('h3')).toHaveCSS('font-family', /Recoleta/);
  await expect(sheet).not.toContainText(/worked example|[·•]/i);
  await expect(page.locator('.article-example').filter({ hasText: 'A-17' }).getByRole('heading')).toHaveCount(0);
  await expect(page.locator('#content')).toContainText('R-142');
  const email = sheet.getByLabel('Email address');
  await expect(email).toHaveAccessibleDescription(/newsletter.*unsubscribe/i);
  await email.fill('reader@example.com');
  const submit = sheet.getByRole('button', { name: /Subscribe/ });
  await submit.click();
  await expect(sheet.getByRole('status')).toContainText('try again');
  await expect(link).toBeHidden();
  await expect(pack.locator('a[download]:visible')).toHaveCount(0);
  await submit.click();
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', '/files/dock-audit-sheet.pdf');
  await expect(pack.locator('a[download]:visible')).toHaveCount(3);
  expect(requests[1]).toMatchObject({
    source, event: '$subscribeWarehouseAudit', ctaId: 'dock-audit-sheet', metadata: { newsletterConsent: true },
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(sheet.locator('form')).toBeHidden();
  await expect(link).toBeVisible();
  expect(requests).toHaveLength(2);
});

test('portrait video adapts to the article width before and during playback', async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({ contentType: 'text/html', body: '' }));
  await page.route('https://i.ytimg.com/**', route => route.fulfill({
    contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="640"/>',
  }));
  await page.goto('/posts/warehouse-audit-checklist', { waitUntil: 'domcontentloaded' });
  const clip = page.locator('.article-clip[data-portrait]');
  await clip.scrollIntoViewIfNeeded();
  await expect(clip.locator('img')).toBeVisible();
  for (const playing of [false, true]) {
    if (playing) await clip.locator('.clip-poster').click();
    for (const width of [542, 375, 320]) {
      await page.setViewportSize({ width, height: 744 });
      const media = (await clip.locator(playing ? 'iframe' : 'img').boundingBox())!;
      const text = (await clip.locator('figcaption').boundingBox())!;
      expect(media.height / media.width).toBeCloseTo(16 / 9, 2);
      if (width === 542) expect(media.x + media.width).toBeLessThan(text.x);
      else {
        expect(text.y + text.height).toBeLessThan(media.y);
        expect(media.width).toBeGreaterThan(text.width * 0.85);
      }
      expect(await clip.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    }
  }
});

test('receiving times can be inspected without changing the shift totals', async ({ page }) => {
  await page.goto('/posts/warehouse-kpis', { waitUntil: 'domcontentloaded' });
  const board = page.locator('#warehouse-kpi-dashboard');
  await expect(board.locator('figcaption')).toHaveCSS('font-family', /Recoleta/);
  await expect(board).not.toContainText(/worked example|[·•]/i);
  const door = board.locator('details').filter({ hasText: 'Door 1' });
  await door.locator('summary').press('Enter');
  await expect(door.getByText(/All 20 pallets cleared/)).toBeVisible();
  await expect(board.locator('dd')).toHaveText(['2 of 3', '45 min', '80 min']);
});

test('the shipping dashboard separates a late door from a corrected pick', async ({ page }) => {
  await page.goto('/posts/warehouse-kpis', { waitUntil: 'domcontentloaded' });
  const board = page.locator('#outbound-logistics-dashboard');
  const panel = board.locator('[data-scenario]:visible');
  const baseline = ['49 of 50 (98%)', '9 of 10 (90%)', '2:15 p.m.'];
  const recorded = board.getByRole('radio', { name: 'Recorded shift' });
  await expect(recorded).toBeChecked();
  await expect(panel.locator('dd')).toHaveText(baseline);
  await expect(panel).toContainText('25 minutes in the lane');
  await recorded.press('ArrowRight');
  await expect(board.getByRole('radio', { name: 'Stage 15 minutes earlier' })).toBeChecked();
  await expect(panel).toContainText('40 minutes in the lane');
  await expect(panel.locator('dd')).toHaveText(baseline);
  await board.getByRole('radio', { name: 'Free the door 15 minutes earlier' }).check();
  await expect(panel.locator('dd')).toHaveText(['49 of 50 (98%)', '10 of 10 (100%)', '2:00 p.m.']);
  await expect(panel).toContainText('Projected departure');
  await recorded.check();
  await expect(panel.locator('dd')).toHaveText(baseline);
  await expect(panel).not.toContainText('Projected');
});

test('the recorded shipping results remain readable without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto('/posts/warehouse-kpis', { waitUntil: 'domcontentloaded' });
    const board = page.locator('#outbound-logistics-dashboard');
    await expect(board.locator('fieldset')).toBeHidden();
    await expect(board.locator('dd:visible')).toHaveText(['49 of 50 (98%)', '9 of 10 (90%)', '2:15 p.m.']);
  } finally {
    await page.close();
  }
});
