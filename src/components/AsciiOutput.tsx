'use client';

import { useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import type { AsciiResult, ConversionOptions } from '@/types';

interface Props {
  result: AsciiResult | null;
  isConverting: boolean;
  options: ConversionOptions;
}

export default function AsciiOutput({ result, isConverting, options }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  const bgColor = useMemo(() => {
    switch (options.colorMode) {
      case 'neon-green':
      case 'neon-cyan':
      case 'neon-purple':
      case 'monochrome':
        return '#000000';
      case 'color':
        return '#111111';
      case 'inverted':
        return '#ffffff';
      default:
        return '#000000';
    }
  }, [options.colorMode]);

  const defaultTextColor = useMemo(() => {
    switch (options.colorMode) {
      case 'neon-green':
        return '#00ff41';
      case 'neon-cyan':
        return '#00ffff';
      case 'neon-purple':
        return '#bc00ff';
      case 'inverted':
        return '#000000';
      default:
        return '#e5e7eb';
    }
  }, [options.colorMode]);

  if (isConverting) {
    return (
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="p-3 border-b border-gray-800 flex items-center gap-2">
          <div className="flex gap-1">
            {[0, 1, 2].map(i => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full bg-green-500"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.2, delay: i * 0.2, repeat: Infinity }}
              />
            ))}
          </div>
          <span className="text-xs font-mono text-gray-500">Converting...</span>
        </div>
        <div className="p-4 space-y-2">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="skeleton h-3 rounded" style={{ width: `${85 + Math.random() * 15}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="glass-card rounded-xl overflow-hidden"
    >
      {/* Stats bar */}
      <div className="p-3 border-b border-gray-800 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-4 font-mono text-xs text-gray-500">
          <span>
            <span className="text-green-400">{result.width}</span>
            <span className="text-gray-600"> ×</span>
            <span className="text-green-400"> {result.height}</span>
            <span className="text-gray-600"> chars</span>
          </span>
          <span className="text-gray-700">|</span>
          <span>
            <span className="text-cyan-400">{result.charCount.toLocaleString()}</span>
            <span className="text-gray-600"> total</span>
          </span>
          <span className="text-gray-700">|</span>
          <span>
            <span className="text-purple-400">{result.renderTimeMs}</span>
            <span className="text-gray-600">ms</span>
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-gray-600">
          <span className="uppercase text-gray-700">{options.charSet}</span>
          <span>·</span>
          <span className="uppercase text-gray-700">{options.colorMode}</span>
        </div>
      </div>

      {/* ASCII art output */}
      <div
        ref={containerRef}
        className="relative overflow-auto max-h-[600px] crt-overlay"
        style={{ backgroundColor: bgColor }}
        role="img"
        aria-label={`ASCII art — ${result.width} by ${result.height} characters`}
      >
        <pre
          className="ascii-output p-3 select-text"
          style={{
            fontSize: `${options.fontSize}px`,
            lineHeight: options.lineHeight,
            color: defaultTextColor,
          }}
        >
          {result.lines.map((line, li) => (
            <div key={li}>
              {line.cells.map((cell, ci) => (
                cell.color ? (
                  <span key={ci} style={{ color: cell.color }}>
                    {cell.char}
                  </span>
                ) : (
                  <span key={ci}>{cell.char}</span>
                )
              ))}
            </div>
          ))}
        </pre>
      </div>
    </motion.div>
  );
}
