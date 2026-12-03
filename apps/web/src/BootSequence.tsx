import { useRef, useState } from 'react';
import type { Machine } from '@turin/core';
import { useMountEffect } from './hooks';
import { createSilentSoundPlayer, type SoundPlayer } from './sound';

type BootStage = 'DISPLAY' | 'TAPE' | 'NETWORK' | 'READY';
type BootLog = { stage: BootStage; detail: string; status: 'INIT' | 'OK' };

type BootSequenceProps = {
  machine: Machine;
  input: string;
  head: number;
  onComplete: () => void;
  sound?: SoundPlayer;
};

const stages: BootStage[] = ['DISPLAY', 'TAPE', 'NETWORK', 'READY'];
const stageBits = ['1', '0', '1', '1'];
const TAPE_WIDTH = 13;
const HEAD_INDEX = 6;
const STAGE_READ_MS = 520;
const WRITE_HOLD_MS = 360;
const TAPE_SHIFT_MS = 420;
const STAGE_SETTLE_MS = 300;

function wait(ms: number, signal: AbortSignal) {
  return new Promise<boolean>(resolve => {
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve(true);
    }, ms);
    const abort = () => {
      window.clearTimeout(timer);
      resolve(false);
    };
    signal.addEventListener('abort', abort, { once: true });
  });
}

function stageDetail(stage: BootStage, machine: Machine, input: string, head: number) {
  switch (stage) {
    case 'DISPLAY':
      return 'Display connected. Motion and phosphor preferences applied.';
    case 'TAPE':
      return `Input loaded: ${input || '(blank)'}. Read / write head at cell ${head}.`;
    case 'NETWORK':
      return `${machine.states.length} states / ${machine.transitions.length} rules. Initial state: ${machine.initialState}.`;
    case 'READY':
      return `${machine.name} is ready. No computation has started.`;
  }
}

export function BootSequence({ machine, input, head, onComplete, sound }: BootSequenceProps) {
  const [logs, setLogs] = useState<BootLog[]>([]);
  const [tape, setTape] = useState(() => Array.from({ length: TAPE_WIDTH }, () => '_'));
  const [active, setActive] = useState(false);
  const [shifting, setShifting] = useState(false);
  const finished = useRef(false);
  const completeRef = useRef(onComplete);
  const player = useRef(sound ?? createSilentSoundPlayer());
  completeRef.current = onComplete;

  function finish() {
    if (finished.current) return;
    finished.current = true;
    player.current.dispose();
    completeRef.current();
  }

  useMountEffect(() => {
    const controller = new AbortController();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish();
    };
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    window.addEventListener('keydown', onKeyDown);

    if (reducedMotion) {
      finish();
      return () => {
        window.removeEventListener('keydown', onKeyDown);
        controller.abort();
      };
    }

    const run = async () => {
      for (let index = 0; index < stages.length; index += 1) {
        if (controller.signal.aborted) return;
        const stage = stages[index];
        setLogs(previous => [...previous, { stage, detail: 'Connecting…', status: 'INIT' }]);
        setActive(true);
        player.current.play(index === 0 ? 'startup.read' : 'startup.move');
        if (!await wait(STAGE_READ_MS, controller.signal)) return;

        setTape(previous => previous.map((value, cellIndex) => cellIndex === HEAD_INDEX ? stageBits[index] : value));
        player.current.play('startup.write');
        if (!await wait(WRITE_HOLD_MS, controller.signal)) return;

        setActive(false);
        setShifting(true);
        player.current.play('startup.move');
        if (!await wait(TAPE_SHIFT_MS, controller.signal)) return;

        setTape(previous => [...previous.slice(1), '_']);
        setShifting(false);
        setLogs(previous => previous.map((log, logIndex) => logIndex === index
          ? { ...log, detail: stageDetail(stage, machine, input, head), status: 'OK' }
          : log));
        player.current.play(stage === 'READY' ? 'startup.ready' : 'startup.move');
        if (!await wait(stage === 'READY' ? 800 : STAGE_SETTLE_MS, controller.signal)) return;
      }

      if (await wait(220, controller.signal)) finish();
    };

    // Deferring the first tick lets React StrictMode complete its development
    // effect cleanup before the sequence mutates its log state.
    void Promise.resolve().then(run);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      controller.abort();
      player.current.dispose();
    };
  });

  return (
    <section className="boot-sequence" role="dialog" aria-modal="true" aria-labelledby="boot-title" aria-describedby="boot-description">
      <div className="boot-header">
        <span className="boot-micro">TUR-IN / COMPUTATIONAL OBSERVATORY</span>
        <span className="boot-micro">LOCAL / SINGLE-TAPE DTM</span>
      </div>
      <div className="boot-core">
        <div className="boot-machine">
          <div id="boot-title" className="boot-title">tur-in<span>_</span></div>
          <div className="boot-tape" aria-hidden="true">
            <div className={`boot-signal ${shifting ? 'shifting' : ''}`}>
              {tape.map((value, index) => (
                <span className={index === HEAD_INDEX && active ? 'active' : value !== '_' ? 'written' : ''} key={index}>{value}</span>
              ))}
            </div>
            <div className="boot-head" />
          </div>
        </div>
        <section className="boot-terminal" aria-labelledby="boot-log-title">
          <h2 id="boot-log-title">SYSTEM / STARTUP LOG</h2>
          <p id="boot-description" className="boot-description">Preparing your machine workspace.</p>
          <ol className="boot-logs" role="log" aria-label="Startup events" aria-live="polite" aria-relevant="additions text">
            {logs.map(log => (
              <li className={`boot-log ${log.status === 'OK' ? 'ready' : ''}`} key={log.stage}>
                <span className="boot-log-status">{log.status}</span>
                <div><strong>{String(stages.indexOf(log.stage) + 1).padStart(2, '0')} / {log.stage}</strong><p>{log.detail}</p></div>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <div className="boot-footer">
        <p>Startup is a presentation of the loaded machine. No computation has started.</p>
        <button type="button" onClick={finish}>Skip startup / Esc</button>
      </div>
    </section>
  );
}
