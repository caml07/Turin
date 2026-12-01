import { readCell, snapshotTape, tapeCells } from '@turin/core';
import type { Machine, RunResult, Runtime, TraceEntry } from '@turin/core';

export function formatTape(runtime: Runtime, blank: string, radius = 8): string {
  const cells = tapeCells(runtime, blank, radius);
  const content = cells.map(c => c.symbol).join(' ');
  const caret = ' '.repeat(radius * 2) + '^';
  return 'TAPE:  ' + content + '\n       ' + caret + '\nHEAD INDEX: ' + runtime.head +
    '   READ: ' + readCell(runtime, runtime.head, blank) + '   STATE: ' + runtime.state + '   STEP: ' + runtime.steps;
}

export function formatTrace(entry: TraceEntry): string {
  return 'STEP ' + String(entry.step).padStart(3, '0') +
    '  (' + entry.from + ', ' + entry.read + ') -> (' + entry.to +
    ', ' + entry.write + ', ' + entry.move + ')  HEAD ' +
    entry.headBefore + ' -> ' + entry.headAfter;
}

export function formatSummary(machine: Machine, runtime: Runtime): string {
  return 'STATUS: ' + runtime.status.toUpperCase() +
    '\nSTEPS: ' + runtime.steps +
    '\nSTATE: ' + runtime.state +
    '\nOUTPUT: ' + snapshotTape(runtime, machine.blank) +
    (runtime.message ? '\nINFO: ' + runtime.message : '');
}

export function formatRun(machine: Machine, result: RunResult): string {
  return [
    'TURIN // ' + machine.name,
    '',
    ...result.trace.map(formatTrace),
    '',
    formatTape(result.runtime, machine.blank),
    '',
    formatSummary(machine, result.runtime)
  ].join('\n');
}
