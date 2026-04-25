import { describe, it, expect } from 'vitest';
import {
  clamp,
  calculateLuminance,
  applyContrast,
  applyBrightness,
  processPixel,
  rgbToHex,
  hexToRgb,
  getNeonColor,
  sampleRegion,
} from '../src/lib/imageProcessor';

describe('clamp', () => {
  it('clamps to min', () => expect(clamp(-10, 0, 255)).toBe(0));
  it('clamps to max', () => expect(clamp(300, 0, 255)).toBe(255));
  it('passes through in-range values', () => expect(clamp(128, 0, 255)).toBe(128));
  it('handles equal min/max', () => expect(clamp(500, 50, 50)).toBe(50));
});

describe('calculateLuminance', () => {
  it('returns 0 for black', () => expect(calculateLuminance(0, 0, 0)).toBe(0));
  it('returns 1 for white', () => expect(calculateLuminance(255, 255, 255)).toBeCloseTo(1, 5));
  it('uses correct weights (green is brightest)', () => {
    const green = calculateLuminance(0, 255, 0);
    const red = calculateLuminance(255, 0, 0);
    const blue = calculateLuminance(0, 0, 255);
    expect(green).toBeGreaterThan(red);
    expect(red).toBeGreaterThan(blue);
  });
  it('returns value between 0 and 1', () => {
    const lum = calculateLuminance(100, 150, 200);
    expect(lum).toBeGreaterThanOrEqual(0);
    expect(lum).toBeLessThanOrEqual(1);
  });
});

describe('applyContrast', () => {
  it('returns 128 unchanged with contrast 0', () => {
    expect(applyContrast(128, 0)).toBeCloseTo(128, 0);
  });
  it('clamps result to 0-255 range', () => {
    const result = applyContrast(0, 128);
    expect(result).toBeGreaterThanOrEqual(0);
    expect(result).toBeLessThanOrEqual(255);
  });
  it('increases contrast above midpoint with positive contrast', () => {
    const result = applyContrast(200, 100);
    expect(result).toBeGreaterThan(200);
  });
});

describe('applyBrightness', () => {
  it('increases value with positive brightness', () => {
    expect(applyBrightness(100, 50)).toBe(150);
  });
  it('decreases value with negative brightness', () => {
    expect(applyBrightness(100, -50)).toBe(50);
  });
  it('clamps to 255', () => {
    expect(applyBrightness(240, 50)).toBe(255);
  });
  it('clamps to 0', () => {
    expect(applyBrightness(10, -50)).toBe(0);
  });
});

describe('processPixel', () => {
  it('processes a white pixel correctly', () => {
    const result = processPixel(255, 255, 255, { contrast: 0, brightness: 0 });
    expect(result.r).toBe(255);
    expect(result.g).toBe(255);
    expect(result.b).toBe(255);
    expect(result.brightness).toBeCloseTo(1, 5);
  });

  it('processes a black pixel correctly', () => {
    const result = processPixel(0, 0, 0, { contrast: 0, brightness: 0 });
    expect(result.r).toBe(0);
    expect(result.g).toBe(0);
    expect(result.b).toBe(0);
    expect(result.brightness).toBe(0);
  });

  it('all output values are in range', () => {
    const result = processPixel(128, 64, 192, { contrast: 50, brightness: 20 });
    expect(result.r).toBeGreaterThanOrEqual(0);
    expect(result.r).toBeLessThanOrEqual(255);
    expect(result.brightness).toBeGreaterThanOrEqual(0);
    expect(result.brightness).toBeLessThanOrEqual(1);
  });
});

describe('rgbToHex', () => {
  it('converts black correctly', () => expect(rgbToHex(0, 0, 0)).toBe('#000000'));
  it('converts white correctly', () => expect(rgbToHex(255, 255, 255)).toBe('#ffffff'));
  it('converts red correctly', () => expect(rgbToHex(255, 0, 0)).toBe('#ff0000'));
  it('converts a mid-tone', () => expect(rgbToHex(16, 32, 48)).toBe('#102030'));
});

describe('hexToRgb', () => {
  it('converts #ff0000 to red', () => {
    const result = hexToRgb('#ff0000');
    expect(result).toEqual({ r: 255, g: 0, b: 0 });
  });
  it('converts #000000 to black', () => {
    expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
  });
  it('returns null for invalid hex', () => {
    expect(hexToRgb('invalid')).toBeNull();
  });
  it('works without hash prefix', () => {
    expect(hexToRgb('00ff00')).toEqual({ r: 0, g: 255, b: 0 });
  });
});

describe('getNeonColor', () => {
  it('returns green tones for green mode', () => {
    const color = getNeonColor(1, 'green');
    expect(color).toContain('rgb(0,');
  });
  it('returns cyan tones for cyan mode', () => {
    const color = getNeonColor(1, 'cyan');
    expect(color).toContain('rgb(0,');
  });
  it('returns purple tones for purple mode', () => {
    const color = getNeonColor(1, 'purple');
    expect(color).toContain('rgb(');
  });
  it('brightness 0 gives dark color', () => {
    const color = getNeonColor(0, 'green');
    expect(color).toBe('rgb(0, 0, 0)');
  });
});

describe('sampleRegion', () => {
  const makeImageData = (width: number, height: number, fillColor: [number, number, number, number]) => {
    const data = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < width * height; i++) {
      data[i * 4] = fillColor[0];
      data[i * 4 + 1] = fillColor[1];
      data[i * 4 + 2] = fillColor[2];
      data[i * 4 + 3] = fillColor[3];
    }
    return data;
  };

  it('samples a solid white region correctly', () => {
    const data = makeImageData(10, 10, [255, 255, 255, 255]);
    const sample = sampleRegion(data, 10, 10, 0, 0, 10, 10, { contrast: 0, brightness: 0 });
    expect(sample.brightness).toBeCloseTo(1, 4);
  });

  it('samples a solid black region correctly', () => {
    const data = makeImageData(10, 10, [0, 0, 0, 255]);
    const sample = sampleRegion(data, 10, 10, 0, 0, 10, 10, { contrast: 0, brightness: 0 });
    expect(sample.brightness).toBe(0);
  });

  it('handles fully transparent pixels gracefully', () => {
    const data = makeImageData(4, 4, [128, 128, 128, 0]);
    const sample = sampleRegion(data, 4, 4, 0, 0, 4, 4, { contrast: 0, brightness: 0 });
    expect(sample.brightness).toBe(1);
  });
});
