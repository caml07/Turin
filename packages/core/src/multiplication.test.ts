import { describe, it, expect } from 'vitest';
import multiplication from '../../../presets/unary-multiplication.json';
import { createRuntime, parseMachine, run, snapshotTape } from './index';

describe('unary multiplication machine (real delta transitions)', () => {
  const machine = parseMachine(multiplication);
  const examples = [
    ['11#111', '111111', 2, 3],
    ['111#11', '111111', 3, 2],
    ['1#1111', '1111', 1, 4],
    ['1111#1', '1111', 4, 1],
    ['1#1', '1', 1, 1],
    ['#111', '', 0, 3],
    ['111#', '', 3, 0],
    ['#', '', 0, 0],
    ['111#111', '111111111', 3, 3]
  ] as const;
  for (const [input, output, left, right] of examples) {
    it(`${left} x ${right} outputs ${JSON.stringify(output)}`, () => {
      const start = createRuntime(machine, input);
      const result = run(machine, start, 5000);
      expect(result.runtime.status).toBe('accepted');
      expect(snapshotTape(result.runtime, machine.blank)).toBe(output);
      expect(result.runtime.steps).toBeGreaterThan(0);
      expect(result.trace.length).toBe(result.runtime.steps);
      expect(start.steps).toBe(0);
    });
  }
  for (const input of ['', '111', '11##11', '1#1#1', '##']) {
    it(`rejects malformed unary multiplication input ${JSON.stringify(input)}`, () => {
      const result = run(machine, createRuntime(machine, input), 5000);
      expect(result.runtime.status).toBe('rejected');
    });
  }
  it('honors the bounded step limit and returns a distinct status', () => {
    const result = run(machine, createRuntime(machine, '11#111'), 5);
    expect(result.runtime.status).toBe('step-limit');
    expect(result.runtime.steps).toBe(5);
  });
});
