import { expect, test } from '@playwright/test';

const examples = [
  { slug: 'warehouse-setup-checklist', size: 'small', files: 1, ctaId: 'warehouse-setup-download' },
  { slug: 'warehouse-management-career', size: 'small', files: 1, ctaId: 'manager-readiness' },
  { slug: 'carrier-scorecards', size: 'medium', files: 1, previews: 2, ctaId: 'resource-top' },
  { slug: 'cold-chain-compliance', size: 'medium', files: 2, ctaId: 'cold-chain-dock-forms' },
  { slug: 'warehouse-audit-checklist', size: 'big', files: 3, ctaId: 'warehouse-audit' },
  { slug: 'warehouse-receiving-process', size: 'big', files: 3, ctaId: 'warehouse-receiving-kit' },
];

for (const { slug, size, files, previews = files, ctaId } of examples) {
  test(`${slug} discloses the newsletter above the fields and unlocks all offered files`, async ({ page }) => {
    const requests: unknown[] = [];
    await page.route('**/api/bento-track', async route => {
      requests.push(route.request().postDataJSON());
      await route.fulfill({ json: { ok: true } });
    });
    const source = '/posts/' + slug;
    await page.goto(source, { waitUntil: 'domcontentloaded' });
    const offers = page.locator(`[data-download-size="${size}"]`);
    const first = offers.first();
    const email = first.getByLabel('Email address');
    await expect(email).toBeEnabled();
    await expect(email).toHaveAccessibleDescription(/DataDocks email newsletter.*unsubscribe/i);
    await expect(first.locator('form p:has(a[href="/privacy-policy"]) + .dd-email-fields')).toBeVisible();
    await expect(first.locator('h3')).toHaveCSS('font-family', size === 'big' ? /Bruta/ : /Recoleta/);
    if (size === 'small') await expect(first.locator('svg')).toBeVisible();
    else await expect(first.locator('img')).toHaveCount(previews);
    await expect(offers.locator('a[download]:visible')).toHaveCount(0);

    await email.fill('reader@example.com');
    await first.getByRole('button', { name: /Subscribe/ }).click();
    for (const offer of await offers.all()) {
      await expect(offer.locator('form')).toBeHidden();
      await expect(offer.locator('a[download]:visible')).toHaveCount(files);
    }
    expect(requests).toEqual([expect.objectContaining({ source, ctaId, metadata: { newsletterConsent: true } })]);
  });
}
