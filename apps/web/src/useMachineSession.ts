import { useRef, useState } from 'react';
import { applyEdit, createRuntime, parseMachine, step, validateInput } from '@turin/core';
import type { Machine, MachineEdit, Runtime, StepResult, TraceEntry, Transition } from '@turin/core';
import catalog from '../../../presets.json';
import emptyMachine from '../../../presets/empty.json';
import { useMountEffect } from './hooks';
import type { NodePosition } from './StateGraph';
import type { SavedMachine } from './workspaceStorage';
import type { WorkspaceEvents } from './useWorkspace';

export type Theme = 'phosphor' | 'amber' | 'ice' | 'paper';
type Session = { runtime: Runtime; trace: TraceEntry[] };
export const teachingPhases = ['READ', 'ROUTE', 'WRITE', 'MOVE', 'STATE'] as const;
type TeachingPreview = { phase: typeof teachingPhases[number]; result: StepResult };
export const themes: { key: Theme; name: string; hardware: string }[] = [
  { key: 'phosphor', name: 'Phosphor', hardware: 'IBM 5151' },
  { key: 'amber', name: 'Amber', hardware: 'Wyse 120' },
  { key: 'ice', name: 'Ice', hardware: 'iMac G3' },
  { key: 'paper', name: 'Paper', hardware: 'Atari SM124' },
];
export const presets: Record<string, unknown> = {
  empty: emptyMachine,
  ...Object.fromEntries(catalog.map(machine => [machine.id, machine]))
};
const initialMachine = parseMachine(presets['binary-increment']);
const initialInput = initialMachine.input ?? '';
export function newRule(from: string, machine: Machine): Transition {
  const read = machine.tapeAlphabet.find(symbol => !machine.transitions.some(t => t.from === from && t.read === symbol)) ?? machine.tapeAlphabet[0];
  return { from, read, write: read, to: from, move: 'S' };
}

export function useMachineSession(restored?: SavedMachine | null, persistence?: WorkspaceEvents) {
  const initial = restored?.machine ?? initialMachine;
  const initialValue = restored?.input ?? initialInput;
  const initialRole = initial.initialState;
  const [theme, setTheme] = useState<Theme>('phosphor');
  const [machine, setMachine] = useState<Machine>(initial);
  const machineRef = useRef(machine);
  const [presetId, setPresetId] = useState(restored ? restored.key.startsWith('saved:') ? 'custom' : restored.key : 'binary-increment');
  const [input, setInput] = useState(initialValue);
  const [nmax, updateNmax] = useState(String(restored?.nmax ?? 1000));
  const nmaxRef = useRef(restored?.nmax ?? 1000);
  const [speed, updateSpeed] = useState(restored?.speed ?? 3);
  const [playing, setPlaying] = useState(false);
  const [teaching, setTeaching] = useState(false);
  const [preview, setPreview] = useState<TeachingPreview | null>(null);
  const previewRef = useRef<TeachingPreview | null>(null);
  const [mode, updateMode] = useState<'RUN' | 'EDIT'>(restored?.mode ?? 'RUN');
  const [selected, setSelected] = useState<string | null>(initialRole);
  const [nameDraft, setNameDraft] = useState(initialRole);
  const [ruleDraft, setRuleDraft] = useState<Transition>(() => newRule(initialRole, initial));
  const [editingRule, setEditingRule] = useState<{ from: string; read: string } | null>(null);
  const [positions, updatePositions] = useState<Record<string, NodePosition>>(restored?.positions ?? {});
  const positionsRef = useRef(positions);
  const [error, setError] = useState<string | null>(null);
  const [editNotice, setEditNotice] = useState<string | null>(null);
  const [session, setSession] = useState<Session>(()=>({runtime:createRuntime(initial,initialValue),trace:[]}));
  const [sessionVersion, setSessionVersion] = useState(0);
  const sessionRef = useRef(session);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function setPositions(next: Record<string,NodePosition> | ((old:Record<string,NodePosition>)=>Record<string,NodePosition>)) {
    const value = typeof next === 'function' ? next(positionsRef.current) : next;
    positionsRef.current = value; updatePositions(value); persistence?.changed({positions:value});
  }
  function setMode(value: 'RUN' | 'EDIT') { updateMode(value); persistence?.changed({mode:value}); }
  function setSpeed(value: number) { updateSpeed(value); persistence?.changed({speed:value}); }
  function setNmax(value: string) { updateNmax(value); if (/^\d+$/.test(value)&&Number(value)>=1&&Number(value)<=1000000) persistence?.changed({nmax:Number(value)}); }
  function pause() {
    if (timerRef.current !== null) clearInterval(timerRef.current);
    timerRef.current = null;
    setPlaying(false);
    showPreview(null);
  }
  function showPreview(value: TeachingPreview | null) {
    previewRef.current = value;
    setPreview(value);
  }
  function toggleTeaching() {
    pause();
    setTeaching(value => !value);
  }
  useMountEffect(() => () => {
    if (timerRef.current !== null) clearInterval(timerRef.current);
  });
  function commit(next: Session) {
    sessionRef.current = next;
    setSession(next);
  }
  function finishStep(result: StepResult) {
    const current = sessionRef.current;
    showPreview(null);
    const trace = result.trace ? [...current.trace, result.trace] : current.trace;
    commit({ runtime: result.runtime, trace });
    if (result.runtime.status !== 'ready') { pause(); persistence?.halted(machineRef.current,input,result.runtime,trace); }
    if (teaching && result.trace) showPreview({ phase: 'STATE', result });
  }
  function advance() {
    const current = sessionRef.current.runtime;
    if (current.status !== 'ready') { pause(); return; }
    const pending = previewRef.current?.phase === 'STATE' ? null : previewRef.current;
    const result = pending?.result ?? step(machineRef.current, current, nmaxRef.current);
    if (!teaching || pending?.phase === 'MOVE' || (pending && !result.trace)) {
      finishStep(result);
      return;
    }
    const phase = pending ? teachingPhases[teachingPhases.indexOf(pending.phase) + 1] : 'READ';
    showPreview({ phase, result });
  }
  function play() {
    if (playing || sessionRef.current.runtime.status !== 'ready' || mode !== 'RUN' || !validNmax || inputErrors.length > 0) return;
    setError(null);
    timerRef.current = setInterval(advance, teaching ? 850 : Math.round(1000 / speed));
    setPlaying(true);
  }
  function reset(inputValue = input, selectedMachine = machine) {
    pause();
    try {
      const next = createRuntime(selectedMachine, inputValue);
      commit({ runtime: next, trace: [] });
      setSessionVersion(v => v + 1);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function loadMachine(raw: unknown, id: string, saved?: SavedMachine) {
    pause();
    try {
      const loaded = parseMachine(raw);
      const nextInput = saved?.input ?? loaded.input ?? '';
      const next = createRuntime(loaded, nextInput);
      machineRef.current = loaded;
      setMachine(loaded);
      setInput(nextInput);
      setSelected(loaded.initialState);
      setNameDraft(loaded.initialState);
      setRuleDraft(newRule(loaded.initialState, loaded));
      setEditingRule(null);
      const nextPositions = saved?.positions ?? {};
      positionsRef.current = nextPositions; updatePositions(nextPositions);
      setPresetId(id.startsWith('saved:')?'custom':id);
      if (persistence) {
        const limit = saved?.nmax ?? 1000;
        updateNmax(String(limit)); nmaxRef.current = limit; updateSpeed(saved?.speed ?? 3);
        persistence.loaded(loaded,id,saved);
      }
      commit({ runtime: next, trace: [] });
      setSessionVersion(v => v + 1);
      setError(null);
      setEditNotice(null);
      updateMode(saved?.mode ?? (id === 'empty' ? 'EDIT' : 'RUN'));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function changeInput(value: string) {
    pause();
    setInput(value);
    const errors = validateInput(machineRef.current, value);
    if (errors.length) {
      setError(errors[0]);
      return;
    }
    persistence?.changed({input:value});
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
    const blob = new Blob([JSON.stringify({ ...machine, input: validateInput(machine, input).length ? undefined : input }, null, 2) + '\n'], { type: 'application/json' });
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
      setSessionVersion(v => v + 1);
      setPresetId('custom');
      persistence?.edited(next,inputProblems.length ? '' : input);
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
  const canChange = !playing && !preview && runtime.steps === 0;
  const currentTransitions = machine.transitions.filter(t => t.from === (selected ?? runtime.state));
  const visibleTrace = session.trace.slice(-16);
  return { sessionVersion,theme,setTheme,machine,presetId,input,nmax,setNmax,nmaxRef,speed,setSpeed,playing,setPlaying,mode,setMode,selected,nameDraft,setNameDraft,ruleDraft,setRuleDraft,editingRule,setEditingRule,positions,setPositions,error,setError,editNotice,session,timerRef,fileRef,pause,advance,play,reset,loadMachine,changeInput,importFile,downloadJson,selectNode,edit,addState,deleteState,renameState,connectStates,saveRule,removeRule,runtime,inputErrors,validNmax,canExecute,canChange,currentTransitions,visibleTrace,teaching,preview,toggleTeaching };
}
