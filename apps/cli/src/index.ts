#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { createRuntime, parseMachine, step } from '@turin/core';
import { formatSummary, formatTape, formatTrace } from './format';
import { tui } from './tui';

const HELP = [
  'TURIN / TURING MACHINE SIMULATOR',
  '',
  'Usage:',
  '  turin --machine presets/binary-increment.json --input 1011 [--mode run|step] [--nmax 1000]',
  '  turin --help',
  '  turin --tui (interactive terminal workbench)',
  '',
  'Defaults: --machine presets/binary-increment.json, --mode run, --nmax 1000.',
  'Step mode waits for Enter before each transition (q to stop); run prints every transition and tape without waiting.'
].join('\n');

function option(args: string[], name: string): string | undefined {
  const i = args.indexOf(name);
  if (i < 0) return undefined;
  if (i + 1 >= args.length || args[i + 1].startsWith('--')) throw new Error('Missing value for ' + name);
  return args[i + 1];
}

export async function main(args = process.argv.slice(2)): Promise<void> {
  if (args.includes('--tui')) {
    await tui();
    return;
  }
  if (args.includes('--help') || args.includes('-h')) {
    console.log(HELP);
    return;
  }
  const file = option(args, '--machine') ?? 'presets/binary-increment.json';
  const mode = option(args, '--mode') ?? 'run';
  if (mode !== 'run' && mode !== 'step') throw new Error('--mode must be run or step');
  const nmaxValue = option(args, '--nmax') ?? '1000';
  const nmax = Number(nmaxValue);
  if (!Number.isSafeInteger(nmax) || nmax < 1) throw new Error('--nmax must be a positive integer');
  const raw = JSON.parse(await readFile(file, 'utf8')) as unknown;
  const machine = parseMachine(raw);
  const input = option(args, '--input') ?? machine.input ?? '';
  let runtime = createRuntime(machine, input);
  console.log('TURIN // ' + machine.name);
  console.log('INPUT: ' + JSON.stringify(input));
  console.log(formatTape(runtime, machine.blank));
  const terminal = mode === 'step' ? createInterface({ input: process.stdin, crlfDelay: Infinity }) : null;
  const lines = terminal?.[Symbol.asyncIterator]();
  try {
    while (runtime.status === 'ready') {
      if (lines) {
        console.log('Enter = step / q = quit');
        const command = await lines.next();
        if (command.done || command.value.trim().toLowerCase() === 'q') {
          console.log('STOPPED BY USER / STEPS: ' + runtime.steps + ' / STATE: ' + runtime.state);
          return;
        }
        if (command.value.trim() !== '') continue;
      }
      const result = step(machine, runtime, nmax);
      runtime = result.runtime;
      if (result.trace) console.log('\n' + formatTrace(result.trace));
      console.log(formatTape(runtime, machine.blank));
    }
    console.log('\n' + formatSummary(machine, runtime));
  } finally {
    terminal?.close();
  }
}

if (process.argv[1] && /(?:index\.ts|cli\.mjs)$/.test(process.argv[1])) {
  main().catch((error: unknown) => {
    console.error('TURIN ERROR: ' + (error instanceof Error ? error.message : String(error)));
    process.exitCode = 1;
  });
}
