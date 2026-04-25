'use client';

import { useCallback, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  onImageLoad: (dataUrl: string) => void;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp', 'image/svg+xml'];
const MAX_SIZE_MB = 10;

export default function ImageUploader({ onImageLoad }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: string } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      setLoadError(null);

      if (!ACCEPTED_TYPES.includes(file.type)) {
        setLoadError('Unsupported file type. Please use JPG, PNG, WebP, GIF, or BMP.');
        return;
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setLoadError(`File too large. Max ${MAX_SIZE_MB}MB.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = e => {
        const dataUrl = e.target?.result as string;
        setPreview(dataUrl);
        setFileInfo({
          name: file.name,
          size: `${(file.size / 1024).toFixed(1)} KB`,
        });
        onImageLoad(dataUrl);
      };
      reader.readAsDataURL(file);
    },
    [onImageLoad]
  );

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setIsDragging(false), []);

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  return (
    <div className="space-y-4">
      <motion.div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => inputRef.current?.click()}
        className={`
          relative glass-card p-8 rounded-xl cursor-pointer transition-all duration-300
          border-2 border-dashed text-center select-none
          ${isDragging ? 'dropzone-active border-green-400' : 'border-gray-700 hover:border-green-600'}
        `}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        role="button"
        tabIndex={0}
        aria-label="Click or drag to upload image"
        onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          className="hidden"
          onChange={onInputChange}
          aria-hidden="true"
        />

        <AnimatePresence mode="wait">
          {isDragging ? (
            <motion.div
              key="dragging"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="text-5xl animate-bounce">⬇</div>
              <p className="text-green-400 font-mono text-lg font-bold">Drop it!</p>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-gray-600 flex items-center justify-center text-3xl text-gray-500 group-hover:border-green-500 transition-colors">
                📸
              </div>
              <div>
                <p className="text-gray-300 font-medium">
                  <span className="text-green-400 font-semibold">Click to upload</span> or drag & drop
                </p>
                <p className="text-gray-600 text-sm mt-1 font-mono">JPG, PNG, WebP, GIF, BMP — max {MAX_SIZE_MB}MB</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Error */}
      <AnimatePresence>
        {loadError && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-red-400 text-sm font-mono"
            role="alert"
          >
            ⚠ {loadError}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Preview */}
      <AnimatePresence>
        {preview && fileInfo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card rounded-xl overflow-hidden"
          >
            <div className="p-3 border-b border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs text-gray-400">
                <span className="text-green-400">✓</span>
                <span className="truncate max-w-[200px]">{fileInfo.name}</span>
                <span className="text-gray-600">({fileInfo.size})</span>
              </div>
              <button
                onClick={e => {
                  e.stopPropagation();
                  setPreview(null);
                  setFileInfo(null);
                  if (inputRef.current) inputRef.current.value = '';
                }}
                className="text-gray-600 hover:text-red-400 transition-colors text-lg leading-none"
                aria-label="Remove image"
              >
                ×
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Source image preview"
              className="w-full max-h-48 object-contain bg-gray-900 ascii-source-img"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
