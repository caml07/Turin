import { describe, expect, it } from 'vitest';
import { crtOptions, defaultDisplay } from './displayPreferences';

describe('CRT intensity', () => {
  it('scales every visual parameter and disables the actual renderer at zero', () => {
    const full = crtOptions({ ...defaultDisplay, intensity:100 });
    const half = crtOptions({ ...defaultDisplay, intensity:50 });
    const zero = crtOptions({ ...defaultDisplay, intensity:0 });
    expect(half.curvature).toBeCloseTo(full.curvature!/2);
    expect(half.scanlines).toBeCloseTo(full.scanlines!/2);
    expect(half.glow).toBeCloseTo(full.glow!/2);
    expect(half.grain).toBeCloseTo(full.grain!/2);
    expect(half.mask).toBeCloseTo(full.mask!/2);
    expect(half.vignette).toBeCloseTo(full.vignette!/2);
    expect(zero.enabled).toBe(false);
    expect(crtOptions({...defaultDisplay, mode:'digital'}).enabled).toBe(false);
    expect(crtOptions({...defaultDisplay, mode:'clean',intensity:100}).curvature).toBe(0);
  });
});
