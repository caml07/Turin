import { useState } from 'react';
import type { TraceEntry, Runtime } from '@turin/core';

const PAGE_SIZE = 100;
/** Complete trace, rendered in bounded pages. Follow latest by default without pausing. */
export function TraceTable({ trace, runtime }: { trace: TraceEntry[]; runtime: Runtime }) {
  const [requestedPage, setRequestedPage] = useState<number | null>(null);
  const lastPage = Math.max(0, Math.ceil(trace.length / PAGE_SIZE) - 1);
  const page = Math.min(requestedPage ?? lastPage, lastPage);
  const start = page * PAGE_SIZE;
  const rows = trace.slice(start, start + PAGE_SIZE);
  return <section className="live-trace" aria-label="Execution log" data-crt-protect>
    <div className="trace-toolbar"><span role="status">STEP {runtime.steps} · {runtime.state} · {runtime.status.toUpperCase()}</span>
      <div className="trace-pages"><button aria-label="Previous trace page" disabled={page===0} onClick={()=>setRequestedPage(page-1)}>←</button><span>{trace.length ? `${start+1}–${start+rows.length} / ${trace.length}` : '0 / 0'}</span><button aria-label="Next trace page" disabled={page===lastPage} onClick={()=>setRequestedPage(page+1)}>→</button><button disabled={requestedPage===null} onClick={()=>setRequestedPage(null)}>Latest</button></div>
    </div>
    {rows.length === 0 ? <p className="trace-empty">No transitions yet. Run or step the machine.</p> : <div className="table-scroll trace-rows"><table><thead><tr><th>Step</th><th>From</th><th>Read</th><th>Write</th><th>Move</th><th>To</th><th>Head</th></tr></thead><tbody>{[...rows].reverse().map(t=><tr key={t.step} className={t.step===runtime.steps?'applied':''}><td>{t.step}</td><td>{t.from}</td><td>{t.read}</td><td>{t.write}</td><td>{t.move}</td><td>{t.to}</td><td>{t.headBefore} → {t.headAfter}</td></tr>)}</tbody></table></div>}
    {runtime.message && <p className="trace-empty">{runtime.message}</p>}
  </section>;
}
