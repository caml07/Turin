import { StrictMode, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import CRTEffect from 'vault66-crt-effect';
import 'vault66-crt-effect/style.css';
import { App } from '../src/App';
import { useMountEffect } from '../src/hooks';
import { createCRT, type CRTInstance } from './vendor/crt-effect/crt-effect.js';
import '../src/styles.css';
import './lab.css';

type Renderer = 'digital' | 'vault66' | 'crt-effect';

function Lab() {
  const [renderer, setRenderer] = useState<Renderer>('digital');
  const [scanlines, setScanlines] = useState(0.22);
  const [curvature, setCurvature] = useState(0.035);
  const [protectGraph, setProtectGraph] = useState(true);
  const surface = useRef<HTMLDivElement>(null);
  const crt = useRef<CRTInstance | null>(null);
  useMountEffect(() => {
    const instance = createCRT(surface.current!, {
      enabled: false, curvature: .035, scanlines: .22, scanlineSpacing: 3,
      grain: .015, grainFPS: 1, mask: .025, vignette: .32, glow: .14,
      protect: '.machine-diagram', alignControls: true,
    });
    crt.current = instance;
    return () => { instance.destroy(); crt.current = null; };
  });
  function choose(next: Renderer) {
    crt.current?.setEnabled(next === 'crt-effect');
    setRenderer(next);
  }
  const vaultActive = renderer === 'vault66';
  return <main className="lab">
    <header className="lab-controls">
      <h1>CRT LAB</h1>
      <div className="lab-choices" role="group" aria-label="CRT renderer">
        {(['digital', 'vault66', 'crt-effect'] as const).map(id => <button key={id} type="button" aria-pressed={renderer === id} onClick={() => choose(id)}>{id === 'digital' ? 'Digital' : id === 'vault66' ? 'Vault66' : 'SVG CRT'}</button>)}
      </div>
      <label>Scanlines <output>{Math.round(scanlines * 100)}%</output><input aria-label="Scanline intensity" type="range" min="0" max="0.65" step="0.01" value={scanlines} disabled={renderer === 'digital'} onChange={e => { const value = Number(e.target.value); setScanlines(value); crt.current?.update({ scanlines: value }); }} /></label>
      <label>Curvature <output>{curvature.toFixed(3)}</output><input aria-label="Curvature" type="range" min="0" max="0.1" step="0.005" value={curvature} disabled={renderer !== 'crt-effect'} onChange={e => { const value = Number(e.target.value); setCurvature(value); crt.current?.update({ curvature: value }); }} /></label>
      <label className="lab-protect"><input type="checkbox" checked={protectGraph} disabled={renderer !== 'crt-effect'} onChange={e => { setProtectGraph(e.target.checked); crt.current?.update({ protect: e.target.checked ? '.machine-diagram' : '' }); }} />Protect graph hit regions</label>
      <a href="/">Exit lab</a>
    </header>
    <div ref={surface} className="lab-screen" data-renderer={renderer}>
      <CRTEffect enabled preset="fallout" enableScanlines={vaultActive} enableEdgeGlow={vaultActive} theme="custom" scanlineColor="#9cb77a" scanlineOpacity={scanlines} scanlineThickness={1} scanlineGap={2} enableSweep={false} enableFlicker={false} enableGlitch={false} enableNoise={false} enableCurvature={vaultActive} curvatureIntensity={0.6} enableVignette={vaultActive} vignetteIntensity={0.32} enableGlare={vaultActive} glareIntensity={0.06} enableGlow={false} tintText={false}>
        <App />
      </CRTEffect>
    </div>
  </main>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><Lab /></StrictMode>);
