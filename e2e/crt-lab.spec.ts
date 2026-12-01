import { expect, test } from '@playwright/test';

for (const renderer of ['Vault66', 'SVG CRT']) {
  test(`CRT Lab: ${renderer} preserves simulation and editor input`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/crt-lab.html');
    await expect(page.getByRole('heading', { name: 'CRT LAB' })).toBeVisible();
    await page.getByRole('button', { name: 'Step', exact: true }).click();
    await expect(page.getByText('/1 EVENTS')).toBeVisible();
    await page.getByRole('button', { name: renderer, exact: true }).click();
    await expect(page.getByRole('button', { name: renderer, exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('/1 EVENTS')).toBeVisible();
    await page.getByRole('button', { name: 'Step', exact: true }).click();
    await expect(page.getByText('/2 EVENTS')).toBeVisible();
    await page.screenshot({ path: info.outputPath('run.png'), fullPage: true });
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await page.getByRole('button', { name: 'EDIT', exact: true }).click();
    await page.getByRole('button', { name: 'Add state' }).click();
    const node = page.getByRole('button', { name: 'Inspect state q0' });
    await expect(node).toBeVisible();
    const circle = node.locator('circle').first();
    const before = Number(await circle.getAttribute('cx'));
    const bounds = await circle.boundingBox();
    if (!bounds) throw new Error('Node not visible');
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width / 2 + 25, bounds.y + bounds.height / 2 + 10, { steps: 8 });
    await page.mouse.up();
    expect(Number(await circle.getAttribute('cx'))).not.toBe(before);
    await page.getByRole('combobox', { name: 'Transition read' }).selectOption('1');
    await page.screenshot({ path: info.outputPath('editor.png'), fullPage: true });
    await page.getByRole('button', { name: 'Digital', exact: true }).click();
    await expect(node).toBeVisible();
    expect(errors).toEqual([]);
  });
}
