import { expect, test } from '@playwright/test';

test('home loads and navigates to /my-class without console errors', async ({ page }) => {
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

  await page.goto('/');
  await expect(page.locator('#main-content')).toBeVisible();
  await expect(page.locator('h1')).toBeVisible();

  await page.goto('/my-class');
  await expect(page).toHaveURL(/\/my-class/);
  await expect(page.locator('#main-content h1')).toBeVisible();
  await expect(page.locator('iframe[src*="youtube"]')).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
