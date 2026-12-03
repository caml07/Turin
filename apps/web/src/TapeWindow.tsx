import { useState } from 'react';
import type { CSSProperties } from 'react';
import { tapeCells, type Runtime } from '@turin/core';

/** A bounded visual window over the unbounded sparse tape. Browsing never changes the head. */
export function TapeWindow({ runtime, blank }: { runtime: Runtime; blank: string }) {
  const [browseCenter, setBrowseCenter] = useState<number | null>(null);
  const center = browseCenter ?? runtime.head;
  const following = browseCenter === null;
  const move = (delta: number) => setBrowseCenter(current => Math.max(-Number.MAX_SAFE_INTEGER + 32, Math.min(Number.MAX_SAFE_INTEGER - 32, (current ?? runtime.head) + delta)));
  return <>
    <div className="tape-navigation" data-crt-protect>
      <button aria-label="Browse tape left" onClick={() => move(-5)}>←</button>
      <span className="tape-location">{following ? 'FOLLOW HEAD' : `VIEW @ ${center}`}</span>
      <button aria-label="Follow tape head" disabled={following} onClick={() => setBrowseCenter(null)}>HEAD</button>
      <button aria-label="Browse tape right" onClick={() => move(5)}>→</button>
    </div>
    <div className="live-tape-viewport browsable-tape" role="group" aria-label="Tape cells" tabIndex={0} data-following={following} onKeyDown={e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1); }
      if (e.key === 'Home') { e.preventDefault(); setBrowseCenter(null); }
    }} onWheel={e => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        const delta = e.deltaX || e.deltaY;
        if (delta) move(delta < 0 ? -1 : 1);
      }
    }}>
      <div className="live-tape-track" style={{transform:'translateX(-50%)'}}>{tapeCells(runtime,blank,16,center).map((c, index) => <div className={`live-cell ${c.active ? 'is-head' : ''}`} style={{'--tape-distance': Math.abs(index - 16)} as CSSProperties} key={c.index} data-cell-index={c.index} aria-label={`Cell ${c.index}: ${c.symbol}${c.active ? ', head' : ''}`}>
        {c.active && <span className="cell-head-marker" aria-hidden="true">HEAD ▼</span>}
        <small>{c.index}</small><strong>{c.symbol}</strong>
      </div>)}</div>
    </div>
  </>;
}
