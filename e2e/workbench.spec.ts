import { expect, test } from '@playwright/test';

test('Figma workbench shares input, transitions, trace and execution', async ({page}, info) => {
  await page.goto('/workbench.html');
  await expect(page.getByRole('heading',{name:'Binary increment',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Step',exact:true}).click();
  await expect(page.getByRole('button',{name:'Execution trace / 1 events'})).toBeVisible();
  await page.getByRole('tab',{name:'02 / Transition table'}).click();
  await expect(page.locator('tr.applied')).toContainText('scan');
  await page.getByRole('tab',{name:'03 / Machine input'}).click();
  await expect(page.getByRole('textbox',{name:'Input string'})).toBeDisabled();
  await page.getByRole('button',{name:'Reset',exact:true}).click();
  await page.getByRole('textbox',{name:'Input string'}).fill('1011');
  await page.getByRole('button',{name:'Step',exact:true}).click();
  await page.getByRole('button',{name:'Open configuration'}).click();
  await page.getByRole('combobox',{name:'Display mode'}).selectOption('authentic');
  await page.getByRole('button',{name:'Back to machine'}).click();
  await expect(page.getByRole('button',{name:'Execution trace / 1 events'})).toBeVisible();
  await page.getByRole('tab',{name:'01 / State graph'}).click();
  await page.getByRole('button',{name:'Step',exact:true}).click();
  await expect(page.getByRole('button',{name:'Execution trace / 2 events'})).toBeVisible();
  await page.screenshot({path:info.outputPath('authentic-workbench.png'),fullPage:true});
  await page.getByRole('button',{name:'Execution trace / 2 events'}).click();
  await expect(page.locator('tbody tr')).toHaveCount(2);
  await page.getByRole('button',{name:/Library/}).click();
  await expect(page.getByRole('heading',{name:'Machine library'})).toBeVisible();
  await page.locator('article').filter({hasText:'Busy Beaver'}).getByRole('button',{name:'Open machine'}).click();
  for (let i=0;i<6;i++) await page.getByRole('button',{name:'Step',exact:true}).click();
  await expect(page.locator('.log-final')).toContainText('ACCEPTED / OUTPUT 1111');
});

test('Figma workbench loads an empty machine and edits real transitions', async ({page},info)=>{
  await page.goto('/workbench.html');
  await page.getByRole('button',{name:'New machine',exact:true}).click();
  await expect(page.getByText('[ 3 NODES / 0 RULES ]')).toBeVisible();
  await page.getByRole('combobox',{name:'Transition read'}).selectOption('_');
  await page.getByRole('combobox',{name:'Transition write'}).selectOption('1');
  await page.getByRole('combobox',{name:'Transition destination'}).selectOption('accept');
  await page.getByRole('button',{name:'Add rule',exact:true}).click();
  await expect(page.getByText('[ 3 NODES / 1 RULES ]')).toBeVisible();
  await page.screenshot({path:info.outputPath('workbench-editor.png'),fullPage:true});
  await page.getByRole('button',{name:'Done editing'}).click();
  await page.getByRole('button',{name:'Step',exact:true}).click();
  await expect(page.locator('.log-final')).toContainText('ACCEPTED / OUTPUT 1');
});

test('compact desktop workbench fits viewport and persists CRT intensity', async ({page},info) => {
  await page.setViewportSize({width:1440,height:680});
  await page.goto('/workbench.html');
  await expect(page.getByRole('button',{name:'Step',exact:true})).toBeVisible();
  async function fitsViewport() {
    const bounds = await page.evaluate(()=>({height:innerHeight,width:innerWidth,docHeight:document.documentElement.scrollHeight,docWidth:document.documentElement.scrollWidth,deck:document.querySelector('.execution-deck')!.getBoundingClientRect().bottom,graph:document.querySelector('.graph-viewport')?.getBoundingClientRect().height}));
    expect(bounds.docHeight).toBeLessThanOrEqual(bounds.height+1);
    expect(bounds.docWidth).toBeLessThanOrEqual(bounds.width+1);
    expect(bounds.deck).toBeLessThanOrEqual(bounds.height+1);
    if(bounds.graph!==undefined) expect(bounds.graph).toBeGreaterThan(130);
  }
  await fitsViewport();
  await page.screenshot({path:info.outputPath('compact-680.png')});
  await page.getByRole('button',{name:'Step',exact:true}).click();
  await page.getByRole('button',{name:'Open configuration'}).click();
  await page.getByRole('combobox',{name:'Display mode'}).selectOption('authentic');
  const slider = page.getByRole('slider',{name:'CRT intensity'});
  await slider.fill('0');
  await expect(page.locator('.workbench-root')).toHaveAttribute('data-crt-intensity','0');
  await expect(page.locator('.workbench-root')).toHaveCSS('filter','none');
  await slider.fill('35');
  await expect(page.locator('.workbench-root')).toHaveAttribute('data-crt-intensity','35');
  await page.screenshot({path:info.outputPath('crt-intensity-settings.png')});
  await page.getByRole('button',{name:'Back to machine'}).click();
  await expect(page.getByRole('button',{name:'Execution trace / 1 events'})).toBeVisible();
  await fitsViewport();
  await page.reload();
  await expect(page.locator('.workbench-root')).toHaveAttribute('data-crt-intensity','35');
  await page.getByRole('button',{name:'Open configuration'}).click();
  await expect(slider).toHaveValue('35');
  await page.getByRole('combobox',{name:'Display mode'}).selectOption('digital');
  await expect(slider).toBeDisabled();
  await expect(page.locator('.workbench-root')).toHaveCSS('filter','none');
  await page.getByRole('combobox',{name:'Display mode'}).selectOption('clean');
  await expect(slider).toHaveValue('35');
  await page.getByRole('button',{name:'Back to machine'}).click();
  await page.getByRole('button',{name:'Edit machine',exact:false}).click();
  await fitsViewport();
  await page.screenshot({path:info.outputPath('compact-editor.png')});
});
