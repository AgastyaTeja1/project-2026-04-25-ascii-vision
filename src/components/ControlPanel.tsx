'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ConversionOptions, CharSetName, ColorMode } from '@/types';
import { getAllCharSetOptions } from '@/lib/charSets';

const COLOR_MODES: Array<{ value: ColorMode; label: string; preview: string }> = [
  { value: 'monochrome', label: 'Mono', preview: '░▒▓' },
  { value: 'color', label: 'Color', preview: '🎨' },
  { value: 'inverted', label: 'Invert', preview: '▓▒░' },
  { value: 'neon-green', label: 'Matrix', preview: '🟢' },
  { value: 'neon-cyan', label: 'Cyber', preview: '🔵' },
  { value: 'neon-purple', label: 'Vibe', preview: '🟣' },
];

interface Slider {
  key: keyof ConversionOptions;
  label: string;
  min: number;
  max: number;
  step: number;
  format?: (v: number) => string;
}

const SLIDERS: Slider[] = [
  { key: 'width', label: 'Width', min: 30, max: 200, step: 5, format: v => `${v} chars` },
  { key: 'fontSize', label: 'Font Size', min: 6, max: 20, step: 1, format: v => `${v}px` },
  { key: 'contrast', label: 'Contrast', min: -128, max: 128, step: 4, format: v => (v >= 0 ? `+${v}` : `${v}`) },
  { key: 'brightness', label: 'Brightness', min: -128, max: 128, step: 4, format: v => (v >= 0 ? `+${v}` : `${v}`) },
];

interface StatsProps {
  width: number;
  height: number;
  chars: number;
  ms: number;
}

interface Props {
  options: ConversionOptions;
  onChange: (opts: Partial<ConversionOptions>) => void;
  onReconvert?: () => void;
  stats?: StatsProps;
}

export default function ControlPanel({ options, onChange, onReconvert, stats }: Props) {
  const [charSetOpen, setCharSetOpen] = useState(false);
  const charSetOptions = getAllCharSetOptions();

  return (
    <div className="glass-card rounded-xl p-4 space-y-5">
      <h2 className="font-mono text-sm font-semibold text-gray-300 uppercase tracking-wider flex items-center gap-2">
        <span className="text-green-400">⚙</span> Controls
      </h2>

      {/* Color Mode */}
      <div className="space-y-2">
        <label className="block text-xs font-mono text-gray-500 uppercase tracking-wide">Color Mode</label>
        <div className="grid grid-cols-3 gap-1.5">
          {COLOR_MODES.map(mode => (
            <motion.button
              key={mode.value}
              onClick={() => onChange({ colorMode: mode.value })}
              className={`
                py-1.5 px-2 rounded text-xs font-mono flex flex-col items-center gap-0.5 transition-all border
                ${
                  options.colorMode === mode.value
                    ? 'border-green-500/50 bg-green-500/10 text-green-300'
                    : 'border-gray-700 text-gray-500 hover:border-gray-500 hover:text-gray-300'
                }
              `}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              aria-pressed={options.colorMode === mode.value}
            >
              <span className="text-base leading-none">{mode.preview}</span>
              <span className="text-[10px]">{mode.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Character Set */}
      <div className="space-y-2">
        <label className="block text-xs font-mono text-gray-500 uppercase tracking-wide">Character Set</label>
        <div className="relative">
          <motion.button
            onClick={() => setCharSetOpen(v => !v)}
            className="w-full glass-card rounded-lg px-3 py-2 text-left text-sm font-mono text-gray-300 flex items-center justify-between hover:border-green-600 transition-colors"
            whileHover={{ scale: 1.01 }}
            aria-haspopup="listbox"
            aria-expanded={charSetOpen}
          >
            <span>
              <span className="text-green-400">{charSetOptions.find(c => c.value === options.charSet)?.label ?? options.charSet}</span>
              <span className="text-gray-600 text-xs ml-2">
                {charSetOptions.find(c => c.value === options.charSet)?.description?.slice(0, 28)}...
              </span>
            </span>
            <span className={`text-gray-600 transition-transform duration-200 ${charSetOpen ? 'rotate-180' : ''}`}>▾</span>
          </motion.button>

          <AnimatePresence>
            {charSetOpen && (
              <motion.ul
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
                className="absolute z-50 top-full mt-1 w-full bg-gray-900 border border-gray-700 rounded-lg overflow-hidden shadow-xl max-h-60 overflow-y-auto"
                role="listbox"
              >
                {charSetOptions.map(opt => (
                  <motion.li
                    key={opt.value}
                    onClick={() => {
                      onChange({ charSet: opt.value as CharSetName });
                      setCharSetOpen(false);
                    }}
                    className={`px-3 py-2 cursor-pointer text-xs font-mono hover:bg-green-500/10 transition-colors ${
                      options.charSet === opt.value ? 'text-green-400 bg-green-500/5' : 'text-gray-400'
                    }`}
                    role="option"
                    aria-selected={options.charSet === opt.value}
                    whileHover={{ x: 3 }}
                  >
                    <div className="font-medium">{opt.label}</div>
                    <div className="text-gray-600 text-[10px]">{opt.description}</div>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-3">
        {SLIDERS.map(slider => {
          const val = options[slider.key] as number;
          return (
            <div key={slider.key} className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-gray-500 uppercase tracking-wide">{slider.label}</span>
                <span className="text-green-400">{slider.format ? slider.format(val) : val}</span>
              </div>
              <input
                type="range"
                min={slider.min}
                max={slider.max}
                step={slider.step}
                value={val}
                onChange={e => onChange({ [slider.key]: Number(e.target.value) })}
                className="w-full"
                aria-label={slider.label}
              />
              <div className="flex justify-between text-[10px] font-mono text-gray-700">
                <span>{slider.min}</span>
                <span>{slider.max}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Toggles */}
      <div className="space-y-2">
        {[{ key: 'invertBrightness' as const, label: 'Invert Brightness' }].map(toggle => (
          <label key={toggle.key} className="flex items-center justify-between cursor-pointer group">
            <span className="text-xs font-mono text-gray-400 group-hover:text-gray-300 transition-colors">
              {toggle.label}
            </span>
            <div
              onClick={() => onChange({ [toggle.key]: !options[toggle.key] })}
              className={`
                relative w-10 h-5 rounded-full transition-colors duration-200 cursor-pointer border
                ${options[toggle.key] ? 'bg-green-500/20 border-green-500/50' : 'bg-gray-800 border-gray-700'}
              `}
              role="switch"
              aria-checked={options[toggle.key] as boolean}
              tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && onChange({ [toggle.key]: !options[toggle.key] })}
            >
              <motion.div
                className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow"
                animate={{ x: options[toggle.key] ? 20 : 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              />
            </div>
          </label>
        ))}
      </div>

      {/* Stats */}
      {stats && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="border-t border-gray-800 pt-4 space-y-1.5"
        >
          <p className="text-xs font-mono text-gray-600 uppercase tracking-wide mb-2">Last Render</p>
          {[
            { label: 'Columns', value: stats.width },
            { label: 'Rows', value: stats.height },
            { label: 'Chars', value: stats.chars.toLocaleString() },
            { label: 'Time', value: `${stats.ms}ms` },
          ].map(stat => (
            <div key={stat.label} className="flex justify-between text-xs font-mono">
              <span className="text-gray-600">{stat.label}</span>
              <span className="text-green-400">{stat.value}</span>
            </div>
          ))}
        </motion.div>
      )}

      {onReconvert && (
        <motion.button
          onClick={onReconvert}
          className="w-full py-2 border border-green-500/30 text-green-400 rounded-lg text-xs font-mono hover:bg-green-500/10 transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          ↺ Re-render
        </motion.button>
      )}
    </div>
  );
}
