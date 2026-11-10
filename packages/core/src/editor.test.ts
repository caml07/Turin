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

  it('protects initial and halting states from accidental deletion', () => {
    for (const name of ['q0', 'qa', 'qr']) {
      expect(() => applyEdit(initial, { type: 'remove-state', name })).toThrow(/special/i);
    }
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
