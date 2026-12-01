export type Move = 'L' | 'R' | 'S';
export type HaltStatus = 'accepted' | 'rejected' | 'undefined' | 'step-limit';
export type Status = 'ready' | HaltStatus;

export interface Transition {
  from: string;
  read: string;
  to: string;
  write: string;
  move: Move;
}

export interface Machine {
  id?: string;
  name: string;
  description?: string;
  input?: string;
  states: string[];
  inputAlphabet: string[];
  tapeAlphabet: string[];
  blank: string;
  initialState: string;
  acceptState: string;
  rejectState: string;
  transitions: Transition[];
}

export interface Runtime {
  tape: Map<number, string>;
  head: number;
  state: string;
  steps: number;
  status: Status;
  message?: string;
}

export interface TraceEntry {
  step: number;
  from: string;
  to: string;
  read: string;
  write: string;
  move: Move;
  headBefore: number;
  headAfter: number;
}

export interface StepResult {
  runtime: Runtime;
  trace: TraceEntry | null;
}

export interface RunResult {
  runtime: Runtime;
  trace: TraceEntry[];
}

function object(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(label + ' must be an object');
  }
  return value as Record<string, unknown>;
}
function fieldString(value: unknown, name: string): string {
  if (typeof value !== 'string' || !value) throw new Error(name + ' must be a nonempty string');
  return value;
}
function symbols(value: unknown, name: string): string[] {
  if (!Array.isArray(value) || value.some(v => typeof v !== 'string' || Array.from(v).length !== 1)) {
    throw new Error(name + ' must contain single-character symbols');
  }
  if (new Set(value).size !== value.length) throw new Error(name + ' contains duplicate symbols');
  return [...value];
}
function strings(value: unknown, name: string): string[] {
  if (!Array.isArray(value) || value.some(v => typeof v !== 'string' || !v)) {
    throw new Error(name + ' must contain nonempty state names');
  }
  if (new Set(value).size !== value.length) throw new Error(name + ' contains duplicate states');
  return [...value];
}

/** Normalize and validate untrusted machine definitions at the JSON boundary. */
export function parseMachine(raw: unknown): Machine {
  const value = object(raw, 'Machine');
  const states = strings(value.states, 'states');
  const inputAlphabet = symbols(value.inputAlphabet, 'inputAlphabet');
  const tapeAlphabet = symbols(value.tapeAlphabet, 'tapeAlphabet');
  const blank = fieldString(value.blank, 'blank');
  if (Array.from(blank).length !== 1 || !tapeAlphabet.includes(blank)) {
    throw new Error('blank must be a single symbol in tapeAlphabet');
  }
  if (inputAlphabet.includes(blank)) throw new Error('blank cannot occur in inputAlphabet');
  for (const symbol of inputAlphabet) {
    if (!tapeAlphabet.includes(symbol)) throw new Error('inputAlphabet symbol is not in tapeAlphabet: ' + symbol);
  }

  const initialState = fieldString(value.initialState, 'initialState');
  const acceptState = fieldString(value.acceptState, 'acceptState');
  const rejectState = fieldString(value.rejectState, 'rejectState');
  for (const state of [initialState, acceptState, rejectState]) {
    if (!states.includes(state)) throw new Error('Unknown state: ' + state);
  }
  if (new Set([initialState, acceptState, rejectState]).size !== 3) {
    throw new Error('initial, accept and reject states must be distinct');
  }
  if (!Array.isArray(value.transitions)) throw new Error('transitions must be an array');

  const keys = new Set<string>();
  const transitions: Transition[] = value.transitions.map((rawTransition, index) => {
    const t = object(rawTransition, 'transition ' + index);
    const from = fieldString(t.from, 'transition.from');
    const to = fieldString(t.to, 'transition.to');
    const read = fieldString(t.read, 'transition.read');
    const write = fieldString(t.write, 'transition.write');
    const move = t.move;
    if (!states.includes(from) || !states.includes(to)) throw new Error('Unknown state in transition ' + index);
    if (!tapeAlphabet.includes(read) || !tapeAlphabet.includes(write)) {
      throw new Error('Transition read/write symbol not in tapeAlphabet at ' + index);
    }
    if (move !== 'L' && move !== 'R' && move !== 'S') throw new Error('Invalid move at transition ' + index);
    if (from === acceptState || from === rejectState) throw new Error('No transitions allowed from halting states');
    const key = JSON.stringify([from, read]);
    if (keys.has(key)) throw new Error('Duplicate transition for (' + from + ', ' + read + ')');
    keys.add(key);
    return { from, read, to, write, move };
  });

  return {
    id: typeof value.id === 'string' ? value.id : undefined,
    name: typeof value.name === 'string' ? value.name : 'Untitled machine',
    description: typeof value.description === 'string' ? value.description : undefined,
    input: typeof value.input === 'string' ? value.input : undefined,
    states, inputAlphabet, tapeAlphabet, blank, initialState, acceptState, rejectState, transitions
  };
}

export function validateInput(machine: Machine, input: string): string[] {
  const errors: string[] = [];
  for (const symbol of Array.from(input)) {
    if (!machine.inputAlphabet.includes(symbol)) {
      errors.push('Symbol ' + JSON.stringify(symbol) + ' is not in input alphabet Sigma');
    }
  }
  return errors;
}

export function createRuntime(machine: Machine, input: string): Runtime {
  const errors = validateInput(machine, input);
  if (errors.length) throw new Error(errors.join('; '));
  const tape = new Map<number, string>();
  Array.from(input).forEach((symbol, index) => {
    if (symbol !== machine.blank) tape.set(index, symbol);
  });
  return { tape, head: 0, state: machine.initialState, steps: 0, status: 'ready' };
}

export function readCell(runtime: Runtime, position: number, blank: string): string {
  return runtime.tape.get(position) ?? blank;
}

function haltStatus(machine: Machine, state: string): Status {
  if (state === machine.acceptState) return 'accepted';
  if (state === machine.rejectState) return 'rejected';
  return 'ready';
}

export function step(machine: Machine, runtime: Runtime, maxSteps: number): StepResult {
  if (!Number.isSafeInteger(maxSteps) || maxSteps < 1) throw new Error('Nmax must be a positive safe integer');
  if (runtime.status !== 'ready') return { runtime, trace: null };
  if (runtime.steps >= maxSteps) {
    return { runtime: { ...runtime, status: 'step-limit', message: 'Nmax reached' }, trace: null };
  }
  const read = readCell(runtime, runtime.head, machine.blank);
  const transition = machine.transitions.find(t => t.from === runtime.state && t.read === read);
  if (!transition) {
    return {
      runtime: { ...runtime, status: 'undefined', message: 'No transition for (' + runtime.state + ', ' + read + ')' },
      trace: null
    };
  }
  const tape = new Map(runtime.tape);
  if (transition.write === machine.blank) tape.delete(runtime.head);
  else tape.set(runtime.head, transition.write);
  const head = runtime.head + (transition.move === 'L' ? -1 : transition.move === 'R' ? 1 : 0);
  const steps = runtime.steps + 1;
  let status = haltStatus(machine, transition.to);
  if (status === 'ready' && steps >= maxSteps) status = 'step-limit';
  const nextRuntime: Runtime = {
    tape, head, state: transition.to, steps, status,
    ...(status === 'step-limit' ? { message: 'Nmax reached' } : {})
  };
  return {
    runtime: nextRuntime,
    trace: {
      step: steps, from: runtime.state, to: transition.to,
      read: transition.read, write: transition.write, move: transition.move,
      headBefore: runtime.head, headAfter: head
    }
  };
}

export function run(machine: Machine, initial: Runtime, maxSteps: number): RunResult {
  let runtime = initial;
  const trace: TraceEntry[] = [];
  while (runtime.status === 'ready') {
    const result = step(machine, runtime, maxSteps);
    runtime = result.runtime;
    if (result.trace) trace.push(result.trace);
  }
  return { runtime, trace };
}

export function snapshotTape(runtime: Runtime, blank: string): string {
  if (runtime.tape.size === 0) return '';
  let min = Infinity, max = -Infinity;
  for (const index of runtime.tape.keys()) {
    min = Math.min(min, index);
    max = Math.max(max, index);
  }
  let text = '';
  for (let i = min; i <= max; i++) text += readCell(runtime, i, blank);
  return text;
}

export function tapeCells(runtime: Runtime, blank: string, radius = 7, center = runtime.head): Array<{ index: number; symbol: string; active: boolean }> {
  const result: Array<{ index: number; symbol: string; active: boolean }> = [];
  for (let index = center - radius; index <= center + radius; index++) {
    result.push({ index, symbol: readCell(runtime, index, blank), active: index === runtime.head });
  }
  return result;
}

export { applyEdit } from './editor';
export type { MachineEdit } from './editor';
