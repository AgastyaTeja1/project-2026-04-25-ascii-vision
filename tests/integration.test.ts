import { describe, it, expect } from 'vitest';
import { buildAsciiResult, asciiResultToText } from '../src/lib/asciiConverter';
import { DEFAULT_OPTIONS } from '../src/lib/asciiConverter';
import type { ConversionOptions } from '../src/types';

function makeGradientImage(width: number, height: number) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const brightness = Math.round((x / width) * 255);
      data[idx] = brightness;
      data[idx + 1] = brightness;
      data[idx + 2] = brightness;
      data[idx + 3] = 255;
    }
  }
  return { data, width, height };
}

describe('Full ASCII Pipeline Integration', () => {
  it('converts a gradient image to ASCII with increasing character density', () => {
    const imageData = makeGradientImage(200, 100);
    const options: ConversionOptions = {
      ...DEFAULT_OPTIONS,
      width: 40,
      colorMode: 'monochrome',
      contrast: 0,
      brightness: 0,
    };

    const result = buildAsciiResult(imageData, options);
    expect(result.lines.length).toBeGreaterThan(0);

    // First cells (dark) should have low brightness
    const firstLine = result.lines[0];
    expect(firstLine).toBeDefined();
    if (!firstLine) return;

    const firstCell = firstLine.cells[0];
    const lastCell = firstLine.cells[firstLine.cells.length - 1];
    expect(firstCell?.brightness ?? 1).toBeLessThan(lastCell?.brightness ?? 0);
  });

  it('color mode produces different output than monochrome', () => {
    const imageData = makeGradientImage(100, 50);

    const monoResult = buildAsciiResult(imageData, { ...DEFAULT_OPTIONS, colorMode: 'monochrome' });
    const colorResult = buildAsciiResult(imageData, { ...DEFAULT_OPTIONS, colorMode: 'color' });

    const monoText = asciiResultToText(monoResult);
    const colorText = asciiResultToText(colorResult);

    // Text content should be the same (same chars)
    expect(monoText).toBe(colorText);

    // But color result should have colors on cells
    const colorCells = colorResult.lines.flatMap(l => l.cells).filter(c => c.color !== undefined);
    const monoCells = monoResult.lines.flatMap(l => l.cells).filter(c => c.color !== undefined);

    expect(colorCells.length).toBeGreaterThan(0);
    expect(monoCells.length).toBe(0);
  });

  it('handles all 12 character sets without error', () => {
    const imageData = makeGradientImage(100, 50);
    const charSets: ConversionOptions['charSet'][] = [
      'standard', 'dense', 'minimal', 'blocks', 'braille',
      'math', 'arrows', 'dots', 'binary', 'hex', 'emoji', 'matrix',
    ];

    for (const charSet of charSets) {
      const result = buildAsciiResult(imageData, { ...DEFAULT_OPTIONS, charSet });
      expect(result.lines.length).toBeGreaterThan(0);
      expect(result.charCount).toBeGreaterThan(0);

      const text = asciiResultToText(result);
      expect(text.length).toBeGreaterThan(0);
    }
  });

  it('handles all 6 color modes without error', () => {
    const imageData = makeGradientImage(100, 50);
    const colorModes: ConversionOptions['colorMode'][] = [
      'monochrome', 'color', 'inverted', 'neon-green', 'neon-cyan', 'neon-purple',
    ];

    for (const colorMode of colorModes) {
      const result = buildAsciiResult(imageData, { ...DEFAULT_OPTIONS, colorMode });
      expect(result.lines.length).toBeGreaterThan(0);
    }
  });

  it('handles very small images', () => {
    const tiny = { data: new Uint8ClampedArray([128, 128, 128, 255, 64, 64, 64, 255, 192, 192, 192, 255, 255, 255, 255, 255]), width: 2, height: 2 };
    const result = buildAsciiResult(tiny, { ...DEFAULT_OPTIONS, width: 2 });
    expect(result).toBeDefined();
    expect(result.charCount).toBeGreaterThan(0);
  });

  it('contrast adjustment changes output characters', () => {
    const imageData = makeGradientImage(100, 50);

    const lowContrast = buildAsciiResult(imageData, { ...DEFAULT_OPTIONS, contrast: -100 });
    const highContrast = buildAsciiResult(imageData, { ...DEFAULT_OPTIONS, contrast: 100 });

    const lowText = asciiResultToText(lowContrast);
    const highText = asciiResultToText(highContrast);

    expect(lowText).not.toBe(highText);
  });

  it('brightness adjustment changes output characters', () => {
    const imageData = makeGradientImage(100, 50);

    const darkResult = buildAsciiResult(imageData, { ...DEFAULT_OPTIONS, brightness: -80 });
    const brightResult = buildAsciiResult(imageData, { ...DEFAULT_OPTIONS, brightness: 80 });

    const darkText = asciiResultToText(darkResult);
    const brightText = asciiResultToText(brightResult);

    expect(darkText).not.toBe(brightText);
  });
});
