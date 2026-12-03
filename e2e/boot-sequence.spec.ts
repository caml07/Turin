import { expect, test } from '@playwright/test';

test('startup sequence writes to and displaces the visual tape', async ({ page }) => {
  await page.goto('/workbench.html');
  const cells = page.locator('.boot-signal span');

  await expect(cells.nth(6)).toHaveText('1', { timeout: 1_500 });
  await expect(cells.nth(5)).toHaveText('1', { timeout: 2_000 });
  await expect(page.getByText('01 / DISPLAY')).toBeVisible();

  await page.getByRole('button', { name: 'Skip startup / Esc' }).click();
  await expect(page.getByRole('button', { name: 'Step', exact: true })).toBeVisible();
});
