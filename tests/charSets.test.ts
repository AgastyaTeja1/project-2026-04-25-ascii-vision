import { describe, it, expect } from 'vitest';
import {
  CHARACTER_SETS,
  getCharSet,
  mapBrightnessToChar,
  getAllCharSetOptions,
} from '../src/lib/charSets';
import type { CharSetName } from '../src/types';

describe('CHARACTER_SETS', () => {
  it('defines all expected character sets', () => {
    const expectedSets: CharSetName[] = [
      'standard', 'dense', 'minimal', 'blocks', 'braille',
      'math', 'arrows', 'dots', 'binary', 'hex', 'emoji', 'matrix',
    ];
    for (const name of expectedSets) {
      expect(CHARACTER_SETS[name]).toBeDefined();
      expect(CHARACTER_SETS[name]?.chars.length).toBeGreaterThan(1);
    }
  });

  it('all character sets have required fields', () => {
    for (const def of Object.values(CHARACTER_SETS)) {
      expect(def.name).toBeTruthy();
      expect(def.label).toBeTruthy();
      expect(def.description).toBeTruthy();
      expect(def.chars).toBeTruthy();
      expect(typeof def.chars).toBe('string');
    }
  });

  it('minimal charset has correct structure', () => {
    expect(CHARACTER_SETS.minimal.chars.length).toBe(10);
    expect(CHARACTER_SETS.minimal.chars[0]).toBe(' ');
  });

  it('binary charset contains only space, 0, 1', () => {
    const chars = CHARACTER_SETS.binary.chars;
    for (const c of chars) {
      expect([' ', '0', '1']).toContain(c);
    }
  });
});

describe('getCharSet', () => {
  it('returns correct chars for standard', () => {
    const chars = getCharSet('standard');
    expect(chars.length).toBeGreaterThan(50);
    expect(chars[0]).toBe(' ');
  });

  it('throws for unknown character set', () => {
    expect(() => getCharSet('nonexistent' as CharSetName)).toThrow('Unknown character set: nonexistent');
  });
});

describe('mapBrightnessToChar', () => {
  const chars = ' .:-=+*#%@'; // minimal

  it('maps brightness 0 to first char (darkest)', () => {
    expect(mapBrightnessToChar(0, chars)).toBe(' ');
  });

  it('maps brightness close to 1 to last char (brightest)', () => {
    expect(mapBrightnessToChar(0.999, chars)).toBe('@');
  });

  it('maps brightness 0.5 to a middle char', () => {
    const char = mapBrightnessToChar(0.5, chars);
    expect(chars).toContain(char);
    const idx = chars.indexOf(char);
    expect(idx).toBeGreaterThanOrEqual(3);
    expect(idx).toBeLessThan(7);
  });

  it('maps brightness 1 to last char', () => {
    expect(mapBrightnessToChar(1, chars)).toBe('@');
  });

  it('throws for out-of-range brightness', () => {
    expect(() => mapBrightnessToChar(-0.1, chars)).toThrow(RangeError);
    expect(() => mapBrightnessToChar(1.1, chars)).toThrow(RangeError);
  });

  it('returns a char from the set for all valid brightness values', () => {
    const testValues = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 0.999, 1];
    for (const v of testValues) {
      const char = mapBrightnessToChar(v, chars);
      expect(chars).toContain(char);
    }
  });
});

describe('getAllCharSetOptions', () => {
  it('returns an array of options', () => {
    const opts = getAllCharSetOptions();
    expect(Array.isArray(opts)).toBe(true);
    expect(opts.length).toBe(Object.keys(CHARACTER_SETS).length);
  });

  it('each option has value, label, description', () => {
    const opts = getAllCharSetOptions();
    for (const opt of opts) {
      expect(opt.value).toBeTruthy();
      expect(opt.label).toBeTruthy();
      expect(opt.description).toBeTruthy();
    }
  });
});
