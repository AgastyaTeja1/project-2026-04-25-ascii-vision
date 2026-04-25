'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { asciiResultToText, asciiResultToHtml } from '@/lib/asciiConverter';
import type { AsciiResult, ConversionOptions } from '@/types';

interface Props {
  result: AsciiResult;
  options: ConversionOptions;
}

type DownloadStatus = 'idle' | 'loading' | 'success' | 'error';

export default function DownloadMenu({ result, options }: Props) {
  const [copyStatus, setCopyStatus] = useState<DownloadStatus>('idle');
  const [downloadStatus, setDownloadStatus] = useState<DownloadStatus>('idle');

  const copyToClipboard = useCallback(async () => {
    try {
      const text = asciiResultToText(result);
      await navigator.clipboard.writeText(text);
      setCopyStatus('success');
      setTimeout(() => setCopyStatus('idle'), 2000);
    } catch {
      setCopyStatus('error');
      setTimeout(() => setCopyStatus('idle'), 2000);
    }
  }, [result]);

  const downloadText = useCallback(() => {
    const text = asciiResultToText(result);
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ascii-art-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [result]);

  const downloadHtml = useCallback(() => {
    const bg = options.colorMode === 'inverted' ? '#ffffff' : '#000000';
    const html = asciiResultToHtml(result, bg);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ascii-art-${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }, [result, options.colorMode]);

  const downloadPng = useCallback(async () => {
    setDownloadStatus('loading');
    try {
      const bgColor = options.colorMode === 'inverted' ? '#ffffff' : '#000000';
      const fgColor =
        options.colorMode === 'neon-green'
          ? '#00ff41'
          : options.colorMode === 'neon-cyan'
          ? '#00ffff'
          : options.colorMode === 'neon-purple'
          ? '#bc00ff'
          : options.colorMode === 'inverted'
          ? '#000000'
          : '#e5e7eb';

      const fontSize = options.fontSize;
      const lineHeight = options.lineHeight;
      const charWidth = fontSize * 0.6;
      const charHeight = fontSize * lineHeight;

      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(result.width * charWidth) + 24;
      canvas.height = Math.ceil(result.height * charHeight) + 24;

      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${fontSize}px "JetBrains Mono", "Courier New", monospace`;
      ctx.textBaseline = 'top';

      for (let li = 0; li < result.lines.length; li++) {
        const line = result.lines[li];
        if (!line) continue;
        const y = 12 + li * charHeight;

        for (let ci = 0; ci < line.cells.length; ci++) {
          const cell = line.cells[ci];
          if (!cell) continue;
          const x = 12 + ci * charWidth;
          ctx.fillStyle = cell.color ?? fgColor;
          ctx.fillText(cell.char, x, y);
        }
      }

      canvas.toBlob(blob => {
        if (!blob) {
          setDownloadStatus('error');
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ascii-art-${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
        setDownloadStatus('success');
        setTimeout(() => setDownloadStatus('idle'), 2000);
      }, 'image/png');
    } catch {
      setDownloadStatus('error');
      setTimeout(() => setDownloadStatus('idle'), 2000);
    }
  }, [result, options]);

  const buttons = [
    {
      label: copyStatus === 'success' ? '✓ Copied!' : copyStatus === 'error' ? '✗ Failed' : '📋 Copy Text',
      onClick: copyToClipboard,
      color: 'green',
      disabled: copyStatus === 'loading',
    },
    {
      label: '📄 Save TXT',
      onClick: downloadText,
      color: 'cyan',
      disabled: false,
    },
    {
      label: '🌐 Save HTML',
      onClick: downloadHtml,
      color: 'purple',
      disabled: false,
    },
    {
      label:
        downloadStatus === 'loading'
          ? '⏳ Rendering...'
          : downloadStatus === 'success'
          ? '✓ Downloaded!'
          : downloadStatus === 'error'
          ? '✗ Failed'
          : '🖼 Save PNG',
      onClick: downloadPng,
      color: 'amber',
      disabled: downloadStatus === 'loading',
    },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {buttons.map((btn, i) => (
        <motion.button
          key={i}
          onClick={btn.onClick}
          disabled={btn.disabled}
          className={`
            px-4 py-2 rounded-lg text-xs font-mono font-medium transition-all duration-200 border
            disabled:opacity-50 disabled:cursor-not-allowed
            ${btn.color === 'green' ? 'border-green-500/30 text-green-400 bg-green-500/5 hover:bg-green-500/15' : ''}
            ${btn.color === 'cyan' ? 'border-cyan-500/30 text-cyan-400 bg-cyan-500/5 hover:bg-cyan-500/15' : ''}
            ${btn.color === 'purple' ? 'border-purple-500/30 text-purple-400 bg-purple-500/5 hover:bg-purple-500/15' : ''}
            ${btn.color === 'amber' ? 'border-amber-500/30 text-amber-400 bg-amber-500/5 hover:bg-amber-500/15' : ''}
          `}
          whileHover={!btn.disabled ? { scale: 1.04, y: -1 } : {}}
          whileTap={!btn.disabled ? { scale: 0.96 } : {}}
          aria-label={btn.label}
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={btn.label}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {btn.label}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      ))}
    </div>
  );
}
