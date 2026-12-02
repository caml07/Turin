import { describe, expect, it } from 'vitest';
import { crtControls, crtOptions, defaultDisplay, defaultTuning, MAX_CRT_INTENSITY, normalizeDisplayPreferences } from './displayPreferences';

describe('CRT intensity and custom profile', () => {
  it('scales visual coefficients but not spacing or refresh rate', () => {
    const full = crtOptions({...defaultDisplay, intensity:100});
    const half = crtOptions({...defaultDisplay, intensity:50});
    for (const key of ['curvature','scanlines','glow','grain','mask','vignette'] as const) {
      expect(half[key]).toBeCloseTo(full[key]! / 2);
    }
    expect(half.scanlineSpacing).toBe(full.scanlineSpacing);
    expect(half.grainFPS).toBe(full.grainFPS);
    expect(crtOptions({...defaultDisplay,intensity:0}).enabled).toBe(false);
    expect(crtOptions({...defaultDisplay,mode:'digital'}).enabled).toBe(false);
    expect(MAX_CRT_INTENSITY).toBe(100);
  });
  it('changes one coefficient without altering the others and retains the custom profile across modes', () => {
    const initial = {...defaultDisplay,intensity:100};
    const tuned = {...initial,tuning:{...initial.tuning,scanlines:.35}};
    expect(crtOptions(tuned)).toEqual({...crtOptions(initial),scanlines:.35});
    expect(crtOptions({...tuned,mode:'clean'})).toEqual(crtOptions({...initial,mode:'clean'}));
    expect(crtOptions({...tuned,mode:'clean'}).curvature).toBe(0);
    expect(crtOptions({...tuned,mode:'digital'}).scanlines).toBe(0);
    expect(crtOptions(tuned).scanlines).toBe(.35);
  });
  it('migrates old preferences, clamps the overdrive value and validates invalid fields independently', () => {
    expect(normalizeDisplayPreferences({mode:'authentic', intensity:250, theme:'ice'})).toEqual({...defaultDisplay,intensity:100,theme:'ice'});
    expect(normalizeDisplayPreferences({mode:'invalid',intensity:NaN,theme:4,tuning:{curvature:999,scanlines:-4,grain:'bad',scanlineSpacing:0,grainFPS:999}})).toEqual({...defaultDisplay,tuning:{...defaultTuning(),curvature:.15,scanlines:0,scanlineSpacing:1,grainFPS:60}});
    expect(normalizeDisplayPreferences(null)).toEqual(defaultDisplay);
    const limits = Object.fromEntries(crtControls.map(control => [control.key,control.max]));
    expect(normalizeDisplayPreferences({tuning:limits}).tuning).toEqual(limits);
  });
});
