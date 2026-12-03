import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { createRuntime, parseMachine, step } from '@turin/core';
import type { Machine, TraceEntry } from '@turin/core';
import presets from '../../../presets.json';
import { formatSummary, formatTape, formatTrace } from './format';

const commands = [
  '[Enter/S] Step  [R] Run  [P] Play/Pause  [X] Reset  [Q] Quit',
  '[1] Binary  [2] Busy Beaver  [3] Multiplication',
  'i <input>  n <limit>  l <JSON path>  t (transitions)  h (help)',
];

export async function tui(): Promise<void> {
  const machines = presets.map(parseMachine);
  let machine = machines[0];
  let input = machine.input ?? '';
  let runtime = createRuntime(machine, input);
  let limit = 1000;
  let trace: TraceEntry[] = [];
  let notice = '';
  let showRules = false;
  let playing: ReturnType<typeof setInterval> | undefined;
  const terminal = Boolean(process.stdin.isTTY && process.stdout.isTTY);
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });

  function reset(next: Machine, value: string): void {
    const initial = createRuntime(next, value);
    machine = next;
    input = value;
    runtime = initial;
    trace = [];
    showRules = false;
  }

  function tick(): void {
    const result = step(machine, runtime, limit);
    runtime = result.runtime;
    if (result.trace) {
      trace.push(result.trace);
      if (trace.length > 8) trace.shift();
    }
  }

  function pause(): void {
    if (playing !== undefined) clearInterval(playing);
    playing = undefined;
  }

  function render(): void {
    const width = Math.max(24, Math.min(78, process.stdout.columns || 78));
    const bar = '='.repeat(width);
    const radius = Math.max(2, Math.min(12, Math.floor((width - 12) / 2)));
    const heading = 'TURIN // TERMINAL WORKBENCH';
    const lines = [
      bar, heading, bar,
      'MACHINE: ' + machine.name,
      'INPUT: ' + JSON.stringify(input) + '   NMAX: ' + limit,
      'STATUS: ' + (playing !== undefined ? 'PLAYING' : runtime.status.toUpperCase()),
      '',
      formatTape(runtime, machine.blank, radius),
      '',
      'RECENT TRANSITIONS',
      ...(trace.length ? trace.map(formatTrace) : ['(no steps yet)']),
      ...(runtime.status !== 'ready' ? ['', formatSummary(machine, runtime)] : []),
      ...(showRules ? ['', 'Q: ' + machine.states.join(', '),
        'Sigma: ' + machine.inputAlphabet.join(' '),
        'Gamma: ' + machine.tapeAlphabet.join(' '),
        'Initial: ' + machine.initialState + ' | Accept: ' + machine.acceptState + ' | Reject: ' + machine.rejectState,
        ...machine.transitions.map(t => '(' + t.from + ', ' + t.read + ') -> (' + t.to + ', ' + t.write + ', ' + t.move + ')')] : []),
      '', bar, ...commands, ...(notice ? ['INFO: ' + notice] : []), '> ',
    ];
    if (terminal) process.stdout.write('\x1b[2J\x1b[H');
    process.stdout.write(lines.join('\n'));
    if (!terminal) process.stdout.write('\n');
  }

  render();
  try {
    for await (const line of rl) {
      const command = line.trim();
      const key = command.toLowerCase();
      const arg = command.slice(2);
      notice = '';
      if (key === 'q') break;
      if (key === 'p' && terminal) {
        if (playing !== undefined) pause();
        else if (runtime.status === 'ready') {
          playing = setInterval(() => {
            tick();
            if (runtime.status !== 'ready') pause();
            render();
          }, 100);
        }
        render();
        continue;
      }
      pause();
      try {
        if (key === '' || key === 's') tick();
        else if (key === 'r' || key === 'p') {
          while (runtime.status === 'ready') tick();
        } else if (key === 'x') reset(machine, input);
        else if (['1', '2', '3'].includes(key)) {
          const next = machines[Number(key) - 1];
          reset(next, next.input ?? '');
        } else if (key === 'i' || key.startsWith('i ')) {
          reset(machine, arg);
        } else if (key.startsWith('n ')) {
          const next = Number(arg);
          if (!Number.isSafeInteger(next) || next < 1 || next > 10000)
            throw new Error('Nmax must be an integer between 1 and 10000');
          limit = next;
          reset(machine, input);
        } else if (key.startsWith('l ')) {
          const next = parseMachine(JSON.parse(await readFile(arg, 'utf8')));
          reset(next, next.input ?? '');
        } else if (key === 't') showRules = !showRules;
        else if (key === 'h') notice = 'Type a command and press Enter. Use i alone for empty input.';
        else notice = 'Unknown command. Type h for help.';
      } catch (error) {
        notice = error instanceof Error ? error.message : String(error);
      }
      render();
    }
  } finally {
    pause();
    rl.close();
    process.stdout.write('\nTURIN // SESSION CLOSED\n');
  }
}
