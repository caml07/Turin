import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

async function openWorkbench(page: Page) {
  await page.goto('/workbench.html');
  await page.getByRole('button', { name: 'Skip startup / Esc' }).click({ timeout: 1_000 }).catch(() => undefined);
}

test('Figma workbench shares input, transitions, trace and execution', async ({page}, info) => {
  await openWorkbench(page);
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
  await openWorkbench(page);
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

test('edit inspector keeps long contents inside its scroll container', async ({page}, info) => {
  await page.setViewportSize({width:1440,height:680});
  await openWorkbench(page);
  await page.getByRole('button',{name:'Edit machine',exact:false}).click();
  const inspector = page.getByRole('complementary', {name:'State inspector'});
  async function checkScroll(mode: string) {
    const bounds = await inspector.boundingBox();
    expect(bounds).not.toBeNull();
    await page.mouse.move(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2);
    await page.mouse.wheel(0, 1600);
    await expect.poll(() => inspector.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
    const geometry = await inspector.evaluate(element => {
      const panel = element.getBoundingClientRect();
      const parent = element.parentElement!.getBoundingClientRect();
      const lastControl = element.querySelector('.rule-editor')!.getBoundingClientRect();
      const style = getComputedStyle(element);
      return {
        overflowY: style.overflowY,
        containment: style.contain,
        scrollable: element.scrollHeight > element.clientHeight,
        panelBottom: panel.bottom,
        parentBottom: parent.bottom,
        lastControlBottom: lastControl.bottom,
        protected: element.hasAttribute('data-crt-protect'),
      };
    });
    expect(geometry).toMatchObject({overflowY:'auto', containment:'paint', scrollable:true, protected:true});
    expect(geometry.panelBottom).toBeLessThanOrEqual(geometry.parentBottom + 1);
    expect(geometry.lastControlBottom).toBeLessThanOrEqual(geometry.panelBottom + 1);
    await page.locator('.graph-panel').evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished)));
    await page.screenshot({path:info.outputPath(`edit-inspector-${mode}.png`)});
  }
  await checkScroll('authentic');
  await page.getByRole('button',{name:'Open configuration'}).click();
  await page.getByRole('combobox',{name:'Display mode'}).selectOption('digital');
  await page.getByRole('button',{name:'Back to machine'}).click();
  await checkScroll('digital');
});

test('unary edit inspector remains in its pane when scrolling', async ({page}, info) => {
  await page.setViewportSize({width:1908,height:945});
  await openWorkbench(page);
  await page.getByRole('combobox',{name:'Preset'}).selectOption('unary-multiplication');
  await page.getByRole('button',{name:'Open configuration'}).click();
  await page.getByRole('combobox',{name:'Hardware theme'}).selectOption('ice');
  await page.getByRole('slider',{name:'CRT intensity'}).fill('100');
  await page.locator('.wb-advanced-crt summary').click();
  await page.locator('#crt-curvature').fill('0.15');
  await page.getByRole('button',{name:'Back to machine'}).click();
  await page.getByRole('button',{name:'Edit machine',exact:false}).click();
  await expect(page.locator('.workbench-root')).toHaveCSS('filter','none');
  const inspector = page.getByRole('complementary',{name:'State inspector'});
  await expect(inspector.getByText('findSeparator', {exact:true}).first()).toBeVisible();
  const bounds = await inspector.boundingBox();
  expect(bounds).not.toBeNull();
  await page.mouse.move(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2);
  await page.mouse.wheel(0, 1800);
  await page.mouse.move(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height - 50);
  await page.mouse.wheel(0, 1800);
  await expect.poll(() => inspector.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
  const geometry = await inspector.evaluate(element => {
    const panel = element.getBoundingClientRect();
    const pane = element.parentElement!.getBoundingClientRect();
    return {top:panel.top,bottom:panel.bottom,paneTop:pane.top,paneBottom:pane.bottom,
      scrollTop:element.scrollTop,scrollHeight:element.scrollHeight,clientHeight:element.clientHeight};
  });
  await page.screenshot({path:info.outputPath('unary-inspector-scrolled.png')});
  expect(geometry.top).toBeGreaterThanOrEqual(geometry.paneTop - 1);
  expect(geometry.bottom).toBeLessThanOrEqual(geometry.paneBottom + 1);
  expect(geometry.scrollHeight).toBeGreaterThan(geometry.clientHeight);
  expect(geometry.scrollTop).toBeGreaterThan(0);
  await page.getByRole('button',{name:'Done editing'}).click();
  await expect(page.locator('.workbench-root')).not.toHaveCSS('filter','none');
});

test('compact desktop workbench fits viewport and persists CRT intensity', async ({page},info) => {
  await page.setViewportSize({width:1440,height:680});
  await openWorkbench(page);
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
  await slider.fill('75');
  await expect(page.locator('.workbench-root')).toHaveAttribute('data-crt-intensity','75');
  await page.screenshot({path:info.outputPath('crt-intensity-settings.png')});
  await page.getByRole('button',{name:'Back to machine'}).click();
  await expect(page.getByRole('button',{name:'Execution trace / 1 events'})).toBeVisible();
  await fitsViewport();
  await page.getByRole('button',{name:'Step',exact:true}).click();
  await expect(page.getByRole('button',{name:'Execution trace / 2 events'})).toBeVisible();
  await page.screenshot({path:info.outputPath('crt-intensity-75.png')});
  await page.reload();
  await expect(page.locator('.workbench-root')).toHaveAttribute('data-crt-intensity','75');
  await page.getByRole('button',{name:'Open configuration'}).click();
  await expect(slider).toHaveValue('75');
  await page.getByRole('combobox',{name:'Display mode'}).selectOption('digital');
  await expect(slider).toBeDisabled();
  await expect(page.locator('.workbench-root')).toHaveCSS('filter','none');
  await page.getByRole('combobox',{name:'Display mode'}).selectOption('clean');
  await expect(slider).toHaveValue('75');
  await page.getByRole('button',{name:'Back to machine'}).click();
  await page.getByRole('button',{name:'Edit machine',exact:false}).click();
  await fitsViewport();
  await page.screenshot({path:info.outputPath('compact-editor.png')});
});


test('Advanced CRT edits native coefficients independently and persists them', async ({page}, info) => {
  await page.setViewportSize({width:1440,height:680});
  await page.emulateMedia({reducedMotion:'reduce'});
  await openWorkbench(page);
  await page.getByRole('button',{name:'Step',exact:true}).click();
  await page.getByRole('button',{name:'Open configuration'}).click();
  const master = page.getByRole('slider',{name:'CRT intensity'});
  await expect(master).toHaveAttribute('max','100');
  await master.fill('100');
  await page.locator('.wb-advanced-crt summary').click();
  const curvature = page.locator('#crt-curvature');
  const scanlines = page.locator('#crt-scanlines');
  const mask = page.locator('#crt-mask');
  await expect(curvature).toHaveValue('0.025');
  await scanlines.fill('0.35');
  await expect(curvature).toHaveValue('0.025');
  await expect(mask).toHaveValue('0.02');
  await expect(page.locator('div[data-crt-generated] > div').first()).toHaveCSS('opacity','0.35');
  await curvature.fill('0.06');
  await page.locator('#crt-scanlineSpacing').fill('5');
  await page.locator('#crt-grain').fill('0.04');
  await expect(page.locator('#crt-scanlines-hint')).toContainText('Applied: 0.35');
  await master.fill('50');
  await expect(page.locator('div[data-crt-generated] > div').first()).toHaveCSS('opacity','0.175');
  await expect(page.locator('#crt-scanlineSpacing')).toHaveValue('5');
  await expect(page.locator('#crt-scanlines-hint')).toContainText('Applied: 0.175');
  await page.screenshot({path:info.outputPath('advanced-crt.png')});
  await page.getByRole('button',{name:'Back to machine'}).click();
  await expect(page.getByRole('button',{name:'Execution trace / 1 events'})).toBeVisible();
  await page.getByRole('button',{name:'Step',exact:true}).click();
  await expect(page.getByRole('button',{name:'Execution trace / 2 events'})).toBeVisible();
  await page.reload();
  await page.getByRole('button',{name:'Open configuration'}).click();
  await page.locator('.wb-advanced-crt summary').click();
  await expect(curvature).toHaveValue('0.06');
  await expect(scanlines).toHaveValue('0.35');
  await expect(master).toHaveValue('50');
  await page.getByRole('combobox',{name:'Display mode'}).selectOption('clean');
  await expect(curvature).toBeDisabled();
  await page.getByRole('combobox',{name:'Display mode'}).selectOption('authentic');
  await expect(curvature).toHaveValue('0.06');
  await page.getByRole('button',{name:'Reset advanced CRT'}).click();
  await expect(curvature).toHaveValue('0.025');
  await expect(master).toHaveValue('50');
  await page.getByRole('button',{name:'Restore display defaults'}).click();
  await expect(master).toHaveValue('65');
});

test('Theory: browse the bilateral tape without moving the execution head', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('turin.display.v1', JSON.stringify({mode:'digital',intensity:65,theme:'phosphor'})));
  await openWorkbench(page);
  await page.getByRole('button',{name:'Browse tape left'}).click();
  await expect(page.locator('.tape-location')).toHaveText('VIEW @ -5');
  await expect(page.locator('[data-cell-index="-5"]')).toContainText('_');
  await expect(page.locator('.execution-heading').first()).toContainText('HEAD @ 0');
  await page.getByRole('button',{name:'Step',exact:true}).click();
  await expect(page.locator('.tape-location')).toHaveText('VIEW @ -5');
  await expect(page.locator('.execution-heading').first()).toContainText('HEAD @ 1');
  await page.getByRole('button',{name:'Follow tape head'}).click();
  await expect(page.locator('.tape-location')).toHaveText('FOLLOW HEAD');
  await expect(page.locator('[data-cell-index="1"]')).toHaveClass(/is-head/);
  await page.getByRole('button',{name:'Browse tape right'}).click();
  await expect(page.locator('.tape-location')).toHaveText('VIEW @ 6');
  await page.getByRole('button',{name:'Reset',exact:true}).click();
  await expect(page.locator('.tape-location')).toHaveText('FOLLOW HEAD');
  await expect(page.locator('[data-cell-index="0"]')).toHaveClass(/is-head/);
});

test('tape writes under the head, then slides to the next position', async ({page}, info) => {
  await page.addInitScript(() => localStorage.setItem('turin.display.v1', JSON.stringify({mode:'digital',intensity:65,theme:'phosphor'})));
  await openWorkbench(page);
  await page.getByRole('combobox',{name:'Preset'}).selectOption('busy-beaver-2');
  const tape = page.getByRole('group',{name:'Tape cells'});
  await expect(tape.locator('[data-cell-index="0"] strong')).toHaveText('_');
  await tape.evaluate(element => {
    const samples: {phase:string|null;symbol:string|null;head:string|null;x:number;duration:string}[] = [];
    const transitions: string[] = [];
    Object.assign(window,{tapeMotionSamples:samples,tapeTransitions:transitions});
    const track = element.querySelector('.live-tape-track')!;
    track.addEventListener('transitionrun', event => {
      if (event.target === track) transitions.push((event as TransitionEvent).propertyName);
    });
    new MutationObserver(() => samples.push({
      phase:element.getAttribute('data-motion'),
      symbol:element.querySelector('[data-cell-index="0"] strong')?.textContent ?? null,
      head:element.querySelector('.live-cell.is-head')?.getAttribute('data-cell-index') ?? null,
      x:element.querySelector('[data-cell-index="1"]')?.getBoundingClientRect().x ?? 0,
      duration:getComputedStyle(track).transitionDuration,
    })).observe(element,{attributes:true,attributeFilter:['data-motion']});
  });
  await page.getByRole('button',{name:'Step',exact:true}).click();
  // Observe the full transition instead of polling a transient 260ms phase from Node.
  await expect(tape.locator('[data-cell-index="1"]')).toHaveClass(/is-head/);
  await expect(tape).not.toHaveAttribute('data-motion', /write|prepare|moving|settle/);
  await expect(tape.locator('[data-cell-index="0"] strong')).toHaveText('1');
  await expect(tape.locator('[data-cell-index="1"]')).toHaveClass(/is-head/);
  await expect(page.getByRole('button',{name:'Execution trace / 1 events'})).toBeVisible();
  const samples = await page.evaluate(() =>
    (window as Window & {tapeMotionSamples:{phase:string|null;symbol:string|null;head:string|null;x:number;duration:string}[]}).tapeMotionSamples);
  const written = samples.find(sample => sample.phase === 'write');
  const moving = samples.find(sample => sample.phase === 'moving');
  const settled = samples.find(sample => sample.phase === 'settle');
  expect(written).toMatchObject({symbol:'1',head:'0'});
  expect(moving).toMatchObject({symbol:'1',head:'0',duration:'0.26s'});
  expect(await page.evaluate(() => (window as Window & {tapeTransitions:string[]}).tapeTransitions)).toContain('transform');
  expect(settled).toMatchObject({symbol:'1',head:'1'});
  expect(moving!.x).toBeGreaterThan(settled!.x);
  await page.screenshot({path:info.outputPath('tape-written.png')});
});

test('Theory: real-time complete trace, playback and all three presets', async ({page},info) => {
  await page.addInitScript(() => localStorage.setItem('turin.display.v1', JSON.stringify({mode:'digital',intensity:65,theme:'phosphor'})));
  await openWorkbench(page);
  const preset = page.getByRole('combobox',{name:'Preset'});
  const step = page.getByRole('button',{name:'Step',exact:true});
  for(let i=0;i<8;i++) await step.click();
  await expect(page.locator('.log-final')).toContainText('ACCEPTED / OUTPUT 1100');
  await preset.selectOption('busy-beaver-2');
  for(let i=0;i<6;i++) await step.click();
  await expect(page.locator('.log-final')).toContainText('ACCEPTED / OUTPUT 1111');
  await preset.selectOption('unary-multiplication');
  await page.getByRole('slider',{name:'Speed',exact:true}).fill('12');
  await page.getByRole('button',{name:'Play',exact:true}).click();
  await page.getByRole('tab',{name:'04 / Execution trace'}).click();
  await expect(page.getByRole('button',{name:'Pause',exact:true})).toBeEnabled();
  await expect(page.locator('.trace-rows tbody tr')).not.toHaveCount(0);
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  const before = await page.locator('.trace-toolbar [role=status]').innerText();
  await page.waitForTimeout(350);
  await expect(page.locator('.trace-toolbar [role=status]')).toHaveText(before);
  await page.getByRole('button',{name:'Play',exact:true}).click();
  await expect(page.locator('.log-final')).toContainText('ACCEPTED / OUTPUT 111111',{timeout:25000});
  await expect(page.locator('.trace-toolbar [role=status]')).toContainText('STEP 145');
  await expect(page.locator('.trace-rows tbody tr')).toHaveCount(45);
  await page.getByRole('button',{name:'Previous trace page'}).click();
  await expect(page.locator('.trace-rows tbody tr')).toHaveCount(100);
  await expect(page.locator('.trace-rows tbody tr').last()).toContainText('1');
  await page.getByRole('button',{name:'Latest',exact:true}).click();
  await expect(page.locator('.trace-rows tbody tr').first()).toContainText('145');
  await page.screenshot({path:info.outputPath('theory-trace-multiplication.png')});
});

test('Theory: JSON validation, undefined transitions and Nmax in the workbench', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('turin.display.v1', JSON.stringify({mode:'digital',intensity:65,theme:'phosphor'})));
  await openWorkbench(page);
  const file = page.getByLabel('Machine JSON file');
  const load = (name:string,contents:string) => file.setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(contents)});
  await load('bad.json','{');
  await expect(page.getByRole('alert')).toContainText('Invalid JSON');
  await expect(page.getByRole('heading',{name:'Binary increment',exact:true})).toBeVisible();
  const machine={name:'Loop test',states:['q0','qa','qr'],inputAlphabet:['1'],tapeAlphabet:['1','_'],blank:'_',initialState:'q0',acceptState:'qa',rejectState:'qr',input:'1',transitions:[{from:'q0',read:'1',to:'q0',write:'1',move:'S'}]};
  await load('duplicate.json',JSON.stringify({...machine,transitions:[...machine.transitions,...machine.transitions]}));
  await expect(page.getByRole('alert')).toContainText('Duplicate transition');
  await load('loop.json',JSON.stringify(machine));
  await expect(page.getByRole('heading',{name:'Loop test',exact:true})).toBeVisible();
  await page.getByRole('tab',{name:'03 / Machine input'}).click();
  await page.getByRole('textbox',{name:'Input string'}).fill('2');
  await expect(page.getByRole('alert')).toContainText('not in input alphabet');
  await expect(page.getByRole('button',{name:'Step',exact:true})).toBeDisabled();
  await page.getByRole('textbox',{name:'Input string'}).fill('1');
  await page.getByRole('spinbutton',{name:'Maximum steps'}).fill('3');
  for(let i=0;i<3;i++) await page.getByRole('button',{name:'Step',exact:true}).click();
  await expect(page.locator('.log-final')).toContainText('STEP-LIMIT');
  await expect(page.getByRole('button',{name:'Step',exact:true})).toBeDisabled();
  await load('undefined.json',JSON.stringify({...machine,name:'No rule test',transitions:[]}));
  await page.getByRole('button',{name:'Step',exact:true}).click();
  await expect(page.locator('.log-final')).toContainText('UNDEFINED');
  await expect(page.locator('.inspector-note')).toContainText('No transition');
  await expect(page.getByRole('button',{name:'Execution trace / 0 events'})).toBeVisible();
});


test('Theory: export a reusable machine definition even with invalid runtime input', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('turin.display.v1', JSON.stringify({mode:'digital',intensity:65,theme:'phosphor'})));
  await openWorkbench(page);
  await page.getByRole('tab',{name:'03 / Machine input'}).click();
  const input = page.getByRole('textbox',{name:'Input string'});
  await input.fill('111');
  const exportMachine = async () => {
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button',{name:'Export JSON',exact:true}).click()]);
    return JSON.parse(await readFile((await download.path())!, 'utf8'));
  };
  const valid = await exportMachine();
  expect(valid.input).toBe('111');
  await input.fill('2');
  const invalid = await exportMachine();
  expect(invalid).not.toHaveProperty('input');
  expect(invalid.transitions).toEqual(valid.transitions);
  await page.getByLabel('Machine JSON file').setInputFiles({name:'exported.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(valid))});
  await page.getByRole('tab',{name:'03 / Machine input'}).click();
  await expect(input).toHaveValue('111');
  await expect(page.getByRole('button',{name:'Step',exact:true})).toBeEnabled();
});
