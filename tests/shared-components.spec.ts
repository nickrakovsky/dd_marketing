import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block', reducedMotion: 'reduce' });
test.beforeEach(async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  await page.route('**/*', route => {
    const request = route.request();
    return new URL(request.url()).origin === origin && request.method() === 'GET'
      ? route.continue()
      : route.abort();
  });
});

for (const path of ['/', '/comparison', '/mobile-app', '/posts/what-is-a-warehouse-management-system-wms']) {
  test(path + ' exposes keyboard-operated FAQ rows with a changing indicator', async ({ page }) => {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const first = page.locator('.faq-rows details').first();
    const question = first.locator('summary');
    const vertical = question.locator('svg .vertical');
    const answer = first.locator('.faq-copy');
    await expect(answer).toBeHidden();
    await expect(vertical).toHaveCSS('transform', 'none');
    await question.press('Enter');
    await expect(answer).toBeVisible();
    await expect(vertical).not.toHaveCSS('transform', 'none');
    await question.press('Space');
    await expect(answer).toBeHidden();
  });
}

test('demo dialog keeps the hint on automatic focus and hides it on interaction', async ({ page }) => {
  await page.goto('/');
  const nav = page.locator('[data-cta-id="navigation-desktop"]');
  await nav.hover();
  await expect(nav).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await expect(nav).toHaveCSS('box-shadow', /254, 80, 0/);
  await nav.click();
  const dialog = page.locator('dialog[open]');
  const email = dialog.getByLabel('Email address');
  const opacity = () => email.evaluate(el => getComputedStyle(el, '::placeholder').opacity);
  await expect(email).toBeFocused();
  await expect(email).toHaveAccessibleDescription(/Unsubscribe anytime.*Privacy policy/);
  await expect(email).toHaveAttribute('placeholder', 'Enter your email');
  await expect.poll(opacity).toBe('1');
  await email.click();
  await expect.poll(opacity).toBe('0');
  await expect(email).toHaveCSS('border-top-width', '0px');
  await expect(email).toHaveCSS('outline-style', 'none');
  await expect(email).toHaveCSS('box-shadow', /-2px.*inset/);
  await email.press('Tab');
  await expect.poll(opacity).toBe('1');
});

test('the homepage, About and News share one responsive closing banner', async ({ page }) => {
  for (const width of [1360, 820, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    let home;
    for (const path of ['/', '/about', '/news']) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const banner = page.locator('.dd-closing');
      await banner.scrollIntoViewIfNeeded();
      await page.evaluate(() => document.fonts.ready);
      await expect(banner.getByRole('button', { name: 'Get a Demo' })).toBeVisible();
      const layout = await banner.evaluate(el => {
        const bounds = el.getBoundingClientRect();
        const rect = (selector: string) => {
          const r = el.querySelector(selector)!.getBoundingClientRect();
          return [r.left, r.top - bounds.top, r.width, r.height].map(Math.round);
        };
        return { input: rect('input'), button: rect('button'), title: rect('h2 span'), overflow: el.scrollWidth - el.clientWidth };
      });
      if (path === '/') home = layout;
      expect(layout, path + ' at ' + width).toEqual(home);
      expect(layout.overflow).toBe(0);
      const [x, y, w, h] = layout.input;
      const [bx, by] = layout.button;
      expect((x + w === bx && y === by) || (x === bx && y + h === by)).toBe(true);
    }
  }
});

test('the FAQ contact dialog keeps its message field and contact consent', async ({ page }) => {
  await page.goto('/mobile-app', { waitUntil: 'domcontentloaded' });
  const trigger = page.getByRole('button', { name: 'Get in touch with our team' });
  await trigger.scrollIntoViewIfNeeded();
  await expect(page.locator('astro-island[ssr]').filter({ has: trigger })).toHaveCount(0);
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Get in touch' });
  const input = dialog.getByLabel('Email address');
  await expect(input).toHaveAccessibleDescription(/receive communications from DataDocks/);
  await expect(input).toHaveCSS('border-top-width', '0px');
  await expect(dialog.getByLabel('Message')).toBeEditable();
  await expect(dialog.getByRole('button', { name: 'Send Message' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('navigation and hero labels fit the surrounding type and reverse on orange', async ({ page }) => {
  await page.setViewportSize({ width: 1034, height: 744 });
  await page.goto('/');
  const nav = page.locator('[data-cta-id="navigation-desktop"]');
  await expect(nav).toHaveCSS('font-size', '16px');
  await expect(nav).toHaveCSS('height', '35px');
  const submit = page.locator('#book-demo .dd-action');
  await expect(submit).toHaveCSS('font-size', '18px');
  await submit.hover();
  await expect(submit).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await expect(submit).toHaveCSS('box-shadow', 'none');
  await page.goto('/benefits/digitize-operations');
  await expect(nav).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await expect(nav).toHaveCSS('color', 'rgb(255, 255, 255)');
  await nav.hover();
  await expect(nav).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(nav).toHaveCSS('color', 'rgb(0, 0, 0)');
});

test('homepage demo form aligns with the paragraph and stacks in a narrow tablet column', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[data-dd-async-css]')).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  const submit = page.locator('#book-demo button');
  for (const width of [320, 390, 600, 601, 713, 768, 1034, 1440, 1920]) {
    await page.setViewportSize({ width, height: 744 });
    const paragraph = await page.locator('.hero-description').boundingBox();
    const form = await page.locator('#book-demo').boundingBox();
    const email = await page.locator('#hero-email').boundingBox();
    const button = await submit.boundingBox();
    expect(form!.width).toBeCloseTo(paragraph!.width, 0);
    expect(form!.width).toBeLessThanOrEqual(470);
    expect(email!.x).toBeCloseTo(paragraph!.x, 0);
    if (width === 601 || width === 713) {
      expect(email!.width).toBeCloseTo(form!.width, 0);
      expect(button!.width).toBeCloseTo(form!.width, 0);
      expect(button!.y).toBeCloseTo(email!.y + email!.height, 0);
    } else {
      expect(button!.y).toBeCloseTo(email!.y, 0);
      expect(button!.x).toBeCloseTo(email!.x + email!.width, 0);
      expect(button!.width + email!.width).toBeCloseTo(form!.width, 0);
      // The label sets the minimum width on small phones. Font metrics vary by platform.
      const minimum = await submit.evaluate(element => {
        const label = document.createRange();
        label.selectNodeContents(element);
        const style = getComputedStyle(element);
        return label.getBoundingClientRect().width + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      });
      const ideal = Math.max(form!.width / 3, minimum);
      expect(Math.abs(button!.width - ideal), `Button width at ${width}px`).toBeLessThan(1);
    }
  }
});

test('tablet homepage gives the story heading a full row above the copy and video', async ({ page }) => {
  await page.setViewportSize({ width: 713, height: 744 });
  await page.goto('/');
  const label = page.locator('.hero .eyebrow');
  await expect(label).toHaveText('DOCK SCHEDULING & YARD MANAGEMENT');
  await expect(label).toHaveCSS('color', 'rgb(0, 0, 0)');
  await expect(page.locator('.stage-number')).toHaveText(['1', '2', '3']);
  const story = page.locator('#customer-story');
  await story.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  const title = await story.locator('h2').boundingBox();
  const copy = await story.locator('.story-text').boundingBox();
  const video = await story.locator('lite-youtube').boundingBox();
  expect(title!.width).toBeCloseTo(video!.x + video!.width - copy!.x, 0);
  expect(title!.y + title!.height).toBeLessThan(copy!.y);
  expect(copy!.y).toBeCloseTo(video!.y, 0);
});

test('news uses a wide demo link with a chevron and no hover underline', async ({ page }) => {
  await page.goto('/news/best-in-biz-gold-2025');
  const cta = page.locator('[data-cta-id="news-story-demo"]');
  await expect(cta.locator('svg')).toBeVisible();
  await cta.hover();
  await expect(cta).toHaveCSS('text-decoration-line', 'none');
  await expect(cta).toHaveCSS('background-color', 'rgb(0, 0, 0)');
});

test('privacy copy leaves space below the dialog row and above the estimate row', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-cta-id="navigation-desktop"]').click();
  const gap = (selector: string, below: boolean) => page.locator(selector).evaluate((form, after) => {
    const row = form.querySelector('.dd-email-fields')!.getBoundingClientRect();
    const notice = form.querySelector('.dd-demo-notice')!.getBoundingClientRect();
    return after ? notice.top - row.bottom : row.top - notice.bottom;
  }, below);
  await expect.poll(() => gap('dialog[open] form', true)).toBeGreaterThanOrEqual(10);
  await page.goto('/datadocks-vs-opendock');
  await page.locator('[data-next="2"]').click();
  await page.locator('.priority-options label').first().click();
  await page.locator('[data-next="3"]').click();
  await expect.poll(() => gap('.opening-form', false)).toBeGreaterThanOrEqual(10);
});

test('download actions keep white type on hover and narrow fields have a visible focus edge', async ({ page }) => {
  await page.goto('/posts/warehouse-receiving-process');
  const form = page.locator('#warehouse-receiving-kit form');
  const button = form.getByRole('button');
  await expect(button).toBeEnabled();
  await button.hover();
  await expect(button).toHaveCSS('background-color', 'rgb(254, 80, 0)');
  await expect(button).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(button).toHaveCSS('box-shadow', 'none');
  await page.setViewportSize({ width: 390, height: 844 });
  const input = form.getByLabel('Email address');
  await input.click();
  await expect(input).toHaveCSS('box-shadow', /254, 80, 0.*3px.*inset/);
  await expect(input).toHaveCSS('outline-style', 'none');
});

for (const [path, selector, expectedColumns] of [
  ['/posts/what-is-dock-scheduling', '.article-recs', 3],
  ['/datadocks-features/notifications', '.feature-guides', 1],
  ['/datadocks-features/dock-dashboard', '.feature-guides', 2],
  ['/dock-management-software', '.software-highlights', 3],
] as const) {
  test(path + ' keeps its reading layout and links at each width', async ({ page }) => {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const section = page.locator(selector);
    const links = section.getByRole('link');
    await expect(links.first()).toBeVisible();
    const hrefs = await links.evaluateAll(items => items.map(item => item.getAttribute('href')));
    expect(hrefs.length).toBeGreaterThanOrEqual(3);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(hrefs).not.toContain(path);
    await expect(links.locator('h3')).toHaveCount(hrefs.length);
    if (selector === '.article-recs') {
      await expect(links.locator('.continue')).toHaveCount(hrefs.length);
      await expect(section.locator('.no-cover img')).toHaveCount(0);
    } else if (selector === '.feature-guides') {
      await expect(links.locator('time[datetime]')).toHaveCount(hrefs.length);
    } else {
      await expect(links.locator('img')).toHaveCount(hrefs.length);
    }
    for (const width of [1360, 713, 390, 320]) {
      await page.setViewportSize({ width, height: 744 });
      await page.evaluate(() => document.fonts.ready);
      const layout = await section.evaluate(el => ({
        columns: getComputedStyle(el).gridTemplateColumns.split(' ').length,
        overflow: el.scrollWidth - el.clientWidth,
        // Recoleta extends a few pixels beyond its line box. Check the actual
        // text against the card and reject hidden or line-clamped headlines.
        clipped: [...el.querySelectorAll('h3')].some(title => {
          const style = getComputedStyle(title);
          const range = document.createRange();
          range.selectNodeContents(title);
          const card = title.closest('a')!.getBoundingClientRect();
          return style.webkitLineClamp !== 'none' || style.overflowY !== 'visible' ||
            range.getBoundingClientRect().bottom > card.bottom + 1;
        }),
      }));
      expect(layout, 'at ' + width).toEqual({ columns: width === 1360 ? expectedColumns : 1, overflow: 0, clipped: false });
    }
  });
}
