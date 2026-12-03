import { Settings2 } from 'lucide-react';
import type { Transition } from '@turin/core';
import { newRule, type useMachineSession } from './useMachineSession';

export function SessionInspector({ session }: { session: ReturnType<typeof useMachineSession> }) {
  const { machine,runtime,selected,mode,selectNode,addState,deleteState,editNotice,error,nameDraft,setNameDraft,renameState,edit,currentTransitions,setEditingRule,setRuleDraft,removeRule,editingRule,ruleDraft,saveRule } = session;
  return <aside className="side-panel inspector" aria-label="State inspector" data-crt-protect>
        <div className="section-label"><Settings2 size={14}/> INSPECTOR</div>
        <p className="inspector-lead">Machine state</p>
        <div className="state-name">{selected ?? runtime.state}</div>
        <div className="state-kind">{selected === machine.initialState ? 'INITIAL' : selected === machine.acceptState ? 'ACCEPT' : selected === machine.rejectState ? 'REJECT' : 'NORMAL'} STATE</div>
        <div className="state-list">{machine.states.map(s => <button key={s} className={selected === s ? 'active' : ''} onClick={() => selectNode(s)} aria-label={'Inspect ' + s}>{s}{s === runtime.state && <span className="now">NOW</span>}</button>)}</div>
        {mode === 'EDIT' && <div className="editor-panel">
          <div className="editor-actions">
            <button className="action secondary" aria-label="Add state" onClick={() => addState({ x: 240, y: 144 })}>+ Add state</button>
            <button className="action secondary" aria-label="Delete state" disabled={!selected} onClick={() => { if (selected) deleteState(selected); }}>Delete state</button>
          </div>
          {editNotice && <p className="edit-notice" role="status">{editNotice}</p>}
          {error && <p className="edit-error" aria-live="polite">{error}</p>}
          <label className="field-label" htmlFor="state-identifier">STATE IDENTIFIER</label>
          <div className="editor-actions">
            <input id="state-identifier" aria-label="State identifier" value={nameDraft} onChange={e => setNameDraft(e.target.value)} />
            <button className="action secondary" aria-label="Rename state" disabled={!selected || !nameDraft.trim() || nameDraft === selected} onClick={renameState}>Rename</button>
          </div>
          <div className="role-actions">
            <button className="action secondary" aria-label="Set initial" disabled={!selected || selected === machine.initialState} onClick={() => { if (selected) edit({ type: 'set-initial', name: selected }); }}>Set initial</button>
            <button className="action secondary" aria-label="Set accept" disabled={!selected || selected === machine.acceptState} onClick={() => { if (selected) edit({ type: 'set-accept', name: selected }); }}>Set accept</button>
            <button className="action secondary" aria-label="Set reject" disabled={!selected || selected === machine.rejectState} onClick={() => { if (selected) edit({ type: 'set-reject', name: selected }); }}>Set reject</button>
          </div>
          <p className="hint">Halting states cannot have outgoing rules. Delete their rules before assigning a halting role.</p>
        </div>}
        <div className="rule-heading">OUTGOING TRANSITIONS <span>{currentTransitions.length}</span></div>
        <div className="rules">
          {currentTransitions.length ? currentTransitions.map((t,i) => <div className="rule" key={i}>
            <div>{t.read} <span>→</span> {t.write} <span>/</span> {t.move}</div><small>TO {t.to}</small>
            {mode === 'EDIT' && <div className="rule-actions">
              <button aria-label={'Edit rule ' + t.from + ' ' + t.read} onClick={() => { setEditingRule({ from: t.from, read: t.read }); setRuleDraft({ ...t }); }}>Edit</button>
              <button aria-label={'Delete rule ' + t.from + ' ' + t.read} onClick={() => removeRule(t)}>Delete</button>
            </div>}
          </div>) : <p className="hint">No outgoing transitions. This may be a halting state.</p>}
        </div>
        {mode === 'EDIT' && selected && ![machine.acceptState, machine.rejectState].includes(selected) && <div className="rule-editor">
          <div className="rule-heading">{editingRule ? 'EDIT TRANSITION' : 'NEW TRANSITION'}</div>
          <div className="rule-fields">
            <label>READ
              <select aria-label="Transition read" value={ruleDraft.read} onChange={e => setRuleDraft(prev => ({ ...prev, read: e.target.value }))}>
                {machine.tapeAlphabet.map(symbol => <option key={symbol} value={symbol}>{symbol}</option>)}
              </select>
            </label>
            <label>WRITE
              <select aria-label="Transition write" value={ruleDraft.write} onChange={e => setRuleDraft(prev => ({ ...prev, write: e.target.value }))}>
                {machine.tapeAlphabet.map(symbol => <option key={symbol} value={symbol}>{symbol}</option>)}
              </select>
            </label>
            <label>MOVE
              <select aria-label="Transition move" value={ruleDraft.move} onChange={e => setRuleDraft(prev => ({ ...prev, move: e.target.value as Transition['move'] }))}>
                <option value="L">L</option><option value="R">R</option><option value="S">S</option>
              </select>
            </label>
            <label className="destination-field">TO
              <select aria-label="Transition destination" value={ruleDraft.to} onChange={e => setRuleDraft(prev => ({ ...prev, to: e.target.value }))}>
                {machine.states.map(name => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
          </div>
          <div className="editor-actions">
            <button className="action primary" aria-label={editingRule ? 'Save rule' : 'Add rule'} onClick={saveRule}>{editingRule ? 'Save rule' : '+ Add rule'}</button>
            {editingRule && <button className="action secondary" aria-label="Cancel rule edit" onClick={() => { setEditingRule(null); setRuleDraft(newRule(selected, machine)); }}>Cancel</button>}
          </div>
        </div>}
      </aside>;
}
