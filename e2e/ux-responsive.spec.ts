import { test, expect } from '@playwright/test';

for (const width of [320,390]) {
  test(`compact workbench at ${width}px: navigation, simulation and no page overflow`, async ({page},info) => {
    await page.setViewportSize({width,height:844});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.addInitScript(()=>localStorage.setItem('turin.display.v1', JSON.stringify({mode:'digital',theme:'phosphor'})));
    await page.goto('/workbench.html');
    await expect(page.getByRole('button',{name:'Open menu'})).toBeVisible();
    await expect(page.getByRole('heading',{name:'Binary increment'})).toBeInViewport();
    const noOverflow = async () => expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await noOverflow();
    await page.getByRole('tab',{name:/Transition table/}).click();
    await noOverflow();
    await page.getByRole('tab',{name:/Machine input/}).click();
    await noOverflow();
    await page.getByRole('tab',{name:/State graph/}).click();
    await page.getByRole('button',{name:'Step',exact:true}).click();
    await expect(page.getByRole('button',{name:'Execution trace / 1 events'})).toBeVisible();
    await page.getByRole('button',{name:'Open menu'}).click();
    await page.getByRole('button',{name:/Library/}).click();
    await expect(page.getByRole('heading',{name:'Machine library'})).toBeVisible();
    await expect(page.getByRole('button',{name:'Open menu'})).toBeVisible();
    await noOverflow();
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button',{name:'Import JSON'}).click();
    await (await chooser).setFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
    await expect(page.getByRole('alert')).toBeVisible();
    await page.getByRole('button',{name:'Open configuration'}).click();
    await expect(page.getByRole('heading',{name:'Configuration'})).toBeVisible();
    await page.getByText('Advanced CRT',{exact:false}).first().click();
    await noOverflow();
    await page.screenshot({path:info.outputPath('mobile-settings.png'),fullPage:true});
  });
}

test('workbench tabs are operable with arrow keys, Home and End', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/workbench.html');
  const graph = page.getByRole('tab',{name:/State graph/});
  await graph.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab',{name:/Transition table/})).toBeFocused();
  await expect(page.getByRole('tabpanel')).toHaveAccessibleName(/Transition table/);
  await page.keyboard.press('End');
  await expect(page.getByRole('tab',{name:/Execution trace/})).toBeFocused();
  await page.keyboard.press('Home');
  await expect(graph).toBeFocused();
  await expect(graph).toHaveAttribute('aria-selected','true');
});
