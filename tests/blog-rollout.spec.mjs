import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const schedule = JSON.parse(readFileSync(new URL('../docs/daily-blog-schedule.json', import.meta.url), 'utf8'));
const slots = schedule.slots;
const pageErrors = new WeakMap();
const hubCards = '.latest-insight, resource-archive [data-resource-card]';
const homeCards = '.feed-link, .featured-post';
const octoberBatch = [
  ['cut-overtime-with-load-scheduling', '2026-10-12'],
  ['inventory-and-cash', '2026-10-13'],
  ['speculative-produce-buying', '2026-10-14'],
  ['major-customer-demand-spikes', '2026-10-15'],
  ['backup-suppliers', '2026-10-16'],
  ['products-and-channels-readiness', '2026-10-19'],
  ['expiry-and-missed-orders', '2026-10-20'],
  ['frozen-food-network-fit', '2026-10-21'],
  ['ingredient-traceability', '2026-10-22'],
  ['food-production-runs', '2026-10-23'],
];
const queueBatch = [
  ['early-arrival-patterns', '2026-10-27', 'A'],
  ['find-where-freight-slows-down', '2026-10-28', 'B'],
  ['paperwork-delays', '2026-10-29', 'A'],
  ['set-appointment-limits-by-load-type', '2026-10-30', 'B'],
  ['rollout-decisions', '2026-11-02', 'A'],
  ['get-detention-warnings-in-time-to-act', '2026-11-03', 'B'],
  ['driver-wayfinding', '2026-11-04', 'A'],
  ['set-response-expectations-for-warehouse-messages', '2026-11-05', 'B'],
  ['receiving-backlogs', '2026-11-06', 'A'],
  ['confirm-pickup-details-before-the-driver-arrives', '2026-11-09', 'B'],
  ['missed-slot-fees', '2026-11-10', 'A'],
];
const nickBatch = [
  ['learn-ai-limits-before-adoption', '2026-11-11'],
  ['warehouse-software-optional-process', '2026-11-12'],
  ['keep-operational-know-how-with-ai', '2026-11-13'],
  ['logistics-automation-give-and-take', '2026-11-16'],
  ['connect-inbound-outbound-warehouse-data', '2026-11-17'],
];
const novemberBatch = [
  ['test-one-warehouse-process-change', '2026-11-18', 'B', 'youtube-video', 'DataDocks Team'],
  ['truck-freight-in-house', '2026-11-19', 'C', 'nick-audio', 'Nick Rakovsky'],
  ['agency-staffing-retention', '2026-11-20', 'C', 'nick-audio', 'Nick Rakovsky'],
  ['costs-arrive-with-the-load', '2026-11-23', 'C', 'nick-audio', 'Nick Rakovsky'],
  ['provider-dependence', '2026-11-24', 'C', 'nick-audio', 'Nick Rakovsky'],
];

// Future previews are development-only. Enable their cases when testing Astro dev:
// PLAYWRIGHT_FUTURE_PREVIEWS=1 playwright test tests/blog-rollout.spec.mjs
// Keep them disabled when targeting a normal production build or deployment.
test.use({ serviceWorkers: 'block' });

test.beforeEach(async ({ page, baseURL }) => {
  const errors = [];
  pageErrors.set(page, errors);
  page.on('pageerror', error => errors.push(error.stack || error.message));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'serviceWorker', { value: undefined });
    window.Calendly = { initPopupWidget() {} };
    window.bento = { identify() {}, view() {}, track() {} };
  });
  const origin = new URL(baseURL).origin;
  await page.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === origin && ['GET', 'HEAD'].includes(request.method())) return route.continue();
    // Never submit a lead, launch booking, or contact external analytics in this suite.
    if (request.resourceType() === 'script') return route.fulfill({ contentType: 'application/javascript', body: '' });
    if (request.resourceType() === 'stylesheet') return route.fulfill({ contentType: 'text/css', body: '' });
    return route.abort();
  });
  expect(slots, 'The shared daily queue extends through January 6, 2027').toHaveLength(77);
  expect(slots.some(slot => slot.slug === 'warehouse-setup-checklist'), 'The checklist is evergreen, outside the daily schedule').toBe(false);
  expect(slots.slice(16, 26).map(slot => [slot.slot, slot.slug, new Date(slot.pubDate).toISOString()])).toEqual(
    octoberBatch.map(([slug, date], index) => [17 + index, slug, `${date}T14:30:00.000Z`]),
  );
  expect(slots.slice(26, 27).map(slot => [slot.slot, slot.slug, new Date(slot.pubDate).toISOString()])).toEqual(
    [[27, 'stop-hiding-missing-stock', '2026-10-26T14:30:00.000Z']],
  );
  expect(slots.slice(27, 38).map(slot => [slot.slot, slot.slug, new Date(slot.pubDate).toISOString(), slot.rotationGroup])).toEqual(
    queueBatch.map(([slug, date, rotationGroup], index) => [28 + index, slug, `${date}T14:30:00.000Z`, rotationGroup]),
  );
  expect(slots.slice(38, 43).map(slot => [slot.slot, slot.slug, new Date(slot.pubDate).toISOString(), slot.rotationGroup, slot.provenance, slot.author])).toEqual(
    nickBatch.map(([slug, date], index) => [39 + index, slug, `${date}T14:30:00.000Z`, 'C', 'nick-audio', 'Nick Rakovsky']),
  );
  expect(slots.slice(43, 48).map(slot => [slot.slot, slot.slug, new Date(slot.pubDate).toISOString(), slot.rotationGroup, slot.provenance, slot.author])).toEqual(
    novemberBatch.map(([slug, date, rotationGroup, provenance, author], index) =>
      [44 + index, slug, `${date}T14:30:00.000Z`, rotationGroup, provenance, author]),
  );
  expect(slots.slice(49, 66).map(slot => slot.rotationGroup)).toEqual(['A', 'A', 'C', 'A', 'A', 'B', 'A', 'A', 'C', 'A', 'C', 'B', 'B', 'B', 'B', 'B', 'B']);
  expect(slots.slice(66, 72).map(slot => slot.rotationGroup)).toEqual(['C', 'C', 'C', 'C', 'C', 'C']);
  expect(slots.slice(72).map(slot => slot.rotationGroup)).toEqual(['B', 'B', 'B', 'B', 'B']);
  expect(slots.slice(48).filter(slot => slot.provenance !== 'training-session')
    .map(slot => [slot.slot, slot.slug, new Date(slot.pubDate).toISOString(), slot.rotationGroup, slot.provenance, slot.author])).toEqual(
    [
      [49, 'give-warehouse-supervisors-clear-deadlines', '2026-11-25T14:30:00.000Z', 'B', 'youtube-video', 'DataDocks Team'],
      [52, 'pricing-just-in-time-delivery', '2026-11-30T14:30:00.000Z', 'C', 'nick-audio', 'Nick Rakovsky'],
      [55, 'forklift-breakdowns-beyond-repair-bill', '2026-12-03T14:30:00.000Z', 'B', 'youtube-video', 'DataDocks Team'],
      [58, 'shipping-during-a-wms-outage', '2026-12-08T14:30:00.000Z', 'C', 'nick-audio', 'Nick Rakovsky'],
      [60, 'judging-unload-times', '2026-12-10T14:30:00.000Z', 'C', 'nick-audio', 'Nick Rakovsky'],
      [61, 'trailer-location-and-loading-status', '2026-12-11T14:30:00.000Z', 'B', 'youtube-video', 'DataDocks Team'],
      [62, 'warehouse-pick-targets', '2026-12-14T14:30:00.000Z', 'B', 'youtube-video', 'DataDocks Team'],
      [63, 'truck-turnaround-pay-review', '2026-12-15T14:30:00.000Z', 'B', 'youtube-video', 'DataDocks Team'],
      [64, 'compare-freight-quotes', '2026-12-16T14:30:00.000Z', 'B', 'youtube-video', 'DataDocks Team'],
      [65, 'test-receiving-accuracy', '2026-12-17T14:30:00.000Z', 'B', 'youtube-video', 'DataDocks Team'],
      [66, 'testing-dock-appointments', '2026-12-18T14:30:00.000Z', 'B', 'youtube-video', 'DataDocks Team'],
      [67, 'carrier-appointment-changes', '2026-12-21T14:30:00.000Z', 'C', 'nick-audio', 'Nick Rakovsky'],
      [68, 'hidden-cost-of-driver-wait-time', '2026-12-22T14:30:00.000Z', 'C', 'nick-audio', 'Nick Rakovsky'],
      [69, 'procurement-delivery-calendar', '2026-12-23T14:30:00.000Z', 'C', 'nick-audio', 'Nick Rakovsky'],
      [70, 'erp-delays-and-dock-bookings', '2026-12-24T14:30:00.000Z', 'C', 'nick-audio', 'Nick Rakovsky'],
      [71, 'wms-appointment-scheduling', '2026-12-28T14:30:00.000Z', 'C', 'nick-audio', 'Nick Rakovsky'],
      [72, 'dock-scheduling-before-integration', '2026-12-29T14:30:00.000Z', 'C', 'nick-audio', 'Nick Rakovsky'],
      [73, 'dock-appointment-buffers', '2026-12-30T14:30:00.000Z', 'B', 'youtube-video', 'DataDocks Team'],
      [74, 'inbound-packing-errors', '2026-12-31T14:30:00.000Z', 'B', 'youtube-video', 'DataDocks Team'],
      [75, 'missing-pallets-at-receiving', '2027-01-04T14:30:00.000Z', 'B', 'youtube-video', 'DataDocks Team'],
      [76, 'warehouse-sop-new-hires', '2027-01-05T14:30:00.000Z', 'B', 'youtube-video', 'DataDocks Team'],
      [77, 'warehouse-picking-order-mix', '2027-01-06T14:30:00.000Z', 'B', 'youtube-video', 'DataDocks Team'],
    ],
  );
  expect(schedule.timezone).toBe('UTC-08:00');
  expect(schedule.localPublicationTime).toBe('06:30:00');
  expect(Date.parse(schedule.previewAsOf)).toBe(Date.parse('2027-01-07T00:00:00Z'));
  for (const slot of slots) {
    expect(slot.slug, `Slot ${slot.slot} has a final slug`).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    expect(Number.isFinite(Date.parse(slot.pubDate)), `Slot ${slot.slot} has a publication timestamp`).toBe(true);
  }
});

test.afterEach(async ({ page }) => {
  expect(pageErrors.get(page), 'No page JavaScript errors').toEqual([]);
});

async function paths(locator) {
  return locator.evaluateAll(elements => elements.map(element => new URL(element.href).pathname));
}

async function expectCurrentHub(page, pathname = '/posts') {
  const before = Date.now();
  const response = await page.goto(pathname);
  expect(response.status()).toBe(200);
  const after = Date.now();
  const visiblePaths = await paths(page.locator(hubCards));
  for (const slot of slots) {
    const publication = Date.parse(slot.pubDate);
    // A publication crossing the request boundary is valid in either state.
    if (publication <= before) expect(visiblePaths).toContain(`/posts/${slot.slug}`);
    if (publication > after) expect(visiblePaths).not.toContain(`/posts/${slot.slug}`);
  }
  await expect(page.getByRole('complementary', { name: 'Publication preview' })).toHaveCount(0);
  return visiblePaths;
}

test('canonical homepage and resource hub use the promoted designs and real publication dates', async ({ page }) => {
  const home = await page.goto('/');
  expect(home.status()).toBe(200);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://datadocks.com/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
  await expect(page.locator('#hero-title')).toContainText('YOUR OPERATIONS.');
  await expect(page.locator('form#book-demo[data-lead-capture]')).toBeVisible();
  const homePaths = await paths(page.locator(homeCards));
  const now = Date.now();
  for (const slot of slots.filter(slot => Date.parse(slot.pubDate) > now)) {
    expect(homePaths).not.toContain(`/posts/${slot.slug}`);
  }
  await expect(page.getByRole('complementary', { name: 'Publication preview' })).toHaveCount(0);

  await expectCurrentHub(page);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://datadocks.com/posts');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
  await expect(page.locator('#why-datadocks')).toHaveCount(1);
  await expect(page.locator('.latest-insight')).toHaveCount(5);
  await expect(page.locator('resource-archive')).toHaveCount(1);
});

test('retired prototype URLs no longer expose duplicate page versions', async ({ page }) => {
  for (const path of ['/index/home-revamp', '/wireframes/modular-editorial']) {
    const response = await page.goto(path);
    expect(response.status(), path).toBe(404);
  }
});

test('an unpublished article cannot be opened through its public URL', async ({ page }) => {
  const future = slots.find(slot => Date.parse(slot.pubDate) > Date.now() + 60_000);
  test.skip(!future, 'The entire rollout has passed its publication dates.');
  const response = await page.goto(`/posts/${future.slug}`);
  expect(response.status()).toBe(404);
  await expect(page.getByRole('heading', { name: future.title, exact: true })).toHaveCount(0);
});

test('missing-stock article preserves its video, stock toggle, and email-capture CTA', async ({ page }) => {
  const slot = slots.find(slot => slot.slug === 'stop-hiding-missing-stock');
  // Before publication, run against npm run dev:staging with this explicit opt-in.
  // Normal deployment tests still honor the public article's publication date.
  const useStaging = process.env.PLAYWRIGHT_STAGING_PREVIEWS === '1';
  test.skip(!useStaging && Date.parse(slot.pubDate) > Date.now(), 'The article has not reached its publication date.');
  const path = `${useStaging ? '/preview/staging' : '/posts'}/${slot.slug}`;
  const response = await page.goto(path);
  expect(response.status()).toBe(200);
  await expect(page.locator('lite-youtube[videoid="EBz5ZOUYNZY"]')).toHaveCount(1);

  const figure = page.locator('.dd-stock-record');
  const toggle = figure.getByRole('checkbox', { name: /Record the damaged pallet/ });
  const result = figure.locator('#ddsr-result');
  const recordCount = figure.locator('.ddsr-count').first().locator('.ddsr-total');
  await expect(toggle).not.toBeChecked();
  await expect(result.locator('.ddsr-before')).toBeVisible();
  await expect(result.locator('.ddsr-after')).toBeHidden();
  await expect(recordCount.locator('.ddsr-before')).toHaveText('12');
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(toggle).toBeChecked();
  await expect(result.locator('.ddsr-before')).toBeHidden();
  await expect(result.locator('.ddsr-after')).toHaveText(/The record now matches: 11 available/);
  await expect(result.locator('.ddsr-after')).toBeVisible();
  await expect(recordCount.locator('.ddsr-after')).toHaveText('11');
  await toggle.uncheck();
  await expect(result.locator('.ddsr-before')).toBeVisible();

  const cta = page.getByRole('link', { name: 'See how DataDocks could work at your warehouse', exact: true });
  const dialog = page.locator('#demo-capture-dialog');
  await expect(cta).toHaveAttribute('href', '#book-demo');
  await expect(dialog).toHaveCount(1);
  await expect(dialog).toHaveAttribute('data-standalone');
  await cta.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: 'Email address' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(cta).toBeFocused();
});

test.describe('development publication previews', () => {
  test.skip(process.env.PLAYWRIGHT_FUTURE_PREVIEWS !== '1', 'Requires the development-only preview routes.');

  test('future hub includes every queued post exactly once, split between latest five and older resources', async ({ page }) => {
    const response = await page.goto('/preview/daily-blog/posts');
    expect(response.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('complementary', { name: 'Publication preview' })).toBeVisible();
    const newestFirst = [...slots].sort((a, b) => Date.parse(b.pubDate) - Date.parse(a.pubDate));
    const latest = await paths(page.locator('.latest-insight'));
    const archive = await paths(page.locator('resource-archive [data-resource-card]'));
    expect(latest).toEqual(newestFirst.slice(0, 5).map(slot => `/posts/${slot.slug}`));
    for (const [index, slot] of newestFirst.slice(0, 5).entries()) {
      const card = page.locator('.latest-insight').nth(index);
      await expect(card.locator('.latest-insight-author')).toHaveText(slot.author);
      await expect(card.locator('.author-avatar')).toHaveCount(1);
      await expect(card.locator('time')).toHaveAttribute('datetime', slot.pubDate);
      await expect(card.locator('.latest-insight-topic')).not.toBeEmpty();
      await expect(card.locator('.latest-insight-type')).toHaveText('Article');
    }
    expect(archive.slice(0, slots.length - 5)).toEqual(newestFirst.slice(5).map(slot => `/posts/${slot.slug}`));
    for (const slot of slots) {
      expect([...latest, ...archive].filter(path => path === `/posts/${slot.slug}`), slot.title).toHaveLength(1);
    }
  });

  test('future homepage shows the finished feed while ordinary views keep their own cutoff', async ({ page }) => {
    const response = await page.goto('/preview/daily-blog/home');
    expect(response.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('complementary', { name: 'Publication preview' })).toBeVisible();
    const newestFirst = [...slots].sort((a, b) => Date.parse(b.pubDate) - Date.parse(a.pubDate));
    expect(await paths(page.locator('.feed-link'))).toEqual(newestFirst.slice(0, 5).map(slot => `/posts/${slot.slug}`));
    const [featuredPath] = await paths(page.locator('.featured-post'));
    expect(featuredPath).toBeTruthy();
    expect(slots.map(slot => `/posts/${slot.slug}`)).not.toContain(featuredPath);
    const authors = await page.locator('.feed-author').allTextContents();
    expect(authors.map(author => author.trim())).toEqual(newestFirst.slice(0, 5).map(slot => slot.author));
    await expect(page.locator('.all-resources')).toHaveAttribute('href', '/preview/daily-blog/posts');

    // Neither visiting a future view nor adding an arbitrary cutoff query can publish content.
    await expectCurrentHub(page);
    await expectCurrentHub(page, `/posts?asOf=${encodeURIComponent(schedule.previewAsOf)}`);
    await page.goto('/');
    expect(await paths(page.locator('.featured-post'))).toEqual([featuredPath]);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
    await expect(page.locator('.all-resources')).toHaveAttribute('href', '/posts');
    const ordinaryPaths = await paths(page.locator(homeCards));
    for (const slot of slots.filter(slot => Date.parse(slot.pubDate) > Date.now())) {
      expect(ordinaryPaths).not.toContain(`/posts/${slot.slug}`);
    }
  });
});
