import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { tapeCells, type Runtime } from '@turin/core';

type TapeMotion = { from: Runtime; to: Runtime; phase: 'write' | 'prepare' | 'moving' | 'settle' };

/** A bounded visual window over the unbounded sparse tape. Browsing never changes the head. */
export function TapeWindow({ runtime, blank, playing = false, speed = 3, teaching = false }: {
  runtime: Runtime; blank: string; playing?: boolean; speed?: number; teaching?: boolean;
}) {
  const [browseCenter, setBrowseCenter] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  const [motion, setMotion] = useState<TapeMotion | null>(null);
  const previous = useRef(runtime);
  const following = browseCenter === null;
  const slideMs = playing ? Math.min(250, Math.max(35, Math.floor(600 / speed))) : 260;
  const pauseMs = playing ? Math.min(70, Math.max(8, Math.floor(140 / speed))) : 80;
  // Show the committed write at the old head before moving, as the formal step does.
  const shown = motion ? motion.phase === 'settle' ? motion.to : {...motion.from, tape:motion.to.tape} : runtime;
  const center = browseCenter ?? (motion && motion.phase !== 'settle' ? motion.from.head : shown.head);
  const shift = motion?.phase === 'moving' ? motion.from.head - motion.to.head : 0;
  const trackStyle = {
    transform:`translateX(calc(-50% + ${shift * 100 / 33}%))`,
    transitionDuration:motion?.phase === 'settle' ? '0ms' : `${slideMs}ms`,
  };

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return;
    const onChange = () => setReducedMotion(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = runtime;
    if (teaching || reducedMotion || !following || runtime.steps !== from.steps + 1 || Math.abs(runtime.head - from.head) !== 1) {
      setMotion(null);
    } else {
      setMotion({from, to:runtime, phase:'write'});
    }
  }, [runtime, following, reducedMotion, teaching]);
  useEffect(() => {
    if (motion?.phase !== 'write') return;
    const timer = window.setTimeout(() => setMotion(current => current === motion ? {...current, phase:'prepare'} : current), pauseMs);
    return () => window.clearTimeout(timer);
  }, [motion, pauseMs]);
  useEffect(() => {
    if (motion?.phase !== 'prepare') return;
    const frame = requestAnimationFrame(() => setMotion(current => current === motion ? {...current, phase:'moving'} : current));
    return () => cancelAnimationFrame(frame);
  }, [motion]);
  useEffect(() => {
    if (motion?.phase !== 'moving') return;
    const timer = window.setTimeout(() => setMotion(current => current === motion ? {...current, phase:'settle'} : current), slideMs);
    return () => window.clearTimeout(timer);
  }, [motion, slideMs]);
  useEffect(() => {
    if (motion?.phase !== 'settle') return;
    const frame = requestAnimationFrame(() => setMotion(current => current === motion ? null : current));
    return () => cancelAnimationFrame(frame);
  }, [motion]);

  const move = (delta: number) => setBrowseCenter(current => Math.max(-Number.MAX_SAFE_INTEGER + 32, Math.min(Number.MAX_SAFE_INTEGER - 32, (current ?? runtime.head) + delta)));
  return <>
    <div className="tape-navigation" data-crt-protect>
      <button aria-label="Browse tape left" onClick={() => move(-5)}>←</button>
      <span className="tape-location">{following ? 'FOLLOW HEAD' : `VIEW @ ${center}`}</span>
      <button aria-label="Follow tape head" disabled={following} onClick={() => setBrowseCenter(null)}>HEAD</button>
      <button aria-label="Browse tape right" onClick={() => move(5)}>→</button>
    </div>
    <div className="live-tape-viewport browsable-tape" role="group" aria-label="Tape cells" tabIndex={0} data-following={following} data-motion={motion?.phase} onKeyDown={e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1); }
      if (e.key === 'Home') { e.preventDefault(); setBrowseCenter(null); }
    }} onWheel={e => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        const delta = e.deltaX || e.deltaY;
        if (delta) move(delta < 0 ? -1 : 1);
      }
    }}>
      <div className="live-tape-track" style={trackStyle}>{tapeCells(shown,blank,16,center).map((c, index) => <div className={`live-cell ${c.active ? 'is-head' : ''}`} style={{'--tape-distance': Math.abs(index - 16)} as CSSProperties} key={c.index} data-cell-index={c.index} aria-label={`Cell ${c.index}: ${c.symbol}${c.active ? ', head' : ''}`}>
        {c.active && <span className="cell-head-marker" aria-hidden="true">HEAD ▼</span>}
        <small>{c.index}</small><strong>{c.symbol}</strong>
      </div>)}</div>
    </div>
  </>;
}
