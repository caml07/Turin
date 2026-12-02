import { useRef, useState } from 'react';
import { snapshotTape, type Machine, type Runtime, type TraceEntry } from '@turin/core';
import { HISTORY_LIMIT, HISTORY_TRACE_LIMIT, writeLocal, type SavedMachine, type SavedRun, type Workspace } from './workspaceStorage';

export type WorkspaceEvents = {
  loaded: (machine: Machine, id: string, restored?: SavedMachine) => void;
  edited: (machine: Machine, input: string) => void;
  changed: (patch: Partial<Pick<SavedMachine,'input'|'positions'|'nmax'|'speed'|'mode'>>) => void;
  halted: (machine: Machine, input: string, runtime: Runtime, trace: TraceEntry[]) => void;
};
function uniqueId(): string { return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''); }
export function useWorkspace(initial: {workspace:Workspace;history:SavedRun[]}, available: boolean) {
  const [workspace,setWorkspace] = useState(initial.workspace);
  const [history,setHistory] = useState(initial.history);
  const [status,setStatus] = useState<'saved'|'saving'|'unavailable'>(available?'saved':'unavailable');
  const state = useRef(initial.workspace);
  const runs = useRef(initial.history);
  // Serialize writes; retain only the newest pending snapshot per store.
  const pending = useRef<{workspace?:Workspace;history?:SavedRun[]}>({});
  const writing = useRef(false);
  async function flush() {
    if (!available || writing.current) return;
    writing.current = true;
    setStatus('saving');
    try {
      while (pending.current.workspace || pending.current.history) {
        const next = pending.current;
        pending.current = {};
        if (next.workspace) await writeLocal('workspace',next.workspace);
        if (next.history) await writeLocal('history',next.history);
      }
      setStatus('saved');
    } catch { pending.current = {workspace:state.current,history:runs.current}; setStatus('unavailable'); }
    finally { writing.current = false; }
  }
  function commit(next: Workspace) {
    state.current = next; setWorkspace(next); pending.current.workspace = next; void flush();
  }
  function activate(active: SavedMachine) {
    const machines = active.key.startsWith('saved:') ? [active,...state.current.machines.filter(m=>m.key!==active.key)] : state.current.machines;
    commit({active,machines});
  }
  const events: WorkspaceEvents = {
    loaded(machine,id,restored) {
      activate(restored ?? {key:id==='empty'||id==='custom'?`saved:${uniqueId()}`:id,machine,input:machine.input??'',positions:{},nmax:1000,speed:3,mode:id==='empty'?'EDIT':'RUN'});
    },
    edited(machine,input) {
      const previous = state.current.active;
      if (!previous) return;
      activate({...previous,key:previous.key.startsWith('saved:')?previous.key:`saved:${uniqueId()}`,machine,input,mode:'EDIT'});
    },
    changed(patch) {
      if (state.current.active) activate({...state.current.active,...patch});
    },
    halted(machine,input,runtime,trace) {
      if (runtime.status==='ready') return;
      const run: SavedRun = {id:uniqueId(),at:new Date().toISOString(),name:machine.name,input,status:runtime.status,state:runtime.state,steps:runtime.steps,head:runtime.head,output:snapshotTape(runtime,machine.blank),trace:trace.slice(-HISTORY_TRACE_LIMIT),truncated:trace.length>HISTORY_TRACE_LIMIT,message:runtime.message};
      const next = [run,...runs.current].slice(0,HISTORY_LIMIT);
      runs.current = next; setHistory(next); pending.current.history = next; void flush();
    },
  };
  function remove(key: string) { if(state.current.active?.key===key)return; commit({...state.current,machines:state.current.machines.filter(m=>m.key!==key)}); }
  return {workspace,history,status,events,remove};
}
