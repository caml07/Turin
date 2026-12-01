import { AlertCircle, ArrowDownToLine, Check, CirclePause, CirclePlay, Clock3, FileUp, RotateCcw, StepForward, TerminalSquare, Settings2, Monitor } from 'lucide-react';
import { snapshotTape, tapeCells } from '@turin/core';
import type { Machine, Transition } from '@turin/core';
import geometry from '../../../assets/frames/photographic/processed/geometry.json';
import { StateGraph } from './StateGraph';
import type { NodePosition } from './StateGraph';
import { useMachineSession, themes, presets, newRule } from './useMachineSession';
import type { Theme } from './useMachineSession';
import { SessionInspector } from './SessionInspector';
type Geometry = { width: number; height: number; screenBounds: { left: number; top: number; width: number; height: number } };

function CRT({ theme, machine, state, selected, editable, positions, onSelect, onAddState, onMoveState, onConnect, onDeleteState, onMarkAccept }: {
  theme: Theme;
  machine: Machine;
  state: string;
  selected: string | null;
  editable: boolean;
  positions: Record<string, NodePosition>;
  onSelect: (state: string) => void;
  onAddState: (point: NodePosition) => void;
  onMoveState: (name: string, point: NodePosition) => void;
  onConnect: (from: string, to: string) => void;
  onDeleteState: (name: string) => void;
  onMarkAccept: (name: string) => void;
}) {
  const g = geometry[theme] as Geometry;
  const bounds = g.screenBounds;
  const pct = (n: number) => (n * 100).toFixed(5) + '%';
  return <div className="crt" style={{ aspectRatio: g.width + '/' + g.height }} data-testid="crt-monitor">
    <div className="crt-overlay" style={{ maskImage: 'url(/frames/photographic/processed/' + theme + '-screen-mask.svg)', WebkitMaskImage: 'url(/frames/photographic/processed/' + theme + '-screen-mask.svg)' }}>
      <div className="crt-content" style={{ left: pct(bounds.left), top: pct(bounds.top), width: pct(bounds.width), height: pct(bounds.height) }}>
        <div className="screen-title">TURIN // STATE MAP <span>{state}</span></div>
        <StateGraph machine={machine} state={state} selected={selected} editable={editable}
          positions={positions} onSelect={onSelect} onAddState={onAddState} onMoveState={onMoveState}
          onConnect={onConnect} onDeleteState={onDeleteState} onMarkAccept={onMarkAccept}/>
        <div className="screen-footer">δ(q,σ) → (q,σ',D) <span>7-TUPLE / SINGLE TAPE</span></div>
      </div>
    </div>
    <img className="crt-hardware" alt={themes.find(t => t.key === theme)!.hardware + ' photographed CRT frame'} src={'/frames/photographic/processed/' + theme + '-frame.png'} />
  </div>;
}

export function App() {
  const controller = useMachineSession();
  const { theme,setTheme,machine,presetId,input,nmax,setNmax,nmaxRef,speed,setSpeed,playing,setPlaying,mode,setMode,selected,nameDraft,setNameDraft,ruleDraft,setRuleDraft,editingRule,setEditingRule,positions,setPositions,error,setError,editNotice,session,timerRef,fileRef,pause,advance,play,reset,loadMachine,changeInput,importFile,downloadJson,selectNode,edit,addState,deleteState,renameState,connectStates,saveRule,removeRule,runtime,inputErrors,validNmax,canExecute,canChange,currentTransitions,visibleTrace } = controller;
  return <main className="app" data-theme={theme}>
    <header className="topbar">
      <div className="brand"><span className="brand-mark">T</span><div><h1>Turin<span className="brand-dot">.</span></h1><p>TURING MACHINE WORKBENCH</p></div></div>
      <div className="topbar-right">
        <span className="build-state"><span className="led"/> ALPHA 0.1 / LOCAL</span>
        <label className="theme-label" htmlFor="theme-select">HARDWARE</label>
        <select aria-label="Hardware theme" id="theme-select" value={theme} onChange={e => setTheme(e.target.value as Theme)}>
          {themes.map(t => <option key={t.key} value={t.key}>{t.name} / {t.hardware}</option>)}
        </select>
      </div>
    </header>
    <div className="workspace">
      <aside className="side-panel controls" aria-label="Machine controls">
        <section className="control-section">
          <div className="section-label"><Settings2 size={14}/> MODE</div>
          <div className="mode-switch" role="group" aria-label="Workbench mode">
            <button aria-pressed={mode === 'RUN'} className={mode === 'RUN' ? 'selected' : ''} onClick={() => setMode('RUN')}>RUN</button>
            <button aria-pressed={mode === 'EDIT'} className={mode === 'EDIT' ? 'selected' : ''} onClick={() => { reset(); setMode('EDIT'); }}>EDIT</button>
          </div>
          {mode === 'EDIT' && <p className="hint">Double-click the graph to add a node. Shift+drag between nodes to connect. Drag to move.</p>}
        </section>
        <section className="control-section">
          <div className="section-label"><Monitor size={14}/> MACHINE</div>
          <label className="field-label" htmlFor="preset-select">PRESET</label>
          <select id="preset-select" aria-label="Preset" value={presetId} onChange={e => { const id = e.target.value; if (presets[id]) loadMachine(presets[id], id); }} >
            <option value="empty">Empty / new machine</option>
            <option value="binary-increment">Binary increment</option>
            <option value="busy-beaver-2">Busy Beaver 2</option>
            <option value="unary-multiplication">Unary multiplication</option>
            {presetId === 'custom' && <option value="custom">Imported machine</option>}
          </select>
          <button className="action secondary full" onClick={() => fileRef.current?.click()}><FileUp size={15}/> Load JSON</button>
          <input ref={fileRef} aria-label="Machine JSON file" type="file" accept=".json,application/json" hidden onChange={e => { const file = e.target.files?.[0]; if (file) void importFile(file); e.target.value = ''; }}/>
          <button className="action secondary full" onClick={downloadJson}><ArrowDownToLine size={15}/> Export JSON</button>
          <div className="machine-facts" role="group" aria-label="Machine facts">
            <span>STATES <strong>{machine.states.length}</strong></span>
            <span>RULES <strong>{machine.transitions.length}</strong></span>
            <span>TAPES <strong>01</strong></span>
          </div>
        </section>
        <section className="control-section input-section">
          <div className="section-label">INPUT STRING</div>
          <label htmlFor="input-string" className="field-label">Σ = {'{ ' + machine.inputAlphabet.join(', ') + ' }'}</label>
          <input id="input-string" aria-label="Input string" type="text" spellCheck={false} value={input} disabled={!canChange} onChange={e => changeInput(e.target.value)} placeholder="Enter input..."/>
          <p className="hint">Input locks after the first step. Reset to start again.</p>
        </section>
      </aside>
      <section className="stage" aria-label="Machine visualization">
        <div className="stage-heading"><div><span className="stage-title">STATE VISUALIZER</span><small>Live graph / single tape</small></div><span className="stage-id">{machine.id ?? 'custom-machine'}</span></div>
        <CRT theme={theme} machine={machine} state={runtime.state} selected={selected}
          editable={mode === 'EDIT'} positions={positions} onSelect={selectNode}
          onAddState={addState} onMoveState={(name, point) => setPositions(prev => ({ ...prev, [name]: point }))}
          onConnect={connectStates} onDeleteState={deleteState}
          onMarkAccept={name => {
            if (edit({ type: 'set-accept', name })) selectNode(name);
          }}/>
        <div className="stage-footer"><span>CURSOR / SELECT NODE TO INSPECT</span><span>CRT: {themes.find(t => t.key === theme)?.hardware.toUpperCase()}</span></div>
      </section>
      <SessionInspector session={controller}/>
      <section className="tape-section" aria-label="Tape view">
        <div className="tape-heading"><span>TAPE / INFINITE IN BOTH DIRECTIONS</span><span>HEAD INDEX <strong>{runtime.head}</strong></span></div>
        <div className="tape-window" role="group" aria-label="Tape cells">
          {tapeCells(runtime, machine.blank, 9).map(c => <div key={c.index} className={'tape-cell ' + (c.active ? 'head' : '')} title={'Cell ' + c.index}>
            <span className="cell-index">{c.index}</span><span className="cell-value">{c.symbol}</span>{c.active && <span className="cell-caret">▲</span>}
          </div>)}
        </div>
        <div className="playback">
          <div className="playback-buttons">
            <button aria-label="Play" className="action primary" disabled={playing || !canExecute} onClick={play}><CirclePlay size={16}/> Play</button>
            <button aria-label="Pause" className="action secondary" disabled={!playing} onClick={pause}><CirclePause size={16}/> Pause</button>
            <button aria-label="Step" className="action secondary" disabled={playing || !canExecute} onClick={() => { setError(null); advance(); }}><StepForward size={16}/> Step</button>
            <button aria-label="Reset" className="action secondary" onClick={() => reset()}><RotateCcw size={16}/> Reset</button>
          </div>
          <div className="playback-config">
            <label htmlFor="speed-slider">SPEED <strong>{speed}/s</strong></label>
            <input id="speed-slider" aria-label="Speed" type="range" min="1" max="12" value={speed} onChange={e => { const v = Number(e.target.value); setSpeed(v); if (playing) { pause(); timerRef.current = setInterval(advance, Math.round(1000 / v)); setPlaying(true); } }}/>
            <label htmlFor="nmax-input">NMAX</label>
            <input id="nmax-input" aria-label="Maximum steps" type="number" min="1" max="1000000" value={nmax} aria-invalid={!validNmax} disabled={playing || runtime.steps > 0} onChange={e => { const value = e.target.value; setNmax(value); const v = Number(value); if (Number.isSafeInteger(v) && v >= 1 && v <= 1_000_000) nmaxRef.current = v; }}/>
          </div>
        </div>
      </section>
      <section className="terminal-section" aria-label="Event terminal">
        <div className="terminal-heading"><div><TerminalSquare size={16}/> EVENT TERMINAL <span>/{session.trace.length} EVENTS</span></div><div className={'status-chip ' + (runtime.status === 'accepted' ? 'good' : runtime.status === 'ready' ? '' : 'bad')}>{runtime.status.toUpperCase()}</div></div>
        {error && <div role="alert" className="error-message"><AlertCircle size={15}/> {error}</div>}
        {!validNmax && <div role="alert" className="error-message"><AlertCircle size={15}/> Nmax must be an integer between 1 and 1000000.</div>}
        <div className="terminal-log" role="log" aria-live="polite">
          <div className="log-system">TURIN / {machine.name} / INPUT {JSON.stringify(input)}</div>
          {visibleTrace.length ? visibleTrace.map((t,i) => <div key={t.step} className="log-row"><span className="log-time">{String(t.step).padStart(3,'0')}</span><span className="log-expr">δ({t.from}, {t.read}) → ({t.to}, {t.write}, {t.move})</span><span className="log-head">HEAD {t.headBefore} → {t.headAfter}</span></div>) : <div className="log-empty"><Clock3 size={13}/> Awaiting first transition. Press STEP to inspect a rule.</div>}
          {runtime.status !== 'ready' && <div className="log-final">{runtime.status === 'accepted' ? <Check size={16}/> : <AlertCircle size={16}/>} HALT: {runtime.status.toUpperCase()} {runtime.message ?? ''} / OUTPUT {snapshotTape(runtime, machine.blank)}</div>}
        </div>
      </section>
    </div>
    <footer className="app-footer"><span>TURIN / THEORY OF COMPUTATION</span><span>CORE: DETERMINISTIC · SINGLE TAPE · OFFLINE</span><span>INTERACTION REFERENCE: EVAN WALLACE FSM DESIGNER</span></footer>
  </main>;
}
