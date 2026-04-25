import type { CharSetDefinition, CharSetName } from '@/types';

export const CHARACTER_SETS: Record<CharSetName, CharSetDefinition> = {
  standard: {
    name: 'standard',
    label: 'Standard',
    description: 'Classic ASCII density gradient from dark to light',
    chars: ' .\'`^",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$',
  },
  dense: {
    name: 'dense',
    label: 'Dense',
    description: 'More characters for higher detail renderings',
    chars: ' .",:;i1!lI|/\\t[]{}()?-_+~<>cr/uvznmXYUCJCLQ0OZmwqpdbkhao*#MW&8%B@$',
  },
  minimal: {
    name: 'minimal',
    label: 'Minimal',
    description: 'Simple 10-level grayscale',
    chars: ' .:-=+*#%@',
  },
  blocks: {
    name: 'blocks',
    label: 'Blocks',
    description: 'Unicode block elements for smooth gradients',
    chars: ' ░▒▓█',
  },
  braille: {
    name: 'braille',
    label: 'Braille',
    description: 'Braille dot patterns for fine detail',
    chars: '⠀⠁⠂⠃⠄⠅⠆⠇⠈⠉⠊⠋⠌⠍⠎⠏⠐⠑⠒⠓⠔⠕⠖⠗⠘⠙⠚⠛⠜⠝⠞⠟⠠⠡⠢⠣⠤⠥⠦⠧⠨⠩⠪⠫⠬⠭⠮⠯⠰⠱⠲⠳⠴⠵⠶⠷⠸⠹⠺⠻⠼⠽⠾⠿',
  },
  math: {
    name: 'math',
    label: 'Math',
    description: 'Mathematical symbols ordered by visual density',
    chars: ' ·∘○◌◯◎●⊕⊗⊘⊙⊚⊛⊜⊝',
  },
  arrows: {
    name: 'arrows',
    label: 'Arrows',
    description: 'Arrow and directional symbols',
    chars: ' ←↑→↓↔↕↖↗↘↙⇐⇑⇒⇓⇔⇕⇖⇗⇘⇙',
  },
  dots: {
    name: 'dots',
    label: 'Dots',
    description: 'Dot density patterns',
    chars: ' ·:∶∷⁘⁙⋮⋯⋰⋱',
  },
  binary: {
    name: 'binary',
    label: 'Binary',
    description: 'Only 0s and 1s — pure digital aesthetic',
    chars: ' 01',
  },
  hex: {
    name: 'hex',
    label: 'Hex',
    description: 'Hexadecimal digits as density',
    chars: ' 0123456789ABCDEF',
  },
  emoji: {
    name: 'emoji',
    label: 'Emoji',
    description: 'Emojis ordered by visual brightness',
    chars: ' ·○◯⭕🔵🟣🔴🟠🟡🟢',
  },
  matrix: {
    name: 'matrix',
    label: 'Matrix',
    description: 'Katakana characters like the Matrix movie',
    chars: ' ｦｧｨｩｪｫｬｭｮｯｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ',
  },
};

export function getCharSet(name: CharSetName): string {
  const def = CHARACTER_SETS[name];
  if (!def) {
    throw new Error(`Unknown character set: ${name}`);
  }
  return def.chars;
}

export function mapBrightnessToChar(brightness: number, chars: string): string {
  if (brightness < 0 || brightness > 1) {
    throw new RangeError(`Brightness must be between 0 and 1, got ${brightness}`);
  }
  const index = Math.min(Math.floor(brightness * chars.length), chars.length - 1);
  return chars[index] ?? chars[chars.length - 1] ?? ' ';
}

export function getAllCharSetOptions(): Array<{ value: CharSetName; label: string; description: string }> {
  return Object.values(CHARACTER_SETS).map(def => ({
    value: def.name,
    label: def.label,
    description: def.description,
  }));
}
