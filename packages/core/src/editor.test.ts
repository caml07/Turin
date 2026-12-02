import { describe, expect, it } from 'vitest';
import { applyEdit } from './editor';
import { createRuntime, parseMachine, run, snapshotTape } from './index';

const initial = parseMachine({
  name: 'Editable', states: ['q0', 'qa', 'qr'], inputAlphabet: ['0', '1'],
  tapeAlphabet: ['0', '1', '_'], blank: '_',
  initialState: 'q0', acceptState: 'qa', rejectState: 'qr',
  transitions: [{ from: 'q0', read: '1', to: 'qa', write: '0', move: 'S' }]
});

describe('machine editor contract, independent of React', () => {
  it('adds a state and transition that the real Turing engine executes', () => {
    const withState = applyEdit(initial, { type: 'add-state', name: 'work' });
    const withRule = applyEdit(withState, {
      type: 'add-transition',
      transition: { from: 'q0', read: '0', to: 'work', write: '1', move: 'R' }
    });
    const executable = applyEdit(withRule, {
      type: 'add-transition',
      transition: { from: 'work', read: '_', to: 'qa', write: '1', move: 'S' }
    });
    const result = run(executable, createRuntime(executable, '0'), 10);
    expect(result.runtime.status).toBe('accepted');
    expect(snapshotTape(result.runtime, executable.blank)).toBe('11');
    expect(result.trace.map(t => t.to)).toEqual(['work', 'qa']);
    expect(initial.states).toEqual(['q0', 'qa', 'qr']);
  });

  it('rejects duplicate deterministic transitions with no partial edit', () => {
    expect(() => applyEdit(initial, {
      type: 'add-transition',
      transition: { from: 'q0', read: '1', to: 'qr', write: '1', move: 'L' }
    })).toThrow(/duplicate/i);
    expect(initial.transitions).toHaveLength(1);
  });

  it('renames a state and all references atomically', () => {
    const renamed = applyEdit(initial, { type: 'rename-state', oldName: 'qa', name: 'done' });
    expect(renamed.acceptState).toBe('done');
    expect(renamed.transitions[0].to).toBe('done');
    expect(renamed.states).toEqual(['q0', 'done', 'qr']);
  });

  it('deleting a normal state drops its attached transitions', () => {
    const withState = applyEdit(initial, { type: 'add-state', name: 'work' });
    const withRule = applyEdit(withState, {
      type: 'add-transition',
      transition: { from: 'q0', read: '0', to: 'work', write: '0', move: 'S' }
    });
    const result = applyEdit(withRule, { type: 'remove-state', name: 'work' });
    expect(result.states).not.toContain('work');
    expect(result.transitions).toHaveLength(1);
  });

  it('deletes the initial state and reassigns q0 to a remaining normal state', () => {
    const withWork = applyEdit(initial, { type: 'add-state', name: 'work' });
    const result = applyEdit(withWork, { type: 'remove-state', name: 'q0' });
    expect(result.states).not.toContain('q0');
    expect(result.initialState).toBe('work');
    expect(result.transitions).toHaveLength(0);
    expect(initial.initialState).toBe('q0');
  });

  it('deletes an accept or reject state without violating distinct halting roles', () => {
    for (const role of ['qa', 'qr']) {
      const result = applyEdit(initial, { type: 'remove-state', name: role });
      expect(result.states).not.toContain(role);
      expect(result.states).toHaveLength(3);
      expect(new Set([result.initialState, result.acceptState, result.rejectState]).size).toBe(3);
      expect(result.states).toContain(result.acceptState);
      expect(result.states).toContain(result.rejectState);
      expect(result.transitions.every(t => t.from !== role && t.to !== role)).toBe(true);
      expect(() => parseMachine(result)).not.toThrow();
    }
  });

  it('can replace an initial state when only the three formal states exist', () => {
    const empty = parseMachine({ ...initial, transitions: [] });
    const result = applyEdit(empty, { type: 'remove-state', name: 'q0' });
    expect(result.states).not.toContain('q0');
    expect(result.states).toHaveLength(3);
    expect(result.initialState).not.toBe(result.acceptState);
  });

  it('changes the accept role only when the target has no outgoing rules', () => {
    const withState = applyEdit(initial, { type: 'add-state', name: 'work' });
    expect(applyEdit(withState, { type: 'set-accept', name: 'work' }).acceptState).toBe('work');
    expect(() => applyEdit(initial, { type: 'set-accept', name: 'q0' })).toThrow(/halting|outgoing/i);
  });

  it('updates and removes rules using original from/read key', () => {
    const updated = applyEdit(initial, {
      type: 'update-transition', from: 'q0', read: '1',
      transition: { from: 'q0', read: '1', to: 'qr', write: '1', move: 'L' }
    });
    expect(run(updated, createRuntime(updated, '1'), 10).runtime.status).toBe('rejected');
    const removed = applyEdit(updated, { type: 'remove-transition', from: 'q0', read: '1' });
    expect(removed.transitions).toHaveLength(0);
    expect(run(removed, createRuntime(removed, '1'), 10).runtime.status).toBe('undefined');
  });
});
