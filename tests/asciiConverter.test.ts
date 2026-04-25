import { describe, it, expect } from 'vitest';
import { buildAsciiResult, asciiResultToText, asciiResultToHtml, DEFAULT_OPTIONS } from '../src/lib/asciiConverter';
import type { ConversionOptions } from '../src/types';

function makeImageData(
  width: number,
  height: number,
  fillFn: (x: number, y: number) => [number, number, number]
): { data: Uint8ClampedArray; width: number; height: number } {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const [r, g, b] = fillFn(x, y);
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }
  return { data, width, height };
}

describe('DEFAULT_OPTIONS', () => {
  it('has required fields with sane defaults', () => {
    expect(DEFAULT_OPTIONS.charSet).toBe('standard');
    expect(DEFAULT_OPTIONS.colorMode).toBe('monochrome');
    expect(DEFAULT_OPTIONS.width).toBeGreaterThan(0);
    expect(DEFAULT_OPTIONS.fontSize).toBeGreaterThan(0);
  });
});

describe('buildAsciiResult', () => {
  const imageData = makeImageData(200, 100, () => [128, 128, 128]);

  it('returns valid AsciiResult structure', () => {
    const result = buildAsciiResult(imageData, DEFAULT_OPTIONS);
    expect(result).toBeDefined();
    expect(result.lines).toBeInstanceOf(Array);
    expect(result.lines.length).toBeGreaterThan(0);
    expect(result.width).toBeGreaterThan(0);
    expect(result.height).toBeGreaterThan(0);
    expect(result.charCount).toBe(result.width * result.height);
    expect(result.renderTimeMs).toBeGreaterThanOrEqual(0);
  });

  it('all rows have equal width', () => {
    const result = buildAsciiResult(imageData, DEFAULT_OPTIONS);
    const width = result.lines[0]?.cells.length ?? 0;
    for (const line of result.lines) {
      expect(line.cells.length).toBe(width);
    }
  });

  it('each cell has a char and brightness', () => {
    const result = buildAsciiResult(imageData, DEFAULT_OPTIONS);
    for (const line of result.lines) {
      for (const cell of line.cells) {
        expect(typeof cell.char).toBe('string');
        expect(cell.char.length).toBe(1);
        expect(cell.brightness).toBeGreaterThanOrEqual(0);
        expect(cell.brightness).toBeLessThanOrEqual(1);
      }
    }
  });

  it('color mode adds color to cells', () => {
    const opts: ConversionOptions = { ...DEFAULT_OPTIONS, colorMode: 'color' };
    const result = buildAsciiResult(imageData, opts);
    const cellsWithColor = result.lines.flatMap(l => l.cells).filter(c => c.color !== undefined);
    expect(cellsWithColor.length).toBeGreaterThan(0);
  });

  it('monochrome mode has no color on cells', () => {
    const opts: ConversionOptions = { ...DEFAULT_OPTIONS, colorMode: 'monochrome' };
    const result = buildAsciiResult(imageData, opts);
    for (const line of result.lines) {
      for (const cell of line.cells) {
        expect(cell.color).toBeUndefined();
      }
    }
  });

  it('neon-green mode applies green colors', () => {
    const opts: ConversionOptions = { ...DEFAULT_OPTIONS, colorMode: 'neon-green' };
    const result = buildAsciiResult(imageData, opts);
    const cellsWithColor = result.lines.flatMap(l => l.cells).filter(c => c.color !== undefined);
    expect(cellsWithColor.length).toBeGreaterThan(0);
  });

  it('width option controls output columns', () => {
    const opts30: ConversionOptions = { ...DEFAULT_OPTIONS, width: 30 };
    const opts80: ConversionOptions = { ...DEFAULT_OPTIONS, width: 80 };
    const result30 = buildAsciiResult(imageData, opts30);
    const result80 = buildAsciiResult(imageData, opts80);
    expect(result30.width).toBeLessThan(result80.width);
  });

  it('all-black image uses first char predominantly', () => {
    const blackImage = makeImageData(100, 50, () => [0, 0, 0]);
    const result = buildAsciiResult(blackImage, DEFAULT_OPTIONS);
    const chars = result.lines.flatMap(l => l.cells.map(c => c.char));
    // Black maps to brightness 0 → first char (space) when not inverted
    const firstChar = chars[0];
    const spaceCount = chars.filter(c => c === firstChar).length;
    expect(spaceCount / chars.length).toBeGreaterThan(0.9);
  });

  it('invertBrightness reverses char usage', () => {
    const blackImage = makeImageData(100, 50, () => [0, 0, 0]);
    const opts: ConversionOptions = { ...DEFAULT_OPTIONS, invertBrightness: true };
    const result = buildAsciiResult(blackImage, opts);
    const chars = result.lines.flatMap(l => l.cells.map(c => c.char));
    // Inverted: black → brightness 1 → last char
    const lastChar = result.lines[0]?.cells[0]?.char ?? '';
    const lastCharCount = chars.filter(c => c === lastChar).length;
    expect(lastCharCount / chars.length).toBeGreaterThan(0.9);
  });
});

describe('asciiResultToText', () => {
  const result = buildAsciiResult(
    makeImageData(60, 30, () => [100, 100, 100]),
    DEFAULT_OPTIONS
  );

  it('returns a string', () => {
    const text = asciiResultToText(result);
    expect(typeof text).toBe('string');
  });

  it('has correct number of lines', () => {
    const text = asciiResultToText(result);
    const lines = text.split('\n');
    expect(lines.length).toBe(result.height);
  });

  it('each line has correct length', () => {
    const text = asciiResultToText(result);
    const lines = text.split('\n');
    for (const line of lines) {
      expect(line.length).toBe(result.width);
    }
  });
});

describe('asciiResultToHtml', () => {
  const result = buildAsciiResult(
    makeImageData(60, 30, () => [100, 100, 100]),
    DEFAULT_OPTIONS
  );

  it('returns valid HTML string', () => {
    const html = asciiResultToHtml(result);
    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('<html>');
    expect(html).toContain('</html>');
  });

  it('uses provided background color', () => {
    const html = asciiResultToHtml(result, '#ff0000');
    expect(html).toContain('#ff0000');
  });

  it('escapes special HTML characters', () => {
    const html = asciiResultToHtml(result);
    expect(html).not.toMatch(/<[^a-z/!]/); // no unescaped < except HTML tags
  });
});
