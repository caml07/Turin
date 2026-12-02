import { describe, expect, it } from 'vitest';
import { formatRun, formatTape } from './format';
import { createRuntime, parseMachine, run } from '@turin/core';
import binary from '../../../presets/binary-increment.json';

describe('ASCII CLI formatting', () => {
  const machine = parseMachine(binary);
  it('marks the actual head position with a visible caret', () => {
    const text = formatTape(createRuntime(machine, '1011'), machine.blank, 2);
    expect(text).toContain('TAPE');
    expect(text).toContain('^');
    expect(text).toContain('HEAD INDEX: 0');
    expect(text).toContain('1 0 1');
  });
  it('shows a trace and the actual computed result', () => {
    const result = run(machine, createRuntime(machine, '1011'), 100);
    const text = formatRun(machine, result);
    expect(text).toContain('ACCEPTED');
    expect(text).toContain('OUTPUT: 1100');
    expect(text).toMatch(/STEP\s+001/);
    expect(text).toContain('scan');
  });
});
