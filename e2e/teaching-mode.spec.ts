import { expect, test, type Page } from '@playwright/test';

async function openWorkbench(page: Page) {
  await page.goto('/workbench.html');
  await page.getByRole('button', { name: 'Skip startup / Esc' }).click({ timeout: 1_000 }).catch(() => undefined);
}

test('Teaching Mode projects each phase and records one formal transition', async ({ page }, info) => {
  await openWorkbench(page);
  const step = page.getByRole('button', { name: 'Step', exact: true });
  for (let i = 0; i < 5; i++) await step.click();

  await page.getByRole('button', { name: 'Teaching Mode' }).click();
  const phase = page.getByRole('region', { name: 'Transition phases' }).locator('[aria-current="step"]');
  const next = page.getByRole('button', { name: 'Next phase' });
  const tape = page.getByRole('group', { name: 'Tape cells' });
  const events = page.getByRole('button', { name: 'Execution trace / 5 events' });

  await next.click();
  await expect(phase).toHaveText('READ');
  await expect(tape.getByLabel('Cell 3: 1, head')).toBeVisible();

  await next.click();
  await expect(phase).toHaveText('ROUTE');
  await expect(page.locator('.graph-edge.applied-edge')).toBeVisible();

  await next.click();
  await expect(phase).toHaveText('WRITE');
  await expect(tape.getByLabel('Cell 3: 0, head')).toBeVisible();
  await expect(events).toBeVisible();

  await next.click();
  await expect(phase).toHaveText('MOVE');
  await expect(tape.getByLabel('Cell 2: 1, head')).toBeVisible();
  await expect(events).toBeVisible();
  await page.screenshot({ path: info.outputPath('teaching-move.png') });

  await next.click();
  await expect(phase).toHaveText('STATE');
  await expect(page.getByRole('button', { name: 'Execution trace / 6 events' })).toBeVisible();

  await next.click();
  await page.getByRole('button', { name: 'Cancel phases' }).click();
  await expect(phase).toHaveCount(0);
  await expect(tape.getByLabel('Cell 2: 1, head')).toBeVisible();

  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(phase).toHaveText('READ');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(phase).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Execution trace / 6 events' })).toBeVisible();
});

test('Teaching Mode auto-play respects Nmax and reset clears the pending phase', async ({ page }) => {
  await openWorkbench(page);
  await page.getByRole('spinbutton', { name: 'Maximum steps' }).fill('1');
  await page.getByRole('button', { name: 'Teaching Mode' }).click();
  const phase = page.getByRole('region', { name: 'Transition phases' }).locator('[aria-current="step"]');
  await page.getByRole('button', { name: 'Next phase' }).click();
  await expect(phase).toHaveText('READ');
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(phase).toHaveCount(0);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(phase).toHaveText('STATE');
  await expect(page.locator('.log-final')).toContainText('STEP-LIMIT');
  await expect(page.getByRole('button', { name: 'Execution trace / 1 events' })).toBeVisible();
});
