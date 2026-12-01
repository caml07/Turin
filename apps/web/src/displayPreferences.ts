import type { CRTOptions } from '../lab/vendor/crt-effect/crt-effect.js';
import type { Theme } from './useMachineSession';

export type Display = 'authentic' | 'clean' | 'digital';
export type DisplayPreferences = { mode: Display; intensity: number; theme: Theme };
const key = 'turin.display.v1';
export const defaultDisplay: DisplayPreferences = { mode: 'authentic', intensity: 65, theme: 'phosphor' };

export function readDisplayPreferences(): DisplayPreferences {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (saved && ['authentic', 'clean', 'digital'].includes(saved.mode) && Number.isFinite(saved.intensity) && ['phosphor','amber','ice','paper'].includes(saved.theme)) {
      return { mode: saved.mode, intensity: Math.max(0, Math.min(100, saved.intensity)), theme: saved.theme };
    }
  } catch { /* Storage can be unavailable in private browsing. */ }
  return { ...defaultDisplay };
}
export function saveDisplayPreferences(preferences: DisplayPreferences) {
  try { localStorage.setItem(key, JSON.stringify(preferences)); } catch { /* Display remains usable without persistence. */ }
}
export function crtOptions({ mode, intensity }: DisplayPreferences): CRTOptions {
  const scale = mode === 'digital' ? 0 : Math.max(0, Math.min(100, intensity)) / 100;
  const clean = mode === 'clean';
  return {
    enabled: scale > 0,
    curvature: clean ? 0 : .025 * scale,
    scanlines: (clean ? .06 : .14) * scale,
    scanlineSpacing: 3,
    grain: clean ? 0 : .01 * scale,
    grainFPS: 1,
    mask: clean ? 0 : .02 * scale,
    glow: (clean ? .03 : .07) * scale,
    vignette: (clean ? .12 : .27) * scale,
    protect: '.machine-diagram, .live-tape-viewport, [data-crt-protect]',
    alignControls: true,
  };
}
