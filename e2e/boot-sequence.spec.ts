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

test('workbench reveals start after natural boot completion', async ({ page }, info) => {
  await page.goto('/workbench.html');
  await expect(page.getByRole('dialog', {name:/tur-in/})).toBeVisible();
  await page.evaluate(() => {
    const starts: {name:string; duringBoot:boolean}[] = [];
    Object.assign(window, {revealStarts:starts});
    document.addEventListener('animationstart', event => {
      if (['panel-directional-wipe','graph-node-assembly','tape-cell-assembly'].includes(event.animationName)) {
        starts.push({name:event.animationName,duringBoot:document.querySelector('[data-booting]') !== null});
      }
    });
  });
  await expect(page.getByRole('dialog', {name:/tur-in/})).toHaveCount(0, {timeout:12_000});
  await expect.poll(() => page.evaluate(() =>
    (window as Window & {revealStarts:{name:string;duringBoot:boolean}[]}).revealStarts
      .map(start => start.name)
  )).toEqual(expect.arrayContaining(['panel-directional-wipe','graph-node-assembly','tape-cell-assembly']));
  const starts = await page.evaluate(() => (window as Window & {revealStarts:{name:string;duringBoot:boolean}[]}).revealStarts);
  expect(starts.every(start => !start.duringBoot)).toBe(true);
  await page.screenshot({path:info.outputPath('post-boot-reveal.png')});
});

test('reduced motion completes boot without hiding graph or tape cells', async ({ page }) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/workbench.html');
  await expect(page.getByRole('dialog', {name:/tur-in/})).toHaveCount(0);
  await expect(page.locator('.machine-diagram .diagram-node').first()).toHaveCSS('opacity','1');
  await expect(page.locator('.live-cell.is-head')).toHaveCSS('opacity','1');
  await expect(page.locator('.graph-panel')).toHaveCSS('opacity','1');
  expect(await page.locator('.graph-panel').evaluate(element => getComputedStyle(element,'::after').content)).toBe('none');
  await page.getByRole('combobox',{name:'Preset'}).selectOption('busy-beaver-2');
  await page.getByRole('button',{name:'Step',exact:true}).click();
  const tape = page.getByRole('group',{name:'Tape cells'});
  await expect(tape.locator('[data-cell-index="0"] strong')).toHaveText('1');
  await expect(tape).not.toHaveAttribute('data-motion', /write|prepare|moving|settle/);
});
