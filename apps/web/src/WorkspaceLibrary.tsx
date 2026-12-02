import type { SavedMachine, SavedRun } from './workspaceStorage';
import type { Machine } from '@turin/core';
import { useState } from 'react';
import { TraceTable } from './TraceTable';

export function WorkspaceLibrary({starters,saved,active,onOpen,onNew,onImport,onRemove}: {
  starters:{id:string;machine:Machine}[]; saved:SavedMachine[]; active?:string;
  onOpen:(id:string,record?:SavedMachine)=>void; onNew:()=>void; onImport:()=>void; onRemove:(key:string)=>void;
}) {
  return <div className="wb-page workspace-library">
    <p>Starter machines are read-only originals. Editing a starter creates your own saved copy.</p>
    <div className="workspace-actions"><button onClick={onNew}>New machine</button><button onClick={onImport}>Import JSON</button></div>
    <h2>YOUR MACHINES / {saved.length}</h2>
    {saved.length===0 && <p>No custom machines yet. Create, import or edit a starter to save one.</p>}
    {saved.map(record=><article className="wb-machine-row" key={record.key}><div><h2>{record.machine.name}</h2><small>{record.machine.states.length} states · {record.machine.transitions.length} rules{active===record.key?' · ACTIVE':''}</small></div><div className="workspace-actions"><button onClick={()=>onOpen(record.key,record)}>Open machine</button><button disabled={active===record.key} aria-label={`Delete saved ${record.machine.name}`} onClick={()=>{if(window.confirm(`Delete ${record.machine.name} from this workspace?`))onRemove(record.key);}}>Delete</button></div></article>)}
    <h2>STARTER MACHINES / {starters.length}</h2>
    {starters.map(({id,machine})=><article className="wb-machine-row" key={id}><div><h2>{machine.name}</h2><small>{machine.states.length} states · {machine.transitions.length} rules</small></div><button onClick={()=>onOpen(id)}>Open machine</button></article>)}
  </div>;
}
export function WorkspaceHistory({history}: {history:SavedRun[]}) {
  const [selected,setSelected] = useState<string|null>(null);
  const record = history.find(r=>r.id===selected);
  return <section className="saved-history" data-crt-protect>
    <h2>Saved executions / {history.length}</h2>
    <p>Latest 20 halted runs. Long runs retain their last 5,000 trace entries; the current session retains its full trace.</p>
    {history.length===0 && <p>No completed executions yet.</p>}
    {history.map(run=><article className="wb-machine-row" key={run.id}><div><h2>{run.name}</h2><small>{run.status.toUpperCase()} · {run.steps} steps · {new Date(run.at).toLocaleString()}</small></div><button aria-expanded={selected===run.id} onClick={()=>setSelected(selected===run.id?null:run.id)}>{selected===run.id?'Close run':'Inspect run'}</button></article>)}
    {record && <div className="saved-run-detail"><h2>{record.name} / {record.status.toUpperCase()}</h2><p>Input: {record.input || '(empty)'}</p><p>Output: {record.output || '(empty)'}</p>{record.truncated && <p>Showing the last {record.trace.length} of {record.steps} transitions.</p>}<TraceTable key={record.id} trace={record.trace} runtime={{state:record.state,steps:record.steps,status:record.status,head:record.head,tape:new Map(),message:record.message}}/></div>}
  </section>;
}
