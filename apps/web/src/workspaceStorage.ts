import { parseMachine, validateInput, type Machine, type TraceEntry, type HaltStatus } from '@turin/core';
import type { NodePosition } from './StateGraph';

export type SavedMachine = { key: string; machine: Machine; input: string; positions: Record<string, NodePosition>; nmax: number; speed: number; mode: 'RUN' | 'EDIT' };
export type Workspace = { active: SavedMachine | null; machines: SavedMachine[] };
export type SavedRun = { id: string; at: string; name: string; input: string; status: HaltStatus; state: string; steps: number; head: number; output: string; trace: TraceEntry[]; truncated: boolean; message?: string };
export const HISTORY_LIMIT = 20;
export const HISTORY_TRACE_LIMIT = 5000;
const DB_NAME = 'turin-workspace';
const STORE = 'local';
let connection: Promise<IDBDatabase> | undefined;
function database(): Promise<IDBDatabase> {
  if (!connection) connection = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => { const db = request.result; db.onversionchange = () => { db.close(); connection = undefined; }; resolve(db); };
    request.onerror = () => reject(request.error ?? new Error('Could not open workspace storage'));
    request.onblocked = () => reject(new Error('Workspace storage is blocked by another tab'));
  }).catch(error => { connection = undefined; throw error; });
  return connection;
}
async function read(key: string): Promise<unknown> {
  const db = await database();
  return new Promise((resolve,reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const request = tx.objectStore(STORE).get(key);
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error ?? new Error('Workspace read aborted'));
  });
}
export async function writeLocal(key: 'workspace' | 'history', data: Workspace | SavedRun[]): Promise<void> {
  const db = await database();
  return new Promise((resolve,reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(data,key);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error('Workspace write aborted'));
  });
}
function record(raw: unknown): SavedMachine {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid saved machine');
  const r = raw as SavedMachine;
  if (typeof r.key !== 'string' || !r.key) throw new Error('Invalid saved machine key');
  const machine = parseMachine(r.machine);
  const input = typeof r.input === 'string' && !validateInput(machine,r.input).length ? r.input : '';
  const positions = Object.fromEntries(Object.entries(r.positions ?? {}).filter(([key,p])=>machine.states.includes(key)&&p&&Number.isFinite(p.x)&&Number.isFinite(p.y)));
  return { key:r.key,machine,input,positions,nmax:Number.isSafeInteger(r.nmax)&&r.nmax>=1&&r.nmax<=1000000?r.nmax:1000,speed:Number.isInteger(r.speed)&&r.speed>=1&&r.speed<=12?r.speed:3,mode:r.mode==='EDIT'?'EDIT':'RUN' };
}
export async function loadLocal(): Promise<{workspace:Workspace;history:SavedRun[]}> {
  const [rawWorkspace, rawHistory] = await Promise.all([read('workspace'),read('history')]);
  const w = rawWorkspace as Workspace | undefined;
  const workspace = w === undefined ? {active:null,machines:[]} : {active:w.active?record(w.active):null,machines:w.machines.map(record)};
  if (rawHistory !== undefined && !Array.isArray(rawHistory)) throw new Error('Invalid saved history');
  const history = (rawHistory ?? []) as SavedRun[];
  return {workspace,history:history.slice(0,HISTORY_LIMIT)};
}
