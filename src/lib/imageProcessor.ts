import type { ImageProcessingOptions, PixelSample } from '@/types';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function calculateLuminance(r: number, g: number, b: number): number {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function applyContrast(value: number, contrast: number): number {
  const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
  return clamp(factor * (value - 128) + 128, 0, 255);
}

export function applyBrightness(value: number, brightness: number): number {
  return clamp(value + brightness, 0, 255);
}

export function processPixel(r: number, g: number, b: number, options: ImageProcessingOptions): PixelSample {
  const { contrast, brightness } = options;

  const pr = applyBrightness(applyContrast(r, contrast), brightness);
  const pg = applyBrightness(applyContrast(g, contrast), brightness);
  const pb = applyBrightness(applyContrast(b, contrast), brightness);

  return {
    r: Math.round(pr),
    g: Math.round(pg),
    b: Math.round(pb),
    a: 255,
    brightness: calculateLuminance(pr, pg, pb),
  };
}

export function sampleRegion(
  data: Uint8ClampedArray,
  imageWidth: number,
  imageHeight: number,
  startX: number,
  startY: number,
  regionWidth: number,
  regionHeight: number,
  processingOptions: ImageProcessingOptions
): PixelSample {
  let totalR = 0;
  let totalG = 0;
  let totalB = 0;
  let count = 0;

  const endX = Math.min(startX + regionWidth, imageWidth);
  const endY = Math.min(startY + regionHeight, imageHeight);

  for (let y = startY; y < endY; y++) {
    for (let x = startX; x < endX; x++) {
      const idx = (y * imageWidth + x) * 4;
      const alpha = data[idx + 3] ?? 255;
      if (alpha === 0) continue;

      totalR += data[idx] ?? 0;
      totalG += data[idx + 1] ?? 0;
      totalB += data[idx + 2] ?? 0;
      count++;
    }
  }

  if (count === 0) {
    return { r: 255, g: 255, b: 255, a: 0, brightness: 1 };
  }

  const avgR = totalR / count;
  const avgG = totalG / count;
  const avgB = totalB / count;

  return processPixel(avgR, avgG, avgB, processingOptions);
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.round(n).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return null;
  return {
    r: parseInt(result[1] ?? '0', 16),
    g: parseInt(result[2] ?? '0', 16),
    b: parseInt(result[3] ?? '0', 16),
  };
}

export function getNeonColor(brightness: number, mode: 'green' | 'cyan' | 'purple'): string {
  const intensity = Math.round(brightness * 255);
  switch (mode) {
    case 'green':
      return `rgb(0, ${intensity}, ${Math.round(intensity * 0.25)})`;
    case 'cyan':
      return `rgb(0, ${Math.round(intensity * 0.9)}, ${intensity})`;
    case 'purple':
      return `rgb(${Math.round(intensity * 0.7)}, 0, ${intensity})`;
  }
}
