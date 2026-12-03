import { parseMachine } from './index';
import type { Machine, Transition } from './index';

export type MachineEdit =
  | { type: 'add-state'; name: string }
  | { type: 'rename-state'; oldName: string; name: string }
  | { type: 'remove-state'; name: string }
  | { type: 'set-initial' | 'set-accept' | 'set-reject'; name: string }
  | { type: 'add-transition'; transition: Transition }
  | { type: 'update-transition'; from: string; read: string; transition: Transition }
  | { type: 'remove-transition'; from: string; read: string };

/**
 * Apply one atomic edit to the formal seven-tuple.
 * A failed edit throws and leaves the caller's machine untouched.
 */
export function applyEdit(machine: Machine, edit: MachineEdit): Machine {
  const next: Machine = {
    ...machine,
    states: [...machine.states],
    transitions: machine.transitions.map(t => ({ ...t }))
  };

  switch (edit.type) {
    case 'add-state': {
      if (!edit.name.trim()) throw new Error('State identifier cannot be empty');
      next.states.push(edit.name.trim());
      break;
    }
    case 'rename-state': {
      if (!edit.name.trim()) throw new Error('State identifier cannot be empty');
      const index = next.states.indexOf(edit.oldName);
      if (index === -1) throw new Error('Unknown state: ' + edit.oldName);
      const name = edit.name.trim();
      next.states[index] = name;
      if (next.initialState === edit.oldName) next.initialState = name;
      if (next.acceptState === edit.oldName) next.acceptState = name;
      if (next.rejectState === edit.oldName) next.rejectState = name;
      next.transitions = next.transitions.map(t => ({
        ...t,
        from: t.from === edit.oldName ? name : t.from,
        to: t.to === edit.oldName ? name : t.to
      }));
      break;
    }
    case 'remove-state': {
      if (!next.states.includes(edit.name)) throw new Error('Unknown state: ' + edit.name);
      const role = edit.name === next.initialState
        ? 'initialState'
        : edit.name === next.acceptState
          ? 'acceptState'
          : edit.name === next.rejectState
            ? 'rejectState'
            : null;
      next.states = next.states.filter(s => s !== edit.name);
      next.transitions = next.transitions.filter(t => t.from !== edit.name && t.to !== edit.name);
      if (role) {
        // Formal machines always need three distinct roles. Reuse a free state
        // when possible, otherwise create a fresh replacement for the role.
        const candidate = next.states.find(name =>
          name !== next.initialState &&
          name !== next.acceptState &&
          name !== next.rejectState &&
          (role === 'initialState' || !next.transitions.some(t => t.from === name))
        );
        let replacement = candidate;
        if (!replacement) {
          let index = 0;
          while (machine.states.includes('q' + index)) index++;
          replacement = 'q' + index;
          next.states.push(replacement);
        }
        next[role] = replacement;
      }
      break;
    }
    case 'set-initial':
    case 'set-accept':
    case 'set-reject': {
      if (!next.states.includes(edit.name)) throw new Error('Unknown state: ' + edit.name);
      if (edit.type === 'set-initial') next.initialState = edit.name;
      if (edit.type === 'set-accept') {
        if (next.transitions.some(t => t.from === edit.name)) {
          throw new Error('Halting states cannot have outgoing transitions; delete those rules first');
        }
        next.acceptState = edit.name;
      }
      if (edit.type === 'set-reject') {
        if (next.transitions.some(t => t.from === edit.name)) {
          throw new Error('Halting states cannot have outgoing transitions; delete those rules first');
        }
        next.rejectState = edit.name;
      }
      break;
    }
    case 'add-transition':
      next.transitions.push({ ...edit.transition });
      break;
    case 'update-transition': {
      const index = next.transitions.findIndex(t => t.from === edit.from && t.read === edit.read);
      if (index === -1) throw new Error('Unknown transition for (' + edit.from + ', ' + edit.read + ')');
      next.transitions[index] = { ...edit.transition };
      break;
    }
    case 'remove-transition': {
      const index = next.transitions.findIndex(t => t.from === edit.from && t.read === edit.read);
      if (index === -1) throw new Error('Unknown transition for (' + edit.from + ', ' + edit.read + ')');
      next.transitions.splice(index, 1);
      break;
    }
  }

  return parseMachine(next);
}
