import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce', colorScheme: 'light' });

test('joined controls stay square when a radio changes the visible native select', async ({ page }) => {
  await page.goto('/posts/cold-chain-compliance', { waitUntil: 'domcontentloaded' });
  const choices = page.locator('.cc-look-segment');
  const first = choices.locator('label').first();
  const second = choices.locator('label').nth(1);
  await expect(first).toHaveCSS('background-color', 'rgb(24, 24, 24)');
  await expect(second).toHaveCSS('background-color', 'rgb(255, 245, 225)');
  await expect(second).toHaveCSS('border-radius', '0px');
  await expect(second).toHaveCSS('border-left-width', '0px');
  await expect(choices).toHaveCSS('gap', '0px');
  expect(await first.evaluate(el => getComputedStyle(el, '::before').content)).toBe('none');
  await first.locator('input').press('ArrowRight');
  await expect(second.locator('input')).toBeChecked();
  await expect(second).toHaveCSS('background-color', 'rgb(24, 24, 24)');
  const product = page.locator('#cc-look-health');
  await expect(product).toBeVisible();
  await expect(product).toHaveCSS('border-radius', '0px');
  await expect(product).toHaveCSS('background-color', 'rgb(255, 245, 225)');
  await expect(product).toHaveCSS('background-image', /svg/);
  await product.selectOption('vaccine');
  await expect(product).toHaveValue('vaccine');
});

test('visible radios keep distinct surfaces in light and dark articles', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/posts/3pl-carrier-no-shows', { waitUntil: 'domcontentloaded' });
  const label = page.locator('#no-shows label:has(#a1-late)');
  await expect(label).toHaveCSS('background-color', 'rgb(239, 226, 210)');
  await expect(label).toHaveCSS('border-radius', '0px');
  await page.locator('#theme-toggle').click();
  await expect(label).toHaveCSS('background-color', 'rgb(255, 248, 238)');
  await page.locator('#a1-late').check();
  await expect(label).toHaveCSS('background-color', 'rgb(24, 24, 24)');
  await expect(label).toHaveCSS('color', 'rgb(255, 245, 225)');
  await expect(label.locator('input')).toHaveCSS('background-color', 'rgb(253, 79, 0)');
  expect(await label.evaluate(el => getComputedStyle(el, '::before').content)).toBe('none');
});

test('mobile questionnaire options and custom technology entries remain keyboard operable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/comparison', { waitUntil: 'domcontentloaded' });
  const tool = page.locator('#requirements-tool');
  await tool.scrollIntoViewIfNeeded();
  await expect(tool.locator('astro-island').first()).not.toHaveAttribute('ssr', '');
  await tool.getByRole('button', { name: /Operations & Tools/i }).click();
  const option = tool.getByRole('button', { name: 'Live Load Only' });
  await option.press('Space');
  await expect(option).toHaveAttribute('aria-pressed', 'true');
  await expect(option).toHaveCSS('border-radius', '0px');
  const checkbox = tool.getByRole('checkbox', { name: 'Spreadsheets' });
  await checkbox.press('Space');
  await expect(checkbox).toBeChecked();
  await tool.getByRole('button', { name: /Tech Stack/i }).click();
  const system = tool.getByRole('combobox', { name: 'Warehouse Management System' });
  await system.selectOption('other');
  const other = tool.getByRole('textbox', { name: 'Other Warehouse Management System' });
  await expect(other).toHaveCSS('background-color', 'rgb(239, 226, 210)');
  await other.fill('Local system');
  await expect(other).toHaveValue('Local system');
  await expect(system).toHaveCSS('border-radius', '0px');
});

test('parts presets show one orange radio per choice and update on keyboard selection', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/posts/comprehensive-guide-to-manufacturing-logistics', { waitUntil: 'domcontentloaded' });
  const choices = page.locator('#stock-calculator[data-calculator-ready] .stock-options button');
  const indicators = () => choices.evaluateAll(options => options.map(button => {
    const marker = getComputedStyle(button, '::before');
    return [marker.borderColor, marker.backgroundColor];
  }));
  const orange = 'rgb(253, 79, 0)';
  const empty = [orange, 'rgba(0, 0, 0, 0)'];
  const selected = [orange, orange];
  await expect(choices).toHaveCount(3);
  expect(await indicators()).toEqual([empty, selected, empty]);
  await choices.last().press('Space');
  await expect(choices.last()).toHaveAttribute('aria-pressed', 'true');
  expect(await indicators()).toEqual([empty, empty, selected]);
  await choices.first().hover();
  await expect(choices.first()).not.toHaveCSS('background-color', orange);
  expect(await choices.evaluateAll(options => options.every(button => button.scrollWidth <= button.clientWidth))).toBe(true);
});
