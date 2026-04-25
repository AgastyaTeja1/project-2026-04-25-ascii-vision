import { describe, it, expect } from 'vitest';
import {
  rgbToHsl,
  hslToRgb,
  contrastRatio,
  relativeLuminance,
  isLightColor,
  interpolateColor,
} from '../src/lib/colorUtils';

describe('rgbToHsl', () => {
  it('converts red correctly', () => {
    const [h, s, l] = rgbToHsl(255, 0, 0);
    expect(h).toBe(0);
    expect(s).toBe(100);
    expect(l).toBe(50);
  });

  it('converts white correctly', () => {
    const [h, s, l] = rgbToHsl(255, 255, 255);
    expect(s).toBe(0);
    expect(l).toBe(100);
  });

  it('converts black correctly', () => {
    const [h, s, l] = rgbToHsl(0, 0, 0);
    expect(s).toBe(0);
    expect(l).toBe(0);
  });

  it('converts green correctly', () => {
    const [h, s, l] = rgbToHsl(0, 255, 0);
    expect(h).toBe(120);
    expect(s).toBe(100);
    expect(l).toBe(50);
  });

  it('converts blue correctly', () => {
    const [h, s, l] = rgbToHsl(0, 0, 255);
    expect(h).toBe(240);
    expect(s).toBe(100);
    expect(l).toBe(50);
  });
});

describe('hslToRgb', () => {
  it('converts pure red correctly', () => {
    const [r, g, b] = hslToRgb(0, 100, 50);
    expect(r).toBe(255);
    expect(g).toBe(0);
    expect(b).toBe(0);
  });

  it('converts white correctly', () => {
    const [r, g, b] = hslToRgb(0, 0, 100);
    expect(r).toBe(255);
    expect(g).toBe(255);
    expect(b).toBe(255);
  });

  it('converts black correctly', () => {
    const [r, g, b] = hslToRgb(0, 0, 0);
    expect(r).toBe(0);
    expect(g).toBe(0);
    expect(b).toBe(0);
  });

  it('round-trips rgb→hsl→rgb approximately', () => {
    const original: [number, number, number] = [100, 150, 200];
    const [h, s, l] = rgbToHsl(...original);
    const [r, g, b] = hslToRgb(h, s, l);
    expect(r).toBeCloseTo(original[0], -1);
    expect(g).toBeCloseTo(original[1], -1);
    expect(b).toBeCloseTo(original[2], -1);
  });
});

describe('contrastRatio', () => {
  it('white on black gives max contrast ~21', () => {
    const ratio = contrastRatio(1, 0);
    expect(ratio).toBeCloseTo(21, 0);
  });

  it('identical luminance gives ratio of 1', () => {
    expect(contrastRatio(0.5, 0.5)).toBe(1);
  });

  it('result is always >= 1', () => {
    expect(contrastRatio(0.1, 0.9)).toBeGreaterThanOrEqual(1);
    expect(contrastRatio(0.9, 0.1)).toBeGreaterThanOrEqual(1);
  });
});

describe('relativeLuminance', () => {
  it('black has luminance 0', () => {
    expect(relativeLuminance(0, 0, 0)).toBe(0);
  });

  it('white has luminance 1', () => {
    expect(relativeLuminance(255, 255, 255)).toBeCloseTo(1, 5);
  });

  it('returns value between 0 and 1', () => {
    const lum = relativeLuminance(128, 100, 80);
    expect(lum).toBeGreaterThanOrEqual(0);
    expect(lum).toBeLessThanOrEqual(1);
  });
});

describe('isLightColor', () => {
  it('white is a light color', () => {
    expect(isLightColor(255, 255, 255)).toBe(true);
  });

  it('black is not a light color', () => {
    expect(isLightColor(0, 0, 0)).toBe(false);
  });

  it('yellow is a light color', () => {
    expect(isLightColor(255, 255, 0)).toBe(true);
  });

  it('dark navy is not a light color', () => {
    expect(isLightColor(0, 0, 128)).toBe(false);
  });
});

describe('interpolateColor', () => {
  it('at t=0 returns first color', () => {
    const result = interpolateColor([255, 0, 0], [0, 0, 255], 0);
    expect(result).toEqual([255, 0, 0]);
  });

  it('at t=1 returns second color', () => {
    const result = interpolateColor([255, 0, 0], [0, 0, 255], 1);
    expect(result).toEqual([0, 0, 255]);
  });

  it('at t=0.5 returns midpoint', () => {
    const result = interpolateColor([0, 0, 0], [100, 100, 100], 0.5);
    expect(result).toEqual([50, 50, 50]);
  });

  it('clamps are not needed for valid inputs', () => {
    const result = interpolateColor([100, 100, 100], [200, 200, 200], 0.5);
    expect(result[0]).toBe(150);
    expect(result[1]).toBe(150);
    expect(result[2]).toBe(150);
  });
});
