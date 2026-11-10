import { expect, test } from '@playwright/test';

test('binary increment: step, reset, play and CRT switch preserve runtime', async ({ page }, info) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Turin.' })).toBeVisible();
  await page.getByRole('button', { name: 'Step' }).click();
  await expect(page.getByText('/1 EVENTS')).toBeVisible();
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.getByText('/0 EVENTS')).toBeVisible();
  await page.getByRole('slider', { name: 'Speed' }).focus();
  await page.keyboard.press('End');
  await expect(page.getByRole('slider', { name: 'Speed' })).toHaveValue('12');
  await page.getByRole('button', { name: 'Play' }).click();
  await expect(page.locator('.status-chip')).toHaveText('ACCEPTED');
  await expect(page.locator('.log-final')).toContainText('OUTPUT 1100');
  await page.getByRole('combobox', { name: 'Hardware theme' }).selectOption('ice');
  await expect(page.getByText('/8 EVENTS')).toBeVisible();
  await expect(page.locator('img.crt-hardware')).toHaveJSProperty('complete', true);
  expect(await page.locator('img.crt-hardware').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.screenshot({ path: info.outputPath('binary-ice-accepted.png'), fullPage: true });
});

test('editor: create, connect and run a real machine', async ({ page }, info) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'EDIT', exact: true }).click();
  await page.getByRole('button', { name: 'Add state' }).click();
  await expect(page.getByRole('button', { name: 'Inspect state q0' })).toBeVisible();
  await page.getByRole('button', { name: 'Set initial' }).click();
  await page.getByRole('combobox', { name: 'Transition read' }).selectOption('1');
  await page.getByRole('combobox', { name: 'Transition write' }).selectOption('1');
  await page.getByRole('combobox', { name: 'Transition move' }).selectOption('S');
  await page.getByRole('combobox', { name: 'Transition destination' }).selectOption('accept');
  await page.getByRole('button', { name: 'Add rule' }).click();
  await expect(page.getByRole('group', { name: 'Machine facts' }).locator('strong').nth(1)).toHaveText('7');
  await page.getByRole('button', { name: 'RUN', exact: true }).click();
  await page.getByRole('textbox', { name: 'Input string' }).fill('1');
  await page.getByRole('button', { name: 'Step' }).click();
  await expect(page.locator('.status-chip')).toHaveText('ACCEPTED');
  await expect(page.locator('.log-final')).toContainText('OUTPUT 1');
  await page.screenshot({ path: info.outputPath('editor-executable-machine.png'), fullPage: true });
});

test('editor: double-click background, shift-drag connection and move node', async ({ page }, info) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'EDIT', exact: true }).click();
  await page.locator('[data-testid="graph-background"]').dblclick({ position: { x: 16, y: 16 } });
  const q0 = page.getByRole('button', { name: 'Inspect state q0' });
  await expect(q0).toBeVisible();
  const accept = page.getByRole('button', { name: 'Inspect state accept' });
  const origin = await q0.boundingBox();
  const target = await accept.boundingBox();
  if (!origin || !target) throw new Error('Cannot locate diagram nodes for pointer test');
  await page.keyboard.down('Shift');
  await page.mouse.move(origin.x + origin.width / 2, origin.y + origin.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 9 });
  await page.mouse.up();
  await page.keyboard.up('Shift');
  await expect(page.getByRole('group', { name: 'Machine facts' }).locator('strong').nth(1)).toHaveText('7');

  const before = Number(await q0.locator('circle').first().getAttribute('cx'));
  const nodeBounds = await q0.boundingBox();
  if (!nodeBounds) throw new Error('Cannot locate node for drag test');
  await page.mouse.move(nodeBounds.x + nodeBounds.width / 2, nodeBounds.y + nodeBounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(nodeBounds.x + nodeBounds.width / 2 + 35, nodeBounds.y + nodeBounds.height / 2 + 12, { steps: 6 });
  await page.mouse.up();
  const after = Number(await q0.locator('circle').first().getAttribute('cx'));
  expect(after).not.toBe(before);
  await page.screenshot({ path: info.outputPath('editor-drag-and-connect.png'), fullPage: true });
});

test('editor: duplicate transition is rejected before changing the machine', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'EDIT', exact: true }).click();
  await page.getByRole('combobox', { name: 'Transition read' }).selectOption('1');
  await page.getByRole('button', { name: 'Add rule' }).click();
  await expect(page.getByRole('alert')).toContainText(/duplicate transition/i);
  await expect(page.getByRole('group', { name: 'Machine facts' }).locator('strong').nth(1)).toHaveText('6');
});

test('mobile Paper CRT keeps tape and controls in viewport', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Hardware theme' }).selectOption('paper');
  await expect(page.locator('img.crt-hardware')).toHaveJSProperty('complete', true);
  expect(await page.locator('img.crt-hardware').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const widths = await page.evaluate(() => ({ viewport: innerWidth, body: document.documentElement.scrollWidth }));
  expect(widths.body).toBeLessThanOrEqual(widths.viewport);
  await expect(page.getByRole('button', { name: 'Step' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Tape cells' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('paper-mobile.png'), fullPage: true });
});

test('editor: delete the initially selected state without losing the formal roles', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'EDIT', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Delete state' })).toBeEnabled();
  await page.getByRole('button', { name: 'Delete state' }).click();
  await expect(page.getByRole('button', { name: 'Inspect scan' })).toHaveCount(0);
  await expect(page.getByText(/reassigned initial state/i)).toBeVisible();
  await expect(page.getByRole('group', { name: 'Machine facts' }).locator('strong').first()).toHaveText('3');
});

test('Empty preset: start from no transitions, edit and execute a new rule', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Preset' }).selectOption('empty');
  await expect(page.getByRole('group', { name: 'Machine facts' }).locator('strong').nth(1)).toHaveText('0');
  await page.getByRole('combobox', { name: 'Transition read' }).selectOption('1');
  await page.getByRole('combobox', { name: 'Transition destination' }).selectOption('accept');
  await page.getByRole('button', { name: 'Add rule' }).click();
  await page.getByRole('button', { name: 'RUN', exact: true }).click();
  await page.getByRole('textbox', { name: 'Input string' }).fill('1');
  await page.getByRole('button', { name: 'Step' }).click();
  await expect(page.locator('.status-chip')).toHaveText('ACCEPTED');
});

test('editor: select nodes on graph, rename, delete with keyboard, and change formal roles', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'EDIT', exact: true }).click();
  await page.getByRole('button', { name: 'Inspect state carry' }).click();
  await expect(page.locator('.state-name')).toHaveText('carry');
  await expect(page.getByRole('button', { name: 'Delete state' })).toBeEnabled();
  await page.getByRole('button', { name: 'Inspect state carry' }).focus();
  await page.keyboard.press('Delete');
  await expect(page.getByRole('button', { name: 'Inspect carry' })).toHaveCount(0);

  await page.getByRole('combobox', { name: 'Preset' }).selectOption('empty');
  await page.getByRole('button', { name: 'Add state' }).click();
  await page.getByRole('textbox', { name: 'State identifier' }).fill('work');
  await page.getByRole('button', { name: 'Rename state' }).click();
  await expect(page.getByRole('button', { name: 'Inspect work' })).toBeVisible();
  await page.getByRole('button', { name: 'Set initial' }).click();
  await page.getByRole('button', { name: 'Inspect q0' }).click();
  await page.getByRole('button', { name: 'Set accept' }).click();
  await page.getByRole('button', { name: 'Inspect accept' }).click();
  await page.getByRole('button', { name: 'Set reject' }).click();
  await expect(page.locator('.state-kind')).toHaveText('REJECT STATE');
});

test('editor: edit and delete a transition through inspector', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Preset' }).selectOption('empty');
  await page.getByRole('combobox', { name: 'Transition read' }).selectOption('1');
  await page.getByRole('combobox', { name: 'Transition write' }).selectOption('1');
  await page.getByRole('combobox', { name: 'Transition destination' }).selectOption('accept');
  await page.getByRole('button', { name: 'Add rule' }).click();
  await page.getByRole('button', { name: 'Edit rule q0 1' }).click();
  await page.getByRole('combobox', { name: 'Transition write' }).selectOption('0');
  await page.getByRole('button', { name: 'Save rule' }).click();
  await page.getByRole('button', { name: 'RUN', exact: true }).click();
  await page.getByRole('textbox', { name: 'Input string' }).fill('1');
  await page.getByRole('button', { name: 'Step' }).click();
  await expect(page.locator('.log-final')).toContainText('OUTPUT 0');
  await page.getByRole('button', { name: 'EDIT', exact: true }).click();
  await page.getByRole('button', { name: 'Delete rule q0 1' }).click();
  await expect(page.getByRole('group', { name: 'Machine facts' }).locator('strong').nth(1)).toHaveText('0');
});
