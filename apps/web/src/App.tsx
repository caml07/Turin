import { useRef, useState } from 'react';
import { AlertCircle, ArrowDownToLine, Check, CirclePause, CirclePlay, Clock3, FileUp, RotateCcw, StepForward, TerminalSquare, Settings2, Monitor } from 'lucide-react';
import { applyEdit, createRuntime, parseMachine, readCell, snapshotTape, step, tapeCells, validateInput } from '@turin/core';
import type { Machine, MachineEdit, Runtime, TraceEntry, Transition } from '@turin/core';
import binary from '../../../presets/binary-increment.json';
import beaver from '../../../presets/busy-beaver-2.json';
import multiplication from '../../../presets/unary-multiplication.json';
import emptyMachine from '../../../presets/empty.json';
import geometry from '../../../assets/frames/photographic/processed/geometry.json';
import { useMountEffect } from './hooks';
import { StateGraph } from './StateGraph';
import type { NodePosition } from './StateGraph';

type Theme = 'phosphor' | 'amber' | 'ice' | 'paper';
type Session = { runtime: Runtime; trace: TraceEntry[] };
type Geometry = { width: number; height: number; screenBounds: { left: number; top: number; width: number; height: number } };
const themes: { key: Theme; name: string; hardware: string }[] = [
  { key: 'phosphor', name: 'Phosphor', hardware: 'IBM 5151' },
  { key: 'amber', name: 'Amber', hardware: 'Wyse 120' },
  { key: 'ice', name: 'Ice', hardware: 'iMac G3' },
  { key: 'paper', name: 'Paper', hardware: 'Atari SM124' },
];
const presets: Record<string, unknown> = {
  empty: emptyMachine,
  'binary-increment': binary,
  'busy-beaver-2': beaver,
  'unary-multiplication': multiplication
};
const initialMachine = parseMachine(binary);
const initialInput = binary.input;
const initialSession = (): Session => ({ runtime: createRuntime(initialMachine, initialInput), trace: [] });
function newRule(from: string, machine: Machine): Transition {
  const read = machine.tapeAlphabet.find(symbol => !machine.transitions.some(t => t.from === from && t.read === symbol)) ?? machine.tapeAlphabet[0];
  return { from, read, write: read, to: from, move: 'S' };
}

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
  const [nameDraft, setNameDraft] = useState('scan');
  const [ruleDraft, setRuleDraft] = useState<Transition>(() => newRule('scan', initialMachine));
  const [editingRule, setEditingRule] = useState<{ from: string; read: string } | null>(null);
  const [positions, setPositions] = useState<Record<string, NodePosition>>({});
  const [error, setError] = useState<string | null>(null);
  const [editNotice, setEditNotice] = useState<string | null>(null);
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
      setNameDraft(loaded.initialState);
      setRuleDraft(newRule(loaded.initialState, loaded));
      setEditingRule(null);
      setPositions({});
      setPresetId(id);
      commit({ runtime: next, trace: [] });
      setError(null);
      setEditNotice(null);
      setMode(id === 'empty' ? 'EDIT' : 'RUN');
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
    link.download = (presetId === 'custom' ? 'custom-machine' : machine.id ?? 'turin-machine') + '.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  function selectNode(name: string) {
    setSelected(name);
    setNameDraft(name);
    setRuleDraft(newRule(name, machineRef.current));
    setEditingRule(null);
  }
  function edit(edit: MachineEdit): boolean {
    if (mode !== 'EDIT') return false;
    try {
      const next = applyEdit(machineRef.current, edit);
      // Invalid input blocks RUN, not graph editing. Keep a safe blank runtime
      // until the input is corrected by the user.
      const inputProblems = validateInput(next, input);
      const runtime = createRuntime(next, inputProblems.length ? '' : input);
      machineRef.current = next;
      setMachine(next);
      commit({ runtime, trace: [] });
      setPresetId('custom');
      setError(inputProblems[0] ?? null);
      setEditNotice(null);
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }
  function addState(point: NodePosition) {
    const states = machineRef.current.states;
    let i = 0;
    while (states.includes('q' + i)) i++;
    const name = 'q' + i;
    if (edit({ type: 'add-state', name })) {
      setPositions(prev => ({ ...prev, [name]: point }));
      selectNode(name);
    }
  }
  function deleteState(name: string) {
    const before = machineRef.current;
    const role = name === before.initialState ? 'initialState'
      : name === before.acceptState ? 'acceptState'
        : name === before.rejectState ? 'rejectState' : null;
    if (edit({ type: 'remove-state', name })) {
      setPositions(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
      const next = machineRef.current;
      const selection = role ? next[role] : next.initialState;
      selectNode(selection);
      const label = role === 'initialState' ? 'initial state'
        : role === 'acceptState' ? 'accept state' : 'reject state';
      setEditNotice(role
        ? 'Deleted ' + name + '; reassigned ' + label + ' to ' + selection + ' to keep the machine valid.'
        : 'Deleted ' + name + ' and its connected transitions.');
    }
  }
  function renameState() {
    const oldName = selected;
    const name = nameDraft.trim();
    if (!oldName) return;
    if (edit({ type: 'rename-state', oldName, name })) {
      setPositions(prev => {
        const next = { ...prev };
        if (next[oldName]) { next[name] = next[oldName]; delete next[oldName]; }
        return next;
      });
      selectNode(name);
    }
  }
  function connectStates(from: string, to: string) {
    const current = machineRef.current;
    const read = current.tapeAlphabet.find(s => !current.transitions.some(t => t.from === from && t.read === s));
    if (!read) { setError('No available read symbol for ' + from + '; edit or delete a rule first'); return; }
    const transition: Transition = { from, to, read, write: read, move: 'S' };
    if (edit({ type: 'add-transition', transition })) {
      selectNode(from);
      setRuleDraft(transition);
      setEditingRule({ from, read });
    }
  }
  function saveRule() {
    if (!selected) return;
    const transition = { ...ruleDraft, from: selected };
    const changed = editingRule
      ? edit({ type: 'update-transition', ...editingRule, transition })
      : edit({ type: 'add-transition', transition });
    if (changed) {
      setEditingRule(null);
      setRuleDraft(newRule(selected, machineRef.current));
    }
  }
  function removeRule(t: Transition) {
    if (edit({ type: 'remove-transition', from: t.from, read: t.read })) {
      setEditingRule(null);
      setRuleDraft(newRule(t.from, machineRef.current));
    }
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
      <aside className="side-panel inspector" aria-label="State inspector">
        <div className="section-label"><Settings2 size={14}/> INSPECTOR</div>
        <p className="inspector-lead">Machine state</p>
        <div className="state-name">{selected ?? runtime.state}</div>
        <div className="state-kind">{selected === machine.initialState ? 'INITIAL' : selected === machine.acceptState ? 'ACCEPT' : selected === machine.rejectState ? 'REJECT' : 'NORMAL'} STATE</div>
        <div className="state-list">{machine.states.map(s => <button key={s} className={selected === s ? 'active' : ''} onClick={() => selectNode(s)} aria-label={'Inspect ' + s}>{s}{s === runtime.state && <span className="now">NOW</span>}</button>)}</div>
        {mode === 'EDIT' && <div className="editor-panel">
          <div className="editor-actions">
            <button className="action secondary" aria-label="Add state" onClick={() => addState({ x: 240, y: 144 })}>+ Add state</button>
            <button className="action secondary" aria-label="Delete state" disabled={!selected} onClick={() => { if (selected) deleteState(selected); }}>Delete state</button>
          </div>
          {editNotice && <p className="edit-notice" role="status">{editNotice}</p>}
          {error && <p className="edit-error" aria-live="polite">{error}</p>}
          <label className="field-label" htmlFor="state-identifier">STATE IDENTIFIER</label>
          <div className="editor-actions">
            <input id="state-identifier" aria-label="State identifier" value={nameDraft} onChange={e => setNameDraft(e.target.value)} />
            <button className="action secondary" aria-label="Rename state" disabled={!selected || !nameDraft.trim() || nameDraft === selected} onClick={renameState}>Rename</button>
          </div>
          <div className="role-actions">
            <button className="action secondary" aria-label="Set initial" disabled={!selected || selected === machine.initialState} onClick={() => { if (selected) edit({ type: 'set-initial', name: selected }); }}>Set initial</button>
            <button className="action secondary" aria-label="Set accept" disabled={!selected || selected === machine.acceptState} onClick={() => { if (selected) edit({ type: 'set-accept', name: selected }); }}>Set accept</button>
            <button className="action secondary" aria-label="Set reject" disabled={!selected || selected === machine.rejectState} onClick={() => { if (selected) edit({ type: 'set-reject', name: selected }); }}>Set reject</button>
          </div>
          <p className="hint">Halting states cannot have outgoing rules. Delete their rules before assigning a halting role.</p>
        </div>}
        <div className="rule-heading">OUTGOING TRANSITIONS <span>{currentTransitions.length}</span></div>
        <div className="rules">
          {currentTransitions.length ? currentTransitions.map((t,i) => <div className="rule" key={i}>
            <div>{t.read} <span>→</span> {t.write} <span>/</span> {t.move}</div><small>TO {t.to}</small>
            {mode === 'EDIT' && <div className="rule-actions">
              <button aria-label={'Edit rule ' + t.from + ' ' + t.read} onClick={() => { setEditingRule({ from: t.from, read: t.read }); setRuleDraft({ ...t }); }}>Edit</button>
              <button aria-label={'Delete rule ' + t.from + ' ' + t.read} onClick={() => removeRule(t)}>Delete</button>
            </div>}
          </div>) : <p className="hint">No outgoing transitions. This may be a halting state.</p>}
        </div>
        {mode === 'EDIT' && selected && ![machine.acceptState, machine.rejectState].includes(selected) && <div className="rule-editor">
          <div className="rule-heading">{editingRule ? 'EDIT TRANSITION' : 'NEW TRANSITION'}</div>
          <div className="rule-fields">
            <label>READ
              <select aria-label="Transition read" value={ruleDraft.read} onChange={e => setRuleDraft(prev => ({ ...prev, read: e.target.value }))}>
                {machine.tapeAlphabet.map(symbol => <option key={symbol} value={symbol}>{symbol}</option>)}
              </select>
            </label>
            <label>WRITE
              <select aria-label="Transition write" value={ruleDraft.write} onChange={e => setRuleDraft(prev => ({ ...prev, write: e.target.value }))}>
                {machine.tapeAlphabet.map(symbol => <option key={symbol} value={symbol}>{symbol}</option>)}
              </select>
            </label>
            <label>MOVE
              <select aria-label="Transition move" value={ruleDraft.move} onChange={e => setRuleDraft(prev => ({ ...prev, move: e.target.value as Transition['move'] }))}>
                <option value="L">L</option><option value="R">R</option><option value="S">S</option>
              </select>
            </label>
            <label className="destination-field">TO
              <select aria-label="Transition destination" value={ruleDraft.to} onChange={e => setRuleDraft(prev => ({ ...prev, to: e.target.value }))}>
                {machine.states.map(name => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
          </div>
          <div className="editor-actions">
            <button className="action primary" aria-label={editingRule ? 'Save rule' : 'Add rule'} onClick={saveRule}>{editingRule ? 'Save rule' : '+ Add rule'}</button>
            {editingRule && <button className="action secondary" aria-label="Cancel rule edit" onClick={() => { setEditingRule(null); setRuleDraft(newRule(selected, machine)); }}>Cancel</button>}
          </div>
        </div>}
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
