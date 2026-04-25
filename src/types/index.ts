export type CharSetName =
  | 'standard'
  | 'dense'
  | 'minimal'
  | 'blocks'
  | 'braille'
  | 'math'
  | 'arrows'
  | 'dots'
  | 'binary'
  | 'hex'
  | 'emoji'
  | 'matrix';

export type ColorMode = 'monochrome' | 'color' | 'inverted' | 'neon-green' | 'neon-cyan' | 'neon-purple';

export type OutputFormat = 'png' | 'txt' | 'html';

export interface ConversionOptions {
  charSet: CharSetName;
  colorMode: ColorMode;
  width: number;
  contrast: number;
  brightness: number;
  fontSize: number;
  invertBrightness: boolean;
  lineHeight: number;
}

export interface AsciiCell {
  char: string;
  color?: string;
  brightness: number;
}

export interface AsciiLine {
  cells: AsciiCell[];
}

export interface AsciiResult {
  lines: AsciiLine[];
  width: number;
  height: number;
  charCount: number;
  renderTimeMs: number;
}

export interface PixelSample {
  r: number;
  g: number;
  b: number;
  a: number;
  brightness: number;
}

export interface ImageProcessingOptions {
  contrast: number;
  brightness: number;
}

export interface CharSetDefinition {
  name: CharSetName;
  label: string;
  description: string;
  chars: string;
  reversed?: boolean;
}

export type SourceType = 'upload' | 'webcam' | null;

export interface AppState {
  source: SourceType;
  imageDataUrl: string | null;
  result: AsciiResult | null;
  options: ConversionOptions;
  isConverting: boolean;
  error: string | null;
}
