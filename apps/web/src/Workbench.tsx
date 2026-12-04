import { useEffect, useRef, useState } from 'react';
import { parseMachine, readCell, snapshotTape } from '@turin/core';
import { useMachineSession, presets, teachingPhases } from './useMachineSession';
import { SessionInspector } from './SessionInspector';
import { StateGraph } from './StateGraph';
import { createCRT, type CRTInstance } from '../lab/vendor/crt-effect/crt-effect.js';
import { useMountEffect } from './hooks';
import { DisplaySettings } from './DisplaySettings';
import { TapeWindow } from './TapeWindow';
import { TraceTable } from './TraceTable';
import { loadLocal, type SavedMachine } from './workspaceStorage';
import { useWorkspace } from './useWorkspace';
import { WorkspaceLibrary, WorkspaceHistory } from './WorkspaceLibrary';
import { crtOptions, readDisplayPreferences, saveDisplayPreferences, type DisplayPreferences } from './displayPreferences';
import { BootSequence } from './BootSequence';

type View = 'machine' | 'library' | 'history' | 'settings';
type Tab = 'graph' | 'table' | 'input' | 'trace';
const A = '/figma-turin';
const starterMachines = Object.entries(presets).filter(([id]) => id !== 'empty').map(([id, value]) => ({ id, machine: parseMachine(value) }));
const navItems = [
  { id: 'machine', label: 'Machine', icon: '4a920.svg' },
  { id: 'library', label: 'Library', icon: '7a25e.svg' },
  { id: 'history', label: 'History', icon: 'f69bd.svg' },
  { id: 'settings', label: 'Settings', icon: '7177d.svg' },
] as const;

type LoadedWorkspace = Awaited<ReturnType<typeof loadLocal>>;
export function Workbench() {
  const [loaded,setLoaded] = useState<{data:LoadedWorkspace;available:boolean}|null>(null);
  useMountEffect(()=>{
    let cancelled = false;
    const fallback = ():LoadedWorkspace => ({workspace:{active:null,machines:[]},history:[]});
    loadLocal().then(data=>{if(!cancelled)setLoaded({data,available:true});},()=>{if(!cancelled)setLoaded({data:fallback(),available:false});});
    return ()=>{cancelled=true;};
  });
  return loaded ? <WorkspaceScreen data={loaded.data} available={loaded.available}/> : <main className="workspace-loading" role="status">TURIN / Loading local workspace…</main>;
}
function WorkspaceScreen({data,available}: {data:LoadedWorkspace;available:boolean}) {
  const initial = data.workspace.active ?? {key:'binary-increment',machine:parseMachine(presets['binary-increment']),input:parseMachine(presets['binary-increment']).input??'',positions:{},nmax:1000,speed:3,mode:'RUN' as const};
  const local = useWorkspace({...data,workspace:{...data.workspace,active:initial}},available);
  const s = useMachineSession(initial,local.events);
  const { machine, runtime, mode, session, playing, selected, input, canChange, canExecute, error } = s;
  const [view, setView] = useState<View>('machine');
  const [tab, setTab] = useState<Tab>('graph');
  const [collapsed, setCollapsed] = useState(() => window.matchMedia('(max-width: 600px)').matches);
  const [booting, setBooting] = useState(true);
  const [preferences, setPreferences] = useState(readDisplayPreferences);
  const display = preferences.mode;
  const surface = useRef<HTMLDivElement>(null);
  const crt = useRef<CRTInstance | null>(null);
  function screenOptions(next: DisplayPreferences) {
    const options = crtOptions(next);
    // The screen-wide SVG filter can repaint scrolled editor content outside its clipped pane.
    return mode === 'EDIT' && view === 'machine' ? {...options, enabled:false} : options;
  }
  useMountEffect(() => {
    const instance = createCRT(surface.current!, screenOptions(preferences));
    crt.current = instance;
    return () => { instance.destroy(); crt.current = null; };
  });
  useEffect(() => { crt.current?.update(screenOptions(preferences)); }, [mode, view]);
  function changeDisplay(next: DisplayPreferences) {
    crt.current?.update(screenOptions(next));
    setPreferences(next);
    saveDisplayPreferences(next);
  }
  function closeCompactMenu() { if (window.matchMedia('(max-width: 600px)').matches) setCollapsed(true); }
  function load(id: string, record?: SavedMachine) { if(record) s.loadMachine(record.machine,id,record); else if (id !== 'custom') s.loadMachine(presets[id], id); else return; setView('machine'); setTab('graph'); closeCompactMenu(); }
  function enterEdit() { s.reset(); s.setMode('EDIT'); setView('machine'); setTab('graph'); closeCompactMenu(); }
  function navigate(next: View) { s.pause(); setView(next); closeCompactMenu(); }
  function changeSpeed(value: number) { s.setSpeed(value); if (playing) { s.pause(); s.timerRef.current = setInterval(s.advance, Math.round(1000 / value)); s.setPlaying(true); } }
  const phase = s.preview?.phase;
  const teachingStep = s.preview?.result.trace;
  const routed = phase === 'ROUTE' || phase === 'WRITE' || phase === 'MOVE';
  const projected = s.preview && (phase === 'WRITE' || phase === 'MOVE')
    ? { ...runtime, tape: s.preview.result.runtime.tape, head: phase === 'MOVE' ? s.preview.result.runtime.head : runtime.head }
    : runtime;
  const last = session.trace.at(-1);
  const highlighted = s.teaching && phase && phase !== 'STATE' ? (routed ? teachingStep ?? undefined : undefined) : last;
  const inspectedRule = s.teaching
    ? (routed || phase === 'STATE' ? teachingStep : undefined)
    : machine.transitions.find(t => t.from === runtime.state && t.read === readCell(runtime, runtime.head, machine.blank));
  const movement = { L: 'left', R: 'right', S: 'stay' } as const;
  const phaseDetail = teachingStep ? {
    READ: `Read ${teachingStep.read} at cell ${teachingStep.headBefore} in ${teachingStep.from}.`,
    ROUTE: `Match (${teachingStep.from}, ${teachingStep.read}) ? (${teachingStep.to}, ${teachingStep.write}, ${teachingStep.move}).`,
    WRITE: `Write ${teachingStep.write} at cell ${teachingStep.headBefore}.`,
    MOVE: `Move: ${movement[teachingStep.move]}. Head at cell ${teachingStep.headAfter}.`,
    STATE: `Enter ${teachingStep.to}. Transition ${teachingStep.step} recorded.`
  } : null;
  const filename = s.presetId === 'custom' ? `${machine.name}.json` : `${s.presetId}.json`;
  return <div className="app workbench-root" data-theme={preferences.theme} data-booting={booting || undefined} ref={surface} data-display={display} data-crt-intensity={preferences.intensity}>
    {booting && <BootSequence machine={machine} input={input} head={runtime.head} onComplete={() => setBooting(false)} />}
    <main className="app-shell">
<input ref={s.fileRef} type="file" aria-label="Machine JSON file" accept=".json,application/json" hidden onChange={e => { const file = e.target.files?.[0]; if (file) { void s.importFile(file); setView('machine'); setTab('graph'); closeCompactMenu(); } e.target.value = ''; }}/>
      <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <button className="collapse-button" aria-label={collapsed ? 'Open menu' : 'Collapse menu'} aria-expanded={!collapsed} onClick={() => setCollapsed(v => !v)}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M9 4v16"/><path className="collapse-arrow" d={collapsed ? 'm13 9 3 3-3 3' : 'm16 9-3 3 3 3'}/></svg></button>
        <div className="rail-mark">TM</div>
        <div className="sidebar-content" inert={collapsed}>
          <section className="side-section"><p className="eyebrow">WORKSPACE</p><div className="selector workspace-selector"><span className="workspace-emblem"><img src={`${A}/fdb7f.svg`} alt=""/></span><span className="selector-copy"><strong>Workspace 01</strong><small>Personal workspace</small></span></div></section>
          <nav className="side-nav" aria-label="Workspace">{navItems.map(item => <button className={view === item.id ? 'active' : ''} aria-current={view === item.id ? 'page' : undefined} key={item.id} onClick={() => navigate(item.id)}><img src={`${A}/${item.icon}`} alt=""/><span>{item.label}</span><small>{item.id === 'machine' ? '01' : item.id === 'library' ? String(3+local.workspace.machines.length).padStart(2,'0') : item.id === 'history' ? String(local.history.length).padStart(2,'0') : ''}</small></button>)}</nav>
          <div className="divider"/>
          <section className="side-section machines"><p className="eyebrow">STARTER MACHINES</p><label className="machine-selector selector"><img src={`${A}/fe78e.svg`} alt=""/><select aria-label="Preset" value={s.presetId} onChange={e => load(e.target.value)}>{starterMachines.map(({id}) => <option key={id} value={id}>{id}.json</option>)}{s.presetId === 'empty' && <option value="empty">empty.json</option>}{s.presetId === 'custom' && <option value="custom">{filename}</option>}</select></label>
            <button className="edit-machine" onClick={enterEdit}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l11-11-4-4L4 16z"/><path d="m13.5 6.5 4 4M4 16l4 4"/></svg><span>Edit machine</span><small>OPEN</small></button>
            <button className="new-machine" onClick={() => load('empty')}><img src={`${A}/6ac29.svg`} alt=""/><span>New machine</span></button>
            <button className="new-machine" onClick={() => { s.pause(); s.fileRef.current?.click(); }}><img src={`${A}/f0855.svg`} alt=""/><span>Import JSON</span></button>

            <button className="new-machine" onClick={s.downloadJson}>Export JSON</button>
          </section>
          <footer className="side-status"><span className="ready-dot"><img src={`${A}/66e3e.svg`} alt=""/></span><span role="status">{local.status==='saved'?'Saved locally':local.status==='saving'?'Saving…':'Not saved locally'}</span><small>LOCAL</small></footer>
        </div>
      </aside>
      <section className="machine-view">
        <header className="machine-header"><div><p className="breadcrumb">WORKSPACE <span>/</span> {view.toUpperCase()}</p><h1>{view === 'machine' ? machine.name : view === 'library' ? 'Machine library' : view === 'history' ? 'Execution trace' : 'Configuration'}</h1><p>{view === 'machine' ? `${machine.states.length} states · ${machine.transitions.length} rules · single tape` : 'Turin / Local workspace'}</p></div><button className="header-settings" aria-label="Open configuration" onClick={() => navigate('settings')}><img src={`${A}/7177d.svg`} alt=""/></button></header>
        {view === 'machine' ? <>
          <div className="tabs" role="tablist" aria-label="Machine views" onKeyDown={e => {
            const order = ['graph','table','input','trace'] as const;
            const index = order.indexOf(tab);
            const next = e.key === 'Home' ? 0 : e.key === 'End' ? order.length - 1 : e.key === 'ArrowRight' ? (index+1)%order.length : e.key === 'ArrowLeft' ? (index+order.length-1)%order.length : -1;
            if (next < 0) return;
            e.preventDefault(); setTab(order[next]); e.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="tab"]')[next]?.focus();
          }}>{(['graph','table','input','trace'] as const).map((name,i) => <button key={name} role="tab" id={`wb-tab-${name}`} aria-controls="wb-active-pane" tabIndex={tab === name ? 0 : -1} aria-selected={tab === name} className={tab === name ? 'active' : ''} onClick={() => setTab(name)}>{String(i+1).padStart(2,'0')} / {name === 'graph' ? 'State graph' : name === 'table' ? 'Transition table' : name === 'input' ? 'Machine input' : 'Execution trace'}</button>)}</div>
          <div className="teaching-bar"><strong>{mode === 'EDIT' ? 'EDIT MODE' : 'RUN MODE'}</strong><span>{mode === 'EDIT' ? 'Drag states or Shift+drag to connect. Reset before editing.' : s.teaching ? 'One phase per step.' : 'One transition per step. Inspect the graph or transition table.'}</span>{mode === 'EDIT' ? <button onClick={() => s.setMode('RUN')}>Done editing</button> : <div className="teaching-actions"><button aria-pressed={s.teaching} onClick={s.toggleTeaching}>Teaching Mode</button><button onClick={enterEdit}>Edit</button></div>}</div>
          {mode === 'RUN' && s.teaching && <section className="teaching-panel" aria-label="Transition phases">
            <ol>{teachingPhases.map(name => <li key={name} aria-current={phase === name ? 'step' : undefined}>{name}</li>)}</ol>
            <p role="status">{phase && phaseDetail ? phaseDetail[phase] : phase === 'READ'
              ? `Read ${readCell(runtime, runtime.head, machine.blank)} at cell ${runtime.head} in ${runtime.state}.`
              : runtime.message ?? (canExecute ? 'Advance one phase at a time or run at teaching speed.' : 'Reset to start a new run.')}</p>
          </section>}
          <div className="machine-workspace">
            <div id="wb-active-pane" role="tabpanel" aria-labelledby={`wb-tab-${tab}`} className={`active-pane ${mode === 'EDIT' ? 'editing' : ''}`}>
              {tab === 'graph' && <div className="graph-panel panel-reveal"><div className="panel-heading"><span>STATE NETWORK</span><b>[ {machine.states.length} NODES / {machine.transitions.length} RULES ]</b></div><div className="graph-viewport"><StateGraph detailed applied={highlighted} machine={machine} state={runtime.state} selected={selected} editable={mode === 'EDIT'} positions={s.positions} onSelect={s.selectNode} onAddState={s.addState} onMoveState={(name, point) => s.setPositions(p => ({...p,[name]:point}))} onConnect={s.connectStates} onDeleteState={s.deleteState} onMarkAccept={name => { if (s.edit({type:'set-accept',name})) s.selectNode(name); }}/></div></div>}
              {tab === 'table' && <div className="transition-table panel-reveal"><div className="panel-heading"><span>TRANSITION TABLE</span><b>[ {machine.transitions.length} RULES ]</b></div><div className="table-scroll"><table><thead><tr><th>State</th><th>Read</th><th>Write</th><th>Move</th><th>Next state</th></tr></thead><tbody>{machine.transitions.map(t => <tr key={`${t.from}:${t.read}`} className={highlighted?.from === t.from && highlighted.read === t.read ? 'applied' : ''} onClick={() => s.selectNode(t.from)}><td>{t.from}</td><td>{t.read}</td><td>{t.write}</td><td>{t.move}</td><td>{t.to}</td></tr>)}</tbody></table></div></div>}
              {tab === 'input' && <div className="input-panel panel-reveal"><div className="panel-heading"><span>MACHINE INPUT</span><b>[ LIVE TAPE ]</b></div><div className="input-copy"><h2>Feed the machine.</h2><p>Input alphabet: {'{ ' + machine.inputAlphabet.join(', ') + ' }'}. The tape extends in both directions.</p><label htmlFor="wb-input">INPUT SEQUENCE</label><input id="wb-input" aria-label="Input string" value={input} disabled={!canChange} spellCheck={false} onChange={e => s.changeInput(e.target.value)}/><p>Reset to change input after execution starts.</p></div></div>}
              {tab === 'trace' && <div className="transition-table panel-reveal"><div className="panel-heading"><span>LIVE EXECUTION TRACE</span><b>[ {session.trace.length} EVENTS ]</b></div><TraceTable key={s.sessionVersion} trace={session.trace} runtime={runtime}/></div>}
              {mode === 'EDIT' && <SessionInspector session={s}/>}
            </div>
            <section className="execution-deck" aria-label="Live tape and state inspector">
              <div key={`live-tape-${s.sessionVersion}`} className="live-tape panel-reveal"><header className="execution-heading"><div><strong>TAPE / LIVE EXECUTION</strong><span className="status-chip">{runtime.status === 'ready' && playing ? 'RUNNING' : runtime.status.toUpperCase()}</span></div><b>HEAD @ {projected.head}</b></header><TapeWindow key={s.sessionVersion} runtime={projected} blank={machine.blank} playing={playing} speed={s.speed} teaching={s.teaching}/><div className="tape-legend"><span>BLANK: {machine.blank}</span><span>POSITION: {projected.head}</span><span>DIRECTION: {(phase === 'MOVE' ? teachingStep : last)?.move ?? 'S'}</span></div><div className="execution-controls"><button className="primary-control" aria-label={playing?'Pause':'Play'} disabled={!playing&&!canExecute} onClick={playing?s.pause:s.play}>{playing?'PAUSE EXECUTION':s.teaching?'RUN PHASES':'RUN MACHINE'}</button><button aria-label={s.teaching ? "Next phase" : "Step"} disabled={!canExecute||playing} onClick={() => {s.setError(null);s.advance();}}>{s.teaching ? 'NEXT PHASE' : 'STEP +1'}</button>{s.preview && phase !== 'STATE' && !playing && <button onClick={s.pause}>CANCEL PHASES</button>}<button aria-label="Reset" onClick={() => s.reset()}>RESET</button></div><div className="wb-playback">{s.teaching ? <span>TEACHING SPEED</span> : <label>SPEED {s.speed}/s <input aria-label="Speed" type="range" min={1} max={12} value={s.speed} onChange={e=>changeSpeed(Number(e.target.value))}/></label>}<label>NMAX <input aria-label="Maximum steps" type="number" min={1} max={1000000} value={s.nmax} disabled={!canChange} aria-invalid={!s.validNmax} onChange={e=>{s.setNmax(e.target.value);const v=Number(e.target.value);if(Number.isSafeInteger(v)&&v>=1&&v<=1000000)s.nmaxRef.current=v;}}/></label></div></div>
              <aside key={`state-inspector-${s.sessionVersion}`} className="state-inspector panel-reveal"><header className="execution-heading"><strong>STATE INSPECTOR</strong><b>/ {runtime.steps.toString().padStart(2,'0')}</b></header><div className="inspector-state"><strong>{runtime.state}</strong><span>{runtime.status==='ready'?(runtime.steps===0?'INITIAL':'READY'):runtime.status.toUpperCase()}</span></div><div className="inspector-rule"><small>LAST APPLIED RULE</small><strong>{last?`${last.from}: ${last.read} → ${last.write}, ${last.move}`:'NO RULE APPLIED'}</strong></div><div className="inspector-grid">{[['READ',teachingStep?.read ?? readCell(runtime,runtime.head,machine.blank)],['WRITE',inspectedRule?.write??'—'],['MOVE',inspectedRule?.move??'—'],['NEXT STATE',inspectedRule?.to??'—']].map(([label,val])=><div key={label}><small>{label}</small><strong>{val}</strong></div>)}</div><p className="inspector-note">{runtime.message??`Inspecting ${selected??runtime.state}.`}</p></aside>
            </section>
            <div className="wb-result" data-crt-protect><button onClick={()=>setTab('trace')}>Execution trace / {session.trace.length} events</button>{runtime.status!=='ready'&&<span className="log-final">{runtime.status.toUpperCase()} / OUTPUT {snapshotTape(runtime,machine.blank)}</span>}</div>
          </div>
        </> : view === 'library' ? <WorkspaceLibrary starters={starterMachines} saved={local.workspace.machines} active={local.workspace.active?.key} onOpen={load} onNew={()=>load('empty')} onImport={()=>s.fileRef.current?.click()} onRemove={local.remove}/> : view === 'history' ? <div className="wb-page"><h2>Current execution / {session.trace.length} events</h2><p>{machine.name} · {runtime.status.toUpperCase()}</p><TraceTable key={s.sessionVersion} trace={session.trace} runtime={runtime}/><WorkspaceHistory history={local.history}/><button onClick={()=>setView('machine')}>Back to machine</button></div> : <DisplaySettings preferences={preferences} onChange={changeDisplay} onBack={()=>setView('machine')}/>}
        {local.status==='unavailable' && <div className="wb-error" role="status">Local storage is unavailable. Changes are in memory only; export JSON to keep your machine.</div>}
        {(error||!s.validNmax)&&<div className="wb-error" role="alert">{error??'Nmax must be an integer between 1 and 1000000.'}</div>}
      </section>
    </main>
  </div>;
}
