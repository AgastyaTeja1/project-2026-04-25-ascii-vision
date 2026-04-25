import type { AsciiResult, ConversionOptions, AsciiLine, AsciiCell } from '@/types';
import { getCharSet, mapBrightnessToChar } from './charSets';
import { sampleRegion, getNeonColor } from './imageProcessor';

export const DEFAULT_OPTIONS: ConversionOptions = {
  charSet: 'standard',
  colorMode: 'monochrome',
  width: 100,
  contrast: 0,
  brightness: 0,
  fontSize: 12,
  invertBrightness: false,
  lineHeight: 1.2,
};

export function buildAsciiResult(
  imageData: { data: Uint8ClampedArray; width: number; height: number },
  options: ConversionOptions
): AsciiResult {
  const startTime = Date.now();
  const { charSet, colorMode, width, contrast, brightness, invertBrightness } = options;

  const chars = getCharSet(charSet);
  const cellWidth = Math.max(1, Math.floor(imageData.width / width));
  const cellHeight = Math.max(1, Math.floor(cellWidth * 2));

  const cols = Math.floor(imageData.width / cellWidth);
  const rows = Math.floor(imageData.height / cellHeight);

  const lines: AsciiLine[] = [];

  for (let row = 0; row < rows; row++) {
    const cells: AsciiCell[] = [];
    const startY = row * cellHeight;

    for (let col = 0; col < cols; col++) {
      const startX = col * cellWidth;

      const sample = sampleRegion(
        imageData.data,
        imageData.width,
        imageData.height,
        startX,
        startY,
        cellWidth,
        cellHeight,
        { contrast, brightness }
      );

      const mappedBrightness = invertBrightness ? 1 - sample.brightness : sample.brightness;
      const char = mapBrightnessToChar(mappedBrightness, chars);

      let color: string | undefined;
      switch (colorMode) {
        case 'color':
          color = `rgb(${sample.r},${sample.g},${sample.b})`;
          break;
        case 'inverted':
          color = `rgb(${255 - sample.r},${255 - sample.g},${255 - sample.b})`;
          break;
        case 'neon-green':
          color = getNeonColor(sample.brightness, 'green');
          break;
        case 'neon-cyan':
          color = getNeonColor(sample.brightness, 'cyan');
          break;
        case 'neon-purple':
          color = getNeonColor(sample.brightness, 'purple');
          break;
        case 'monochrome':
        default:
          color = undefined;
          break;
      }

      cells.push({ char, color, brightness: sample.brightness });
    }

    lines.push({ cells });
  }

  return {
    lines,
    width: cols,
    height: rows,
    charCount: cols * rows,
    renderTimeMs: Date.now() - startTime,
  };
}

export function asciiResultToText(result: AsciiResult): string {
  return result.lines.map(line => line.cells.map(cell => cell.char).join('')).join('\n');
}

export function asciiResultToHtml(result: AsciiResult, bgColor = '#000000'): string {
  const rows = result.lines
    .map(line => {
      const spans = line.cells
        .map(cell => {
          const style = cell.color ? ` style="color:${cell.color}"` : '';
          const escaped = cell.char === '<' ? '&lt;' : cell.char === '>' ? '&gt;' : cell.char === '&' ? '&amp;' : cell.char === ' ' ? '&nbsp;' : cell.char;
          return `<span${style}>${escaped}</span>`;
        })
        .join('');
      return `<div>${spans}</div>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { background: ${bgColor}; margin: 0; padding: 16px; }
  pre, div { font-family: monospace; font-size: 12px; line-height: 1.2; white-space: pre; }
</style>
</head>
<body>${rows}</body>
</html>`;
}
