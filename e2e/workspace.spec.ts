import { expect, test, type Page } from '@playwright/test';

async function openWorkbench(page: Page) {
  await page.goto('/workbench.html');
  await page.getByRole('button', { name: 'Skip startup / Esc' }).click({ timeout: 1_000 }).catch(() => undefined);
}

test.beforeEach(async ({page})=>{
  await page.addInitScript(()=>localStorage.setItem('turin.display.v1',JSON.stringify({mode:'digital',intensity:65,theme:'phosphor'})));
});
const saved = (page:import('@playwright/test').Page) => expect(page.locator('.side-status [role=status]')).toHaveText('Saved locally');

test('workspace saves edited copies and restores the selected machine, input and configuration', async ({page},info)=>{
  await openWorkbench(page);
  await page.getByRole('button',{name:/Edit machine/}).click();
  await page.getByRole('button',{name:'Add state',exact:true}).click();
  await expect(page.getByText('[ 5 NODES / 6 RULES ]')).toBeVisible();
  await page.getByRole('button',{name:'Done editing'}).click();
  await page.getByRole('tab',{name:'03 / Machine input'}).click();
  await page.getByRole('textbox',{name:'Input string'}).fill('111');
  await page.getByRole('spinbutton',{name:'Maximum steps'}).fill('250');
  await page.getByRole('slider',{name:'Speed',exact:true}).fill('7');
  await saved(page);
  await page.reload();
  await expect(page.getByText('[ 5 NODES / 6 RULES ]')).toBeVisible();
  await expect(page.getByRole('spinbutton',{name:'Maximum steps'})).toHaveValue('250');
  await expect(page.getByRole('slider',{name:'Speed',exact:true})).toHaveValue('7');
  await page.getByRole('tab',{name:'03 / Machine input'}).click();
  await expect(page.getByRole('textbox',{name:'Input string'})).toHaveValue('111');
  await page.getByRole('button',{name:/^Library/}).click();
  await expect(page.getByRole('heading',{name:'YOUR MACHINES / 1'})).toBeVisible();
  await expect(page.locator('article').filter({hasText:'Binary increment'})).toHaveCount(2);
  await page.locator('article').filter({hasText:'4 states · 6 rules'}).filter({hasText:'Binary increment'}).getByRole('button',{name:'Open machine'}).click();
  await expect(page.getByText('[ 4 NODES / 6 RULES ]')).toBeVisible();
  await page.getByRole('button',{name:'New machine',exact:true}).click();
  await expect(page.getByText('[ 3 NODES / 0 RULES ]')).toBeVisible();
  await saved(page);
  await page.getByRole('button',{name:/^Library/}).click();
  await expect(page.getByRole('heading',{name:'YOUR MACHINES / 2'})).toBeVisible();
  await page.screenshot({path:info.outputPath('workspace-library.png')});
  await page.locator('article').filter({hasText:'5 states · 6 rules'}).getByRole('button',{name:'Open machine'}).click();
  await expect(page.getByText('[ 5 NODES / 6 RULES ]')).toBeVisible();
  await saved(page);
});

test('history persists halted runs and their real traces across reloads', async ({page},info)=>{
  await openWorkbench(page);
  await page.getByRole('combobox',{name:'Preset'}).selectOption('busy-beaver-2');
  for(let i=0;i<6;i++) await page.getByRole('button',{name:'Step',exact:true}).click();
  await expect(page.locator('.log-final')).toContainText('ACCEPTED / OUTPUT 1111');
  await saved(page);
  await page.reload();
  await expect(page.getByRole('heading',{name:'Busy Beaver (2 states)',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Execution trace / 0 events'})).toBeVisible();
  await page.getByRole('button',{name:/^History/}).click();
  await expect(page.getByRole('heading',{name:'Saved executions / 1'})).toBeVisible();
  await page.getByRole('button',{name:'Inspect run'}).click();
  await expect(page.locator('.saved-run-detail')).toContainText('Output: 1111');
  await expect(page.locator('.saved-run-detail tbody tr')).toHaveCount(6);
  await page.screenshot({path:info.outputPath('workspace-history.png')});
});

test('blocked IndexedDB does not block simulation and explicitly warns about unsaved data',async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(window,'indexedDB',{get(){throw new Error('Storage disabled');}});});
  await openWorkbench(page);
  await expect(page.getByText('Local storage is unavailable.',{exact:false})).toBeVisible();
  await page.getByRole('button',{name:'Step',exact:true}).click();
  await expect(page.getByRole('button',{name:'Execution trace / 1 events'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Export JSON',exact:true})).toBeEnabled();
});
