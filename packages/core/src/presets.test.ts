import { describe, expect, it } from 'vitest';
import { createRuntime, parseMachine, run, snapshotTape } from './index';
import beaver from '../../../presets/busy-beaver-2.json';

describe('Busy Beaver two-state machine', () => {
  it('halts after six transitions leaving four ones', () => {
    const machine = parseMachine(beaver);
    const result = run(machine, createRuntime(machine, ''), 100);
    expect(result.runtime.status).toBe('accepted');
    expect(result.runtime.steps).toBe(6);
    expect(snapshotTape(result.runtime, machine.blank)).toBe('1111');
  });
});
