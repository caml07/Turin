import type { CRTOptions } from '../lab/vendor/crt-effect/crt-effect.js';
import type { Theme } from './useMachineSession';

export type Display = 'authentic' | 'clean' | 'digital';
export const MAX_CRT_INTENSITY = 100;

// Match the native renderer's documented limits. Values are coefficients at
// 100% master intensity, not independent multipliers or CSS opacity layers.
export const crtControls = [
  { key: 'curvature', label: 'Curvature', min: 0, max: .15, step: .005, initial: .025, help: 'Bends the screen geometry. High values may distort text near the edges.' },
  { key: 'scanlines', label: 'Scanline opacity', min: 0, max: 1, step: .01, initial: .14, help: 'Dark horizontal lines between phosphor rows.' },
  { key: 'scanlineSpacing', label: 'Scanline spacing', min: 1, max: 12, step: 1, initial: 3, help: 'Distance between lines, in CSS pixels.' },
  { key: 'grain', label: 'Grain opacity', min: 0, max: 1, step: .005, initial: .01, help: 'Strength of the phosphor noise texture.' },
  { key: 'grainFPS', label: 'Grain refresh rate', min: 1, max: 60, step: 1, initial: 1, help: 'Noise updates per second. Reduced-motion settings stop animation.' },
  { key: 'mask', label: 'Phosphor mask', min: 0, max: 1, step: .005, initial: .02, help: 'Strength of the RGB phosphor pattern.' },
  { key: 'glow', label: 'Phosphor glow', min: 0, max: 1, step: .01, initial: .07, help: 'Additive soft glow around bright pixels.' },
  { key: 'vignette', label: 'Vignette', min: 0, max: 1, step: .01, initial: .27, help: 'Darkening toward the corners of the screen.' },
] as const;
export type CRTParameter = typeof crtControls[number]['key'];
export type CRTTuning = Record<CRTParameter, number>;
export type DisplayPreferences = { mode: Display; intensity: number; theme: Theme; tuning: CRTTuning };
export function defaultTuning(): CRTTuning {
  return Object.fromEntries(crtControls.map(control => [control.key, control.initial])) as CRTTuning;
}
export const defaultDisplay: DisplayPreferences = { mode: 'authentic', intensity: 65, theme: 'phosphor', tuning: defaultTuning() };
const storageKey = 'turin.display.v1';
function bounded(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
}

export function normalizeDisplayPreferences(raw: unknown): DisplayPreferences {
  const saved = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
  const tuning = saved.tuning && typeof saved.tuning === 'object' ? saved.tuning as Record<string, unknown> : {};
  return {
    mode: saved.mode === 'authentic' || saved.mode === 'clean' || saved.mode === 'digital' ? saved.mode : defaultDisplay.mode,
    intensity: bounded(saved.intensity, 0, MAX_CRT_INTENSITY, defaultDisplay.intensity),
    theme: saved.theme === 'phosphor' || saved.theme === 'amber' || saved.theme === 'ice' || saved.theme === 'paper' ? saved.theme : defaultDisplay.theme,
    tuning: Object.fromEntries(crtControls.map(control => [control.key, bounded(tuning[control.key], control.min, control.max, control.initial)])) as CRTTuning,
  };
}
export function readDisplayPreferences(): DisplayPreferences {
  try { return normalizeDisplayPreferences(JSON.parse(localStorage.getItem(storageKey) ?? 'null')); }
  catch { return normalizeDisplayPreferences(null); }
}
export function saveDisplayPreferences(preferences: DisplayPreferences) {
  try { localStorage.setItem(storageKey, JSON.stringify(normalizeDisplayPreferences(preferences))); }
  catch { /* Display remains usable without persistence. */ }
}
export function crtOptions(preferences: DisplayPreferences): CRTOptions {
  const { mode, intensity, tuning } = normalizeDisplayPreferences(preferences);
  const scale = mode === 'digital' ? 0 : intensity / 100;
  const profile = mode === 'clean' ? { ...defaultTuning(), curvature: 0, grain: 0, mask: 0, scanlines: .06, glow: .03, vignette: .12 } : tuning;
  return {
    enabled: scale > 0,
    curvature: profile.curvature * scale,
    scanlines: profile.scanlines * scale,
    scanlineSpacing: profile.scanlineSpacing,
    grain: profile.grain * scale,
    grainFPS: profile.grainFPS,
    mask: profile.mask * scale,
    glow: profile.glow * scale,
    vignette: profile.vignette * scale,
    protect: '.machine-diagram, .live-tape-viewport, [data-crt-protect]',
    alignControls: true,
  };
}
