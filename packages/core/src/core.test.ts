import { describe, expect, it } from 'vitest';
import { createRuntime, parseMachine, run, step, validateInput, readCell, snapshotTape, tapeCells } from './index';
import binary from '../../../presets/binary-increment.json';

const demo = {
  name: 'Write then stop',
  states: ['q0', 'qa', 'qr'],
  inputAlphabet: ['0', '1'],
  tapeAlphabet: ['0', '1', '_'],
  blank: '_',
  initialState: 'q0',
  acceptState: 'qa',
  rejectState: 'qr',
  transitions: [
    { from: 'q0', read: '1', to: 'qa', write: '0', move: 'S' },
    { from: 'q0', read: '0', to: 'qr', write: '1', move: 'L' },
    { from: 'q0', read: '_', to: 'qa', write: '_', move: 'R' },
  ],
};

describe('machine contract', () => {
  it('loads a valid seven-tuple and validates input', () => {
    const machine = parseMachine(demo);
    expect(machine.initialState).toBe('q0');
    expect(validateInput(machine, '101')).toEqual([]);
    expect(validateInput(machine, '102')[0]).toMatch(/not in input alphabet/i);
  });
  it('rejects ambiguous transitions and invalid formal definitions', () => {
    expect(() => parseMachine({ ...demo, transitions: [...demo.transitions, demo.transitions[0]] })).toThrow(/duplicate/i);
    expect(() => parseMachine({ ...demo, tapeAlphabet: ['0','1'] })).toThrow(/blank/i);
    expect(() => parseMachine({ ...demo, transitions: [{ from:'q0',read:'1',to:'missing',write:'1',move:'S'}] })).toThrow(/unknown state/i);
    expect(() => parseMachine({ ...demo, transitions: [{ from:'q0',read:'1',to:'qa',write:'1',move:'X'}] })).toThrow(/move/i);
  });
});

describe('pure one-tape runtime', () => {
  const machine = parseMachine(demo);
  it('writes and holds head on S, then stops in accept', () => {
    const result = step(machine, createRuntime(machine, '1'), 10);
    expect(result.runtime.status).toBe('accepted');
    expect(result.runtime.head).toBe(0);
    expect(readCell(result.runtime, 0, machine.blank)).toBe('0');
    expect(result.trace?.move).toBe('S');
    expect(result.runtime.steps).toBe(1);
  });
  it('moves left into negative coordinates and rejects', () => {
    const result = step(machine, createRuntime(machine, '0'), 10);
    expect(result.runtime.status).toBe('rejected');
    expect(result.runtime.head).toBe(-1);
    expect(readCell(result.runtime, -1, machine.blank)).toBe('_');
  });
  it('distinguishes missing transitions from rejection', () => {
    const m = parseMachine({ ...demo, transitions: [] });
    const result = step(m, createRuntime(m, '1'), 10);
    expect(result.runtime.status).toBe('undefined');
    expect(result.runtime.steps).toBe(0);
    expect(result.trace).toBeNull();
  });
  it('reports exhausted limit without reporting rejection', () => {
    const loop = parseMachine({ ...demo, transitions: [{ from:'q0',read:'1',to:'q0',write:'1',move:'S'}] });
    const result = run(loop, createRuntime(loop, '1'), 3);
    expect(result.runtime.status).toBe('step-limit');
    expect(result.runtime.steps).toBe(3);
    expect(result.trace).toHaveLength(3);
  });
  it('does not change its input runtime when stepping', () => {
    const before = createRuntime(machine, '1');
    step(machine, before, 20);
    expect(before.steps).toBe(0);
    expect(readCell(before, 0, machine.blank)).toBe('1');
  });
});

describe('binary increment example', () => {
  const machine = parseMachine(binary);
  for (const [input, output] of [['1011','1100'],['111','1000'],['0','1'],['','1']]) {
    it(JSON.stringify(input) + ' increments to ' + output, () => {
      const result = run(machine, createRuntime(machine, input), 100);
      expect(result.runtime.status).toBe('accepted');
      expect(snapshotTape(result.runtime, machine.blank)).toBe(output);
      expect(result.trace.length).toBeGreaterThan(0);
    });
  }
});


it('reads a distant tape window without moving the real head or allocating blank cells', () => {
  const machine = parseMachine(demo);
  const runtime = createRuntime(machine, '1');
  expect(tapeCells(runtime, machine.blank, 1, -100)).toEqual([
    {index:-101,symbol:'_',active:false}, {index:-100,symbol:'_',active:false}, {index:-99,symbol:'_',active:false}
  ]);
  expect(runtime.head).toBe(0);
  expect(runtime.tape.size).toBe(1);
  expect(tapeCells(runtime,machine.blank,1,1)[0]).toEqual({index:0,symbol:'1',active:true});
});
