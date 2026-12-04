import { test, expect } from '@playwright/test';

test('audition plays only on request and remembers chosen samples', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(()=>{
    const played:string[]=[];
    Object.assign(window,{played});
    const original=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){played.push(this.src);return original.call(this);};
  });
  await page.goto('/workbench.html');
  await page.getByRole('button',{name:'Open configuration'}).click();
  await expect(page.getByRole('heading',{name:'Sound audition'})).toBeVisible();
  const played=()=>page.evaluate(()=>(window as Window&{played:string[]}).played);
  expect(await played()).toEqual([]);
  await page.getByLabel('Tape movement',{exact:true}).selectOption('card-place-2.ogg');
  expect(await played()).toEqual([]);
  const audioResponse=page.waitForResponse(r=>r.url().endsWith('/sound-preview/card-place-2.ogg')&&r.ok());
  await page.getByRole('button',{name:'Preview Tape movement'}).click();
  await audioResponse;
  expect(await played()).toHaveLength(1);
  await page.getByRole('button',{name:'Stop preview'}).click();
  await expect(page.getByText('Preview stopped.',{exact:true})).toBeVisible();
  await page.reload();
  await page.getByRole('button',{name:'Open configuration'}).click();
  await expect(page.getByLabel('Tape movement',{exact:true})).toHaveValue('card-place-2.ogg');
  expect(await played()).toEqual([]);
});
