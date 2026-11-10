import { describe, expect, it } from 'vitest';
import { createRuntime, parseMachine, run, snapshotTape } from './index';
import beaver from '../../../presets/busy-beaver-2.json';
import empty from '../../../presets/empty.json';

describe('Busy Beaver two-state machine', () => {
  it('halts after six transitions leaving four ones', () => {
    const machine = parseMachine(beaver);
    const result = run(machine, createRuntime(machine, ''), 100);
    expect(result.runtime.status).toBe('accepted');
    expect(result.runtime.steps).toBe(6);
    expect(snapshotTape(result.runtime, machine.blank)).toBe('1111');
  });
});

describe('Empty editor template', () => {
  it('is a valid deterministic machine with no rules and safe undefined halt', () => {
    const machine = parseMachine(empty);
    expect(machine.transitions).toHaveLength(0);
    expect(machine.states).toEqual(['q0', 'accept', 'reject']);
    const result = run(machine, createRuntime(machine, ''), 100);
    expect(result.runtime.status).toBe('undefined');
    expect(result.runtime.steps).toBe(0);
    expect(result.trace).toEqual([]);
  });
});
