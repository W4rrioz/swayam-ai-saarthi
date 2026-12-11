import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('home loads and navigates to /my-class without console errors', async ({ page }) => {
  test.setTimeout(60_000);
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#main-content')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('h1')).toBeVisible({ timeout: 15_000 });

  await page.goto('/my-class', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/\/my-class/);
  await expect(page.locator('#main-content h1')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('iframe[src*="youtube"]')).toBeVisible({ timeout: 15_000 });

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('supports skip link, heading focus on route change, visible focus, chalkboard aria-live, and axe checks', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#main-content')).toBeVisible();

  // First Tab focuses skip link and brings it into view with visible outline
  await page.keyboard.press('Tab');
  const skipLink = page.locator('a.skip-link');
  await expect(skipLink).toBeFocused();
  await expect
    .poll(async () => (await skipLink.boundingBox())?.y ?? -1)
    .toBeGreaterThanOrEqual(0);
  const skipBox = await skipLink.boundingBox();
  expect(skipBox).not.toBeNull();
  expect((skipBox?.y ?? -1) >= 0).toBe(true);

  const focusStyle = await skipLink.evaluate((el) => {
    const s = getComputedStyle(el);
    return { outlineStyle: s.outlineStyle, outlineWidth: Number.parseFloat(s.outlineWidth) };
  });
  expect(focusStyle.outlineStyle).not.toBe('none');
  expect(focusStyle.outlineWidth).toBeGreaterThanOrEqual(2);

  // Activating skip link targets main landmark
  await skipLink.click();
  await expect(page.locator('#main-content')).toBeFocused();

  // Client-side route transition moves focus to the new page h1 heading
  const sarthiNavLink = page.locator('header nav a[href="/sarthi"]').first();
  if (await sarthiNavLink.isVisible()) {
    await sarthiNavLink.click();
  } else {
    await page.locator('footer a[href="/sarthi"]').click();
  }
  await expect(page).toHaveURL(/\/sarthi/);
  const sarthiHeading = page.locator('#main-content h1');
  await expect(sarthiHeading).toBeVisible();
  await expect(sarthiHeading).toBeFocused();

  // Load a sample chalkboard and verify aria-live step announcements
  const sampleBtn = page.locator('button.card-flat').first();
  await sampleBtn.click();
  const liveRegion = page.getByTestId('chalkboard-live-region').first();
  await expect(liveRegion).toHaveAttribute('aria-live', 'polite');
  const beforeStepText = await liveRegion.textContent();
  await page.locator('button[aria-label="Next step"]').first().click();
  await expect(liveRegion).not.toHaveText(beforeStepText ?? '');

  // Run axe-core WCAG A/AA checks on Sarthi Tutor, Home, and My Class
  const sarthiAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(sarthiAxe.violations).toEqual([]);

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#main-content h1')).toBeVisible();
  const homeAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(homeAxe.violations).toEqual([]);

  await page.goto('/my-class', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#main-content h1')).toBeVisible();
  const classAxe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .exclude('iframe')
    .analyze();
  expect(classAxe.violations).toEqual([]);

  await page.goto('/settings', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#main-content h1')).toBeVisible();
  const settingsAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(settingsAxe.violations).toEqual([]);
});

test('switching to Urdu sets lang="ur" and dir="rtl" with no horizontal overflow on main pages', async ({
  page,
}) => {
  test.setTimeout(60_000);
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.goto('/settings', { waitUntil: 'domcontentloaded' });
  const urduBtn = page.locator('button', { hasText: 'اُردُو' }).first();
  await expect(urduBtn).toBeVisible({ timeout: 15_000 });
  await urduBtn.click();

  await expect(page.locator('html')).toHaveAttribute('lang', 'ur');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  for (const route of ['/', '/my-class', '/courses', '/sarthi', '/coach', '/settings']) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#main-content h1')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('html')).toHaveAttribute('lang', 'ur');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow, `Horizontal overflow on ${route} in Urdu RTL`).toBeLessThanOrEqual(1);
  }

  expect(consoleErrors).toEqual([]);
});
