'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/Header';
import ImageUploader from '@/components/ImageUploader';
import WebcamCapture from '@/components/WebcamCapture';
import AsciiOutput from '@/components/AsciiOutput';
import ControlPanel from '@/components/ControlPanel';
import DownloadMenu from '@/components/DownloadMenu';
import ExamplesGallery from '@/components/ExamplesGallery';
import { buildAsciiResult } from '@/lib/asciiConverter';
import { DEFAULT_OPTIONS } from '@/lib/asciiConverter';
import type { AsciiResult, ConversionOptions, SourceType } from '@/types';

export default function Home() {
  const [source, setSource] = useState<SourceType>(null);
  const [options, setOptions] = useState<ConversionOptions>(DEFAULT_OPTIONS);
  const [result, setResult] = useState<AsciiResult | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const convertImage = useCallback(
    (imageDataUrl: string) => {
      setIsConverting(true);
      setError(null);

      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const targetWidth = Math.min(img.width, 1200);
          const scale = targetWidth / img.width;
          canvas.width = targetWidth;
          canvas.height = Math.round(img.height * scale);

          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas 2D context unavailable');

          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const asciiResult = buildAsciiResult(imageData, options);
          setResult(asciiResult);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Conversion failed');
        } finally {
          setIsConverting(false);
        }
      };
      img.onerror = () => {
        setError('Failed to load image');
        setIsConverting(false);
      };
      img.src = imageDataUrl;
    },
    [options]
  );

  const handleOptionsChange = useCallback(
    (newOptions: Partial<ConversionOptions>) => {
      setOptions(prev => {
        const updated = { ...prev, ...newOptions };
        return updated;
      });
    },
    []
  );

  const handleReconvert = useCallback(
    (imageDataUrl: string) => {
      if (imageDataUrl) convertImage(imageDataUrl);
    },
    [convertImage]
  );

  return (
    <div className="min-h-screen bg-gray-950 cyber-grid-bg relative overflow-x-hidden">
      {/* Ambient glow background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-green-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/3 rounded-full blur-3xl" />
      </div>

      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      <Header />

      <main className="relative z-10 container mx-auto px-4 pb-20 max-w-screen-2xl">
        {/* Source Selection */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex flex-wrap gap-3 mb-6 justify-center">
            {(['upload', 'webcam'] as const).map(s => (
              <motion.button
                key={s}
                onClick={() => {
                  setSource(s);
                  setResult(null);
                  setError(null);
                }}
                className={`
                  px-6 py-2.5 rounded-lg font-mono text-sm font-medium transition-all duration-200
                  border-2 uppercase tracking-wider
                  ${
                    source === s
                      ? 'border-green-400 bg-green-400/10 text-green-400 shadow-glow'
                      : 'border-gray-700 text-gray-400 hover:border-green-600 hover:text-green-300'
                  }
                `}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                aria-pressed={source === s}
              >
                {s === 'upload' ? '📁 Upload Image' : '📷 Live Webcam'}
              </motion.button>
            ))}
          </div>
        </motion.section>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
          {/* Left: Source + Output */}
          <div className="space-y-6 min-w-0">
            <AnimatePresence mode="wait">
              {source === null && (
                <motion.div
                  key="welcome"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                >
                  <ExamplesGallery onSelectExample={convertImage} />
                </motion.div>
              )}

              {source === 'upload' && (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <ImageUploader onImageLoad={convertImage} />
                </motion.div>
              )}

              {source === 'webcam' && (
                <motion.div
                  key="webcam"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <WebcamCapture onCapture={convertImage} options={options} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="glass-card border-red-500/30 bg-red-900/20 p-4 text-red-400 font-mono text-sm"
                  role="alert"
                >
                  ⚠ {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* ASCII Output */}
            <AnimatePresence>
              {(result || isConverting) && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <AsciiOutput result={result} isConverting={isConverting} options={options} />
                  {result && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="mt-4"
                    >
                      <DownloadMenu result={result} options={options} />
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Controls */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="xl:sticky xl:top-6 xl:self-start"
          >
            <ControlPanel
              options={options}
              onChange={handleOptionsChange}
              onReconvert={result ? () => handleReconvert((document.querySelector('.ascii-source-img') as HTMLImageElement)?.src || '') : undefined}
              stats={result ? { width: result.width, height: result.height, chars: result.charCount, ms: result.renderTimeMs } : undefined}
            />
          </motion.div>
        </div>
      </main>
    </div>
  );
}
