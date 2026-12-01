import { useRef, useState } from 'react';
import { parseMachine, readCell, snapshotTape, tapeCells } from '@turin/core';
import { useMachineSession, presets, themes, type Theme } from './useMachineSession';
import { SessionInspector } from './SessionInspector';
import { StateGraph } from './StateGraph';
import { createCRT, type CRTInstance } from '../lab/vendor/crt-effect/crt-effect.js';
import { useMountEffect } from './hooks';
import { crtOptions, defaultDisplay, readDisplayPreferences, saveDisplayPreferences, type Display, type DisplayPreferences } from './displayPreferences';

type View = 'machine' | 'library' | 'history' | 'settings';
type Tab = 'graph' | 'table' | 'input';
const A = '/figma-turin';
const starterMachines = Object.entries(presets).filter(([id]) => id !== 'empty').map(([id, value]) => ({ id, machine: parseMachine(value) }));
const navItems = [
  { id: 'machine', label: 'Machine', icon: '4a920.svg' },
  { id: 'library', label: 'Library', icon: '7a25e.svg' },
  { id: 'history', label: 'History', icon: 'f69bd.svg' },
  { id: 'settings', label: 'Settings', icon: '7177d.svg' },
] as const;

export function Workbench() {
  const s = useMachineSession();
  const { machine, runtime, mode, session, playing, selected, input, canChange, canExecute, error } = s;
  const [view, setView] = useState<View>('machine');
  const [tab, setTab] = useState<Tab>('graph');
  const [collapsed, setCollapsed] = useState(false);
  const [preferences, setPreferences] = useState(readDisplayPreferences);
  const display = preferences.mode;
  const surface = useRef<HTMLDivElement>(null);
  const crt = useRef<CRTInstance | null>(null);
  useMountEffect(() => {
    const instance = createCRT(surface.current!, crtOptions(preferences));
    crt.current = instance;
    return () => { instance.destroy(); crt.current = null; };
  });
  function changeDisplay(next: DisplayPreferences) {
    const options = crtOptions(next);
    crt.current?.update(options);
    crt.current?.setEnabled(Boolean(options.enabled));
    setPreferences(next);
    saveDisplayPreferences(next);
  }
  function load(id: string) { s.loadMachine(presets[id], id); setView('machine'); setTab('graph'); }
  function enterEdit() { s.reset(); s.setMode('EDIT'); setView('machine'); setTab('graph'); }
  function navigate(next: View) { s.pause(); setView(next); }
  function changeSpeed(value: number) { s.setSpeed(value); if (playing) { s.pause(); s.timerRef.current = setInterval(s.advance, Math.round(1000 / value)); s.setPlaying(true); } }
  const nextRule = machine.transitions.find(t => t.from === runtime.state && t.read === readCell(runtime, runtime.head, machine.blank));
  const last = session.trace.at(-1);
  const filename = s.presetId === 'custom' ? `${machine.name}.json` : `${s.presetId}.json`;
  return <div className="app workbench-root" data-theme={preferences.theme} ref={surface} data-display={display} data-crt-intensity={preferences.intensity}>
    <main className="app-shell">
      <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <button className="collapse-button" aria-label={collapsed ? 'Open menu' : 'Collapse menu'} aria-expanded={!collapsed} onClick={() => setCollapsed(v => !v)}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M9 4v16"/><path className="collapse-arrow" d={collapsed ? 'm13 9 3 3-3 3' : 'm16 9-3 3 3 3'}/></svg></button>
        <div className="rail-mark">TM</div>
        <div className="sidebar-content" inert={collapsed}>
          <section className="side-section"><p className="eyebrow">WORKSPACE</p><div className="selector workspace-selector"><span className="workspace-emblem"><img src={`${A}/fdb7f.svg`} alt=""/></span><span className="selector-copy"><strong>Workspace 01</strong><small>Personal workspace</small></span></div></section>
          <nav className="side-nav" aria-label="Workspace">{navItems.map(item => <button className={view === item.id ? 'active' : ''} aria-current={view === item.id ? 'page' : undefined} key={item.id} onClick={() => navigate(item.id)}><img src={`${A}/${item.icon}`} alt=""/><span>{item.label}</span><small>{item.id === 'machine' ? '01' : item.id === 'library' ? '03' : item.id === 'history' ? String(session.trace.length).padStart(2,'0') : ''}</small></button>)}</nav>
          <div className="divider"/>
          <section className="side-section machines"><p className="eyebrow">STARTER MACHINES</p><label className="machine-selector selector"><img src={`${A}/fe78e.svg`} alt=""/><select aria-label="Preset" value={s.presetId} onChange={e => load(e.target.value)}>{starterMachines.map(({id}) => <option key={id} value={id}>{id}.json</option>)}{s.presetId === 'empty' && <option value="empty">empty.json</option>}{s.presetId === 'custom' && <option value="custom">{filename}</option>}</select></label>
            <button className="edit-machine" onClick={enterEdit}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l11-11-4-4L4 16z"/><path d="m13.5 6.5 4 4M4 16l4 4"/></svg><span>Edit machine</span><small>OPEN</small></button>
            <button className="new-machine" onClick={() => load('empty')}><img src={`${A}/6ac29.svg`} alt=""/><span>New machine</span></button>
            <button className="new-machine" onClick={() => { s.pause(); s.fileRef.current?.click(); }}><img src={`${A}/f0855.svg`} alt=""/><span>Import JSON</span></button>
            <input ref={s.fileRef} type="file" aria-label="Machine JSON file" accept=".json,application/json" hidden onChange={e => { const file = e.target.files?.[0]; if (file) { void s.importFile(file); setView('machine'); setTab('graph'); } e.target.value = ''; }}/>
            <button className="new-machine" onClick={s.downloadJson}>Export JSON</button>
          </section>
          <footer className="side-status"><span className="ready-dot"><img src={`${A}/66e3e.svg`} alt=""/></span><span>Ready to build</span><small>LOCAL</small></footer>
        </div>
      </aside>
      <section className="machine-view">
        <header className="machine-header"><div><p className="breadcrumb">WORKSPACE <span>/</span> {view.toUpperCase()}</p><h1>{view === 'machine' ? machine.name : view === 'library' ? 'Machine library' : view === 'history' ? 'Execution trace' : 'Configuration'}</h1><p>{view === 'machine' ? `${machine.states.length} states · ${machine.transitions.length} rules · single tape` : 'Turin / Local workspace'}</p></div><button className="header-settings" aria-label="Open configuration" onClick={() => navigate('settings')}><img src={`${A}/7177d.svg`} alt=""/></button></header>
        {view === 'machine' ? <>
          <div className="tabs" role="tablist" aria-label="Machine views">{(['graph','table','input'] as const).map((name,i) => <button key={name} role="tab" aria-selected={tab === name} className={tab === name ? 'active' : ''} onClick={() => setTab(name)}>{String(i+1).padStart(2,'0')} / {name === 'graph' ? 'State graph' : name === 'table' ? 'Transition table' : 'Machine input'}</button>)}</div>
          <div className="teaching-bar"><strong>{mode === 'EDIT' ? 'EDIT MODE' : 'RUN MODE'}</strong><span>{mode === 'EDIT' ? 'Drag states or Shift+drag to connect. Reset before editing.' : 'One transition per step. Inspect the graph or transition table.'}</span>{mode === 'EDIT' ? <button onClick={() => s.setMode('RUN')}>Done editing</button> : <button onClick={enterEdit}>Edit</button>}</div>
          <div className="machine-workspace">
            <div className={`active-pane ${mode === 'EDIT' ? 'editing' : ''}`}>
              {tab === 'graph' && <div className="graph-panel"><div className="panel-heading"><span>STATE NETWORK</span><b>[ {machine.states.length} NODES / {machine.transitions.length} RULES ]</b></div><div className="graph-viewport"><StateGraph detailed applied={last} machine={machine} state={runtime.state} selected={selected} editable={mode === 'EDIT'} positions={s.positions} onSelect={s.selectNode} onAddState={s.addState} onMoveState={(name, point) => s.setPositions(p => ({...p,[name]:point}))} onConnect={s.connectStates} onDeleteState={s.deleteState} onMarkAccept={name => { if (s.edit({type:'set-accept',name})) s.selectNode(name); }}/></div></div>}
              {tab === 'table' && <div className="transition-table"><div className="panel-heading"><span>TRANSITION TABLE</span><b>[ {machine.transitions.length} RULES ]</b></div><div className="table-scroll"><table><thead><tr><th>State</th><th>Read</th><th>Write</th><th>Move</th><th>Next state</th></tr></thead><tbody>{machine.transitions.map(t => <tr key={`${t.from}:${t.read}`} className={last?.from === t.from && last.read === t.read ? 'applied' : ''} onClick={() => s.selectNode(t.from)}><td>{t.from}</td><td>{t.read}</td><td>{t.write}</td><td>{t.move}</td><td>{t.to}</td></tr>)}</tbody></table></div></div>}
              {tab === 'input' && <div className="input-panel"><div className="panel-heading"><span>MACHINE INPUT</span><b>[ LIVE TAPE ]</b></div><div className="input-copy"><h2>Feed the machine.</h2><p>Input alphabet: {'{ ' + machine.inputAlphabet.join(', ') + ' }'}. The tape extends in both directions.</p><label htmlFor="wb-input">INPUT SEQUENCE</label><input id="wb-input" aria-label="Input string" value={input} disabled={!canChange} spellCheck={false} onChange={e => s.changeInput(e.target.value)}/><p>Reset to change input after execution starts.</p></div></div>}
              {mode === 'EDIT' && <SessionInspector session={s}/>}
            </div>
            <section className="execution-deck" aria-label="Live tape and state inspector">
              <div className="live-tape"><header className="execution-heading"><div><strong>TAPE / LIVE EXECUTION</strong><span className="status-chip">{runtime.status === 'ready' && playing ? 'RUNNING' : runtime.status.toUpperCase()}</span></div><b>HEAD @ {runtime.head}</b></header><div className="unbounded-label">← UNBOUNDED TAPE →</div><div className="live-tape-viewport" role="group" aria-label="Tape cells"><span className="live-head" aria-hidden="true"><i>HEAD</i><b>▼</b></span><div className="live-tape-track" style={{transform:'translateX(-50%)'}}>{tapeCells(runtime,machine.blank,7).map(c => <div className={`live-cell ${c.active ? 'is-head' : ''}`} key={c.index}><small>{c.index}</small><strong>{c.symbol}</strong></div>)}</div></div><div className="tape-legend"><span>BLANK: {machine.blank}</span><span>POSITION: {runtime.head}</span><span>DIRECTION: {last?.move ?? 'S'}</span></div><div className="execution-controls"><button className="primary-control" aria-label={playing?'Pause':'Play'} disabled={!playing&&!canExecute} onClick={playing?s.pause:s.play}>{playing?'PAUSE EXECUTION':'RUN MACHINE'}</button><button aria-label="Step" disabled={!canExecute||playing} onClick={() => {s.setError(null);s.advance();}}>STEP +1</button><button aria-label="Reset" onClick={() => s.reset()}>RESET</button></div><div className="wb-playback"><label>SPEED {s.speed}/s <input aria-label="Speed" type="range" min={1} max={12} value={s.speed} onChange={e=>changeSpeed(Number(e.target.value))}/></label><label>NMAX <input aria-label="Maximum steps" type="number" min={1} max={1000000} value={s.nmax} disabled={!canChange} aria-invalid={!s.validNmax} onChange={e=>{s.setNmax(e.target.value);const v=Number(e.target.value);if(Number.isSafeInteger(v)&&v>=1&&v<=1000000)s.nmaxRef.current=v;}}/></label></div></div>
              <aside className="state-inspector"><header className="execution-heading"><strong>STATE INSPECTOR</strong><b>/ {runtime.steps.toString().padStart(2,'0')}</b></header><div className="inspector-state"><strong>{runtime.state}</strong><span>{runtime.status==='ready'?(runtime.steps===0?'INITIAL':'READY'):runtime.status.toUpperCase()}</span></div><div className="inspector-rule"><small>LAST APPLIED RULE</small><strong>{last?`${last.from}: ${last.read} → ${last.write}, ${last.move}`:'NO RULE APPLIED'}</strong></div><div className="inspector-grid">{[['READ',readCell(runtime,runtime.head,machine.blank)],['WRITE',nextRule?.write??'—'],['MOVE',nextRule?.move??'—'],['NEXT STATE',nextRule?.to??'—']].map(([label,val])=><div key={label}><small>{label}</small><strong>{val}</strong></div>)}</div><p className="inspector-note">{runtime.message??`Inspecting ${selected??runtime.state}.`}</p></aside>
            </section>
            <div className="wb-result" data-crt-protect><button onClick={()=>navigate('history')}>Execution trace / {session.trace.length} events</button>{runtime.status!=='ready'&&<span className="log-final">{runtime.status.toUpperCase()} / OUTPUT {snapshotTape(runtime,machine.blank)}</span>}</div>
          </div>
        </> : view === 'library' ? <div className="wb-page"><p>Starter machines / JSON definitions</p>{starterMachines.map(({id,machine:m})=><article className="wb-machine-row" key={id}><div><h2>{m.name}</h2><small>{m.states.length} states · {m.transitions.length} rules</small></div><button onClick={()=>load(id)}>Open machine</button></article>)}<button onClick={()=>load('empty')}>New machine</button><button onClick={()=>s.fileRef.current?.click()}>Import JSON</button></div> : view === 'history' ? <div className="wb-page"><h2>Current execution / {session.trace.length} events</h2><p>{machine.name} · {runtime.status.toUpperCase()}</p>{session.trace.length===0?<p>No transitions yet.</p>:<div className="trace-scroll"><table><thead><tr><th>Step</th><th>From</th><th>Read</th><th>Write</th><th>Move</th><th>To</th><th>Head</th></tr></thead><tbody>{session.trace.map(t=><tr key={t.step}><td>{t.step}</td><td>{t.from}</td><td>{t.read}</td><td>{t.write}</td><td>{t.move}</td><td>{t.to}</td><td>{t.headBefore} → {t.headAfter}</td></tr>)}</tbody></table></div>}<button onClick={()=>setView('machine')}>Back to machine</button></div> : <div className="wb-page"><h2>Display</h2><p>Adjust the phosphor display. Changes apply immediately and are saved on this device.</p><label>Display mode <select aria-label="Display mode" value={display} onChange={e=>changeDisplay({...preferences, mode:e.target.value as Display})}><option value="digital">Digital</option><option value="clean">Clean CRT</option><option value="authentic">Authentic CRT</option></select></label><div className="wb-intensity" data-crt-protect><label htmlFor="crt-intensity">CRT intensity <output>{display==='digital'?0:preferences.intensity}%</output></label><input id="crt-intensity" aria-label="CRT intensity" type="range" min={0} max={100} step={5} value={display==='digital'?0:preferences.intensity} disabled={display==='digital'} onChange={e=>changeDisplay({...preferences,intensity:Number(e.target.value)})}/><div className="wb-range-labels"><span>0 / Off</span><span>100 / Full effect</span></div><p>{display==='digital'?'Choose Authentic or Clean CRT to adjust the filter.':'Controls scanlines, curvature, grain, phosphor mask and vignette.'}</p></div><label>Phosphor palette <select aria-label="Hardware theme" value={preferences.theme} onChange={e=>changeDisplay({...preferences, theme:e.target.value as Theme})}>{themes.map(t=><option key={t.key} value={t.key}>{t.name}</option>)}</select></label><button onClick={()=>changeDisplay({...defaultDisplay})}>Restore display defaults</button><button onClick={()=>setView('machine')}>Back to machine</button></div>}
        {(error||!s.validNmax)&&<div className="wb-error" role="alert">{error??'Nmax must be an integer between 1 and 1000000.'}</div>}
      </section>
    </main>
  </div>;
}
