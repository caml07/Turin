import { useRef, useState } from 'react';
import { AlertCircle, ArrowDownToLine, Check, CirclePause, CirclePlay, Clock3, FileUp, RotateCcw, StepForward, TerminalSquare, Settings2, Monitor } from 'lucide-react';
import { createRuntime, parseMachine, readCell, snapshotTape, step, tapeCells, validateInput } from '@turin/core';
import type { Machine, Runtime, TraceEntry } from '@turin/core';
import binary from '../../../presets/binary-increment.json';
import beaver from '../../../presets/busy-beaver-2.json';
import multiplication from '../../../presets/unary-multiplication.json';
import geometry from '../../../assets/frames/photographic/processed/geometry.json';
import { useMountEffect } from './hooks';

type Theme = 'phosphor' | 'amber' | 'ice' | 'paper';
type Session = { runtime: Runtime; trace: TraceEntry[] };
type Geometry = { width: number; height: number; screenBounds: { left: number; top: number; width: number; height: number } };
const themes: { key: Theme; name: string; hardware: string }[] = [
  { key: 'phosphor', name: 'Phosphor', hardware: 'IBM 5151' },
  { key: 'amber', name: 'Amber', hardware: 'Wyse 120' },
  { key: 'ice', name: 'Ice', hardware: 'iMac G3' },
  { key: 'paper', name: 'Paper', hardware: 'Atari SM124' },
];
const presets: Record<string, unknown> = { 'binary-increment': binary, 'busy-beaver-2': beaver, 'unary-multiplication': multiplication };
const initialMachine = parseMachine(binary);
const initialInput = binary.input;
const initialSession = (): Session => ({ runtime: createRuntime(initialMachine, initialInput), trace: [] });

function Diagram({ machine, state, selected, onSelect }: { machine: Machine; state: string; selected: string | null; onSelect: (state: string) => void }) {
  const count = machine.states.length;
  const radius = count > 12 ? 16 : count > 8 ? 22 : 30;
  const centers = new Map(machine.states.map((name, index) => {
    const a = (index / count) * 2 * Math.PI - Math.PI / 2;
    return [name, { x: 240 + Math.cos(a) * 155, y: 144 + Math.sin(a) * 91 }] as const;
  }));
  return <svg className="machine-diagram" viewBox="0 0 480 288" role="img" aria-label="Turing machine state graph">
    <defs><marker id="arrowhead" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7" fill="none" stroke="currentColor" strokeWidth="1.2" /></marker></defs>
    {machine.transitions.map((t, index) => {
      const from = centers.get(t.from)!;
      const to = centers.get(t.to)!;
      const own = t.from === t.to;
      if (own) {
        return <g key={index} opacity={state === t.from ? 0.86 : 0.37}>
          <path d={'M ' + (from.x + radius * .4) + ' ' + (from.y - radius * .8) + ' C ' + (from.x + radius * 2) + ' ' + (from.y - radius * 2.5) + ' ' + (from.x - radius * 2) + ' ' + (from.y - radius * 2.5) + ' ' + (from.x - radius * .4) + ' ' + (from.y - radius * .8)} fill="none" stroke="currentColor" strokeWidth="1.7" markerEnd="url(#arrowhead)" />
          <title>{t.from + ': ' + t.read + ' / ' + t.write + ' ' + t.move}</title>
        </g>;
      }
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const length = Math.hypot(dx, dy) || 1;
      const ox = (dx / length) * (radius + 3);
      const oy = (dy / length) * (radius + 3);
      return <g key={index} opacity={state === t.from ? 0.8 : 0.34}>
        <line x1={from.x + ox} y1={from.y + oy} x2={to.x - ox} y2={to.y - oy} stroke="currentColor" strokeWidth="1.5" markerEnd="url(#arrowhead)" />
        <title>{t.from + ': ' + t.read + ' / ' + t.write + ' ' + t.move + ' -> ' + t.to}</title>
      </g>;
    })}
    {machine.states.map(name => {
      const p = centers.get(name)!;
      const active = name === state;
      const special = name === machine.acceptState || name === machine.rejectState;
      return <g key={name} className={'diagram-node ' + (active ? 'is-active ' : '') + (selected === name ? 'is-selected' : '')} tabIndex={0} role="button" aria-label={'Inspect state ' + name} onClick={() => onSelect(name)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(name); } }}>
        <circle cx={p.x} cy={p.y} r={radius} fill="var(--bg)" stroke="currentColor" strokeWidth={active ? 3 : 1.5} />
        {special && <circle cx={p.x} cy={p.y} r={radius - 4} fill="none" stroke="currentColor" strokeWidth="1" opacity=".7" />}
        <title>{name}</title>
        <text x={p.x} y={p.y + 3} textAnchor="middle" fontSize={count > 12 ? 8 : name.length > 6 ? 10 : 13} fill="currentColor">{count > 12 && name.length > 4 ? name.slice(0, 3) + '…' : name}</text>
        {active && <circle cx={p.x} cy={p.y + radius + 8} r={3} fill="currentColor" />}
      </g>;
    })}
  </svg>;
}

function CRT({ theme, machine, state, selected, onSelect }: {
  theme: Theme; machine: Machine; state: string; selected: string | null; onSelect: (state: string) => void
}) {
  const g = geometry[theme] as Geometry;
  const bounds = g.screenBounds;
  const pct = (n: number) => (n * 100).toFixed(5) + '%';
  return <div className="crt" style={{ aspectRatio: g.width + '/' + g.height }} data-testid="crt-monitor">
    <div className="crt-overlay" style={{ maskImage: 'url(/frames/photographic/processed/' + theme + '-screen-mask.svg)', WebkitMaskImage: 'url(/frames/photographic/processed/' + theme + '-screen-mask.svg)' }}>
      <div className="crt-content" style={{ left: pct(bounds.left), top: pct(bounds.top), width: pct(bounds.width), height: pct(bounds.height) }}>
        <div className="screen-title">TURIN // STATE MAP <span>{state}</span></div>
        <Diagram machine={machine} state={state} selected={selected} onSelect={onSelect}/>
        <div className="screen-footer">δ(q,σ) → (q,σ',D) <span>7-TUPLE / SINGLE TAPE</span></div>
      </div>
    </div>
    <img className="crt-hardware" alt={themes.find(t => t.key === theme)!.hardware + ' photographed CRT frame'} src={'/frames/photographic/processed/' + theme + '-frame.png'} />
  </div>;
}

export function App() {
  const [theme, setTheme] = useState<Theme>('phosphor');
  const [machine, setMachine] = useState<Machine>(initialMachine);
  const machineRef = useRef(machine);
  const [presetId, setPresetId] = useState('binary-increment');
  const [input, setInput] = useState(initialInput);
  const [nmax, setNmax] = useState('1000');
  const nmaxRef = useRef(1000);
  const [speed, setSpeed] = useState(3);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<'RUN' | 'EDIT'>('RUN');
  const [selected, setSelected] = useState<string | null>('scan');
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<Session>(initialSession);
  const sessionRef = useRef(session);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function pause() {
    if (timerRef.current !== null) clearInterval(timerRef.current);
    timerRef.current = null;
    setPlaying(false);
  }
  useMountEffect(() => () => {
    if (timerRef.current !== null) clearInterval(timerRef.current);
  });
  function commit(next: Session) {
    sessionRef.current = next;
    setSession(next);
  }
  function advance() {
    const current = sessionRef.current;
    if (current.runtime.status !== 'ready') { pause(); return; }
    const result = step(machineRef.current, current.runtime, nmaxRef.current);
    commit({ runtime: result.runtime, trace: result.trace ? [...current.trace, result.trace] : current.trace });
    if (result.runtime.status !== 'ready') pause();
  }
  function play() {
    if (playing || sessionRef.current.runtime.status !== 'ready' || mode !== 'RUN' || !validNmax || inputErrors.length > 0) return;
    setError(null);
    timerRef.current = setInterval(advance, Math.round(1000 / speed));
    setPlaying(true);
  }
  function reset(inputValue = input, selectedMachine = machine) {
    pause();
    try {
      const next = createRuntime(selectedMachine, inputValue);
      commit({ runtime: next, trace: [] });
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function loadMachine(raw: unknown, id: string) {
    pause();
    try {
      const loaded = parseMachine(raw);
      const nextInput = loaded.input ?? '';
      const next = createRuntime(loaded, nextInput);
      machineRef.current = loaded;
      setMachine(loaded);
      setInput(nextInput);
      setSelected(loaded.initialState);
      setPresetId(id);
      commit({ runtime: next, trace: [] });
      setError(null);
      setMode('RUN');
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function changeInput(value: string) {
    setInput(value);
    const errors = validateInput(machineRef.current, value);
    if (errors.length) {
      setError(errors[0]);
      return;
    }
    reset(value);
  }
  async function importFile(file: File) {
    try {
      const raw = JSON.parse(await file.text()) as unknown;
      loadMachine(raw, 'custom');
    } catch (e) {
      setError('Invalid JSON: ' + (e as Error).message);
    }
  }
  function downloadJson() {
    const blob = new Blob([JSON.stringify(machine, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = (machine.id ?? 'turin-machine') + '.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  const runtime = session.runtime;
  const inputErrors = validateInput(machine, input);
  const validNmax = /^\d+$/.test(nmax) && Number.isSafeInteger(Number(nmax)) && Number(nmax) >= 1 && Number(nmax) <= 1_000_000;
  const canExecute = mode === 'RUN' && runtime.status === 'ready' && inputErrors.length === 0 && validNmax;
  const canChange = !playing && runtime.steps === 0;
  const currentTransitions = machine.transitions.filter(t => t.from === (selected ?? runtime.state));
  const visibleTrace = session.trace.slice(-16);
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
            <button aria-pressed={mode === 'EDIT'} className={mode === 'EDIT' ? 'selected' : ''} onClick={() => { pause(); setMode('EDIT'); }}>EDIT <span>α</span></button>
          </div>
          {mode === 'EDIT' && <p className="hint">Editor preview: inspect states here. Graph editing follows in TUR-13.</p>}
        </section>
        <section className="control-section">
          <div className="section-label"><Monitor size={14}/> MACHINE</div>
          <label className="field-label" htmlFor="preset-select">PRESET</label>
          <select id="preset-select" aria-label="Preset" value={presetId} onChange={e => { const id = e.target.value; if (presets[id]) loadMachine(presets[id], id); }} >
            <option value="binary-increment">Binary increment</option>
            <option value="busy-beaver-2">Busy Beaver 2</option>
            <option value="unary-multiplication">Unary multiplication</option>
            {presetId === 'custom' && <option value="custom">Imported machine</option>}
          </select>
          <button className="action secondary full" onClick={() => fileRef.current?.click()}><FileUp size={15}/> Load JSON</button>
          <input ref={fileRef} aria-label="Machine JSON file" type="file" accept=".json,application/json" hidden onChange={e => { const file = e.target.files?.[0]; if (file) void importFile(file); e.target.value = ''; }}/>
          <button className="action secondary full" onClick={downloadJson}><ArrowDownToLine size={15}/> Export JSON</button>
          <div className="machine-facts">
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
        <CRT theme={theme} machine={machine} state={runtime.state} selected={selected} onSelect={setSelected}/>
        <div className="stage-footer"><span>CURSOR / SELECT NODE TO INSPECT</span><span>CRT: {themes.find(t => t.key === theme)?.hardware.toUpperCase()}</span></div>
      </section>
      <aside className="side-panel inspector" aria-label="State inspector">
        <div className="section-label"><Settings2 size={14}/> INSPECTOR</div>
        <p className="inspector-lead">Machine state</p>
        <div className="state-name">{selected ?? runtime.state}</div>
        <div className="state-kind">{selected === machine.initialState ? 'INITIAL' : selected === machine.acceptState ? 'ACCEPT' : selected === machine.rejectState ? 'REJECT' : 'NORMAL'} STATE</div>
        <div className="state-list">{machine.states.map(s => <button key={s} className={selected === s ? 'active' : ''} onClick={() => setSelected(s)} aria-label={'Inspect ' + s}>{s}{s === runtime.state && <span className="now">NOW</span>}</button>)}</div>
        <div className="rule-heading">OUTGOING TRANSITIONS <span>{currentTransitions.length}</span></div>
        <div className="rules">
          {currentTransitions.length ? currentTransitions.map((t,i) => <div className="rule" key={i}><div>{t.read} <span>→</span> {t.write} <span>/</span> {t.move}</div><small>TO {t.to}</small></div>) : <p className="hint">No outgoing transitions. This may be a halting state.</p>}
        </div>
      </aside>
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
