'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { buildAsciiResult } from '@/lib/asciiConverter';
import type { ConversionOptions, AsciiResult } from '@/types';

interface Props {
  onCapture: (dataUrl: string) => void;
  options: ConversionOptions;
}

export default function WebcamCapture({ onCapture, options }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  const [isActive, setIsActive] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [liveResult, setLiveResult] = useState<AsciiResult | null>(null);
  const [fps, setFps] = useState(0);
  const lastFrameTime = useRef(Date.now());
  const fpsAccum = useRef<number[]>([]);

  const stopStream = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = 0;
    }
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setIsActive(false);
    setIsLive(false);
    setLiveResult(null);
  }, []);

  const startStream = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsActive(true);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Camera access denied';
      setError(`Camera error: ${msg}. Make sure to allow camera access.`);
    }
  }, []);

  const processFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) {
      animFrameRef.current = requestAnimationFrame(processFrame);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    try {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const result = buildAsciiResult(imageData, options);
      setLiveResult(result);

      const now = Date.now();
      const delta = now - lastFrameTime.current;
      lastFrameTime.current = now;
      fpsAccum.current.push(1000 / delta);
      if (fpsAccum.current.length > 10) fpsAccum.current.shift();
      setFps(Math.round(fpsAccum.current.reduce((a, b) => a + b, 0) / fpsAccum.current.length));
    } catch {
      // skip frame on error
    }

    animFrameRef.current = requestAnimationFrame(processFrame);
  }, [options]);

  const toggleLive = useCallback(() => {
    if (isLive) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = 0;
      setIsLive(false);
    } else {
      setIsLive(true);
      animFrameRef.current = requestAnimationFrame(processFrame);
    }
  }, [isLive, processFrame]);

  const captureStill = useCallback(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    onCapture(dataUrl);
  }, [onCapture]);

  useEffect(() => {
    return () => stopStream();
  }, [stopStream]);

  return (
    <div className="space-y-4">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      <video ref={videoRef} className="hidden" playsInline muted aria-hidden="true" />

      <div className="glass-card rounded-xl overflow-hidden">
        {/* Controls bar */}
        <div className="p-3 border-b border-gray-800 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-400 animate-pulse' : 'bg-gray-600'}`} />
            <span className="text-xs font-mono text-gray-400">
              {isActive ? (isLive ? `LIVE @ ${fps}fps` : 'READY') : 'OFFLINE'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!isActive ? (
              <motion.button
                onClick={startStream}
                className="px-4 py-1.5 bg-green-500/10 border border-green-500/30 text-green-400 rounded text-xs font-mono hover:bg-green-500/20 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Start Camera
              </motion.button>
            ) : (
              <>
                <motion.button
                  onClick={toggleLive}
                  className={`px-4 py-1.5 border rounded text-xs font-mono transition-colors ${
                    isLive
                      ? 'border-red-500/30 text-red-400 bg-red-500/10 hover:bg-red-500/20'
                      : 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/20'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isLive ? '⏹ Stop Live' : '▶ Live ASCII'}
                </motion.button>
                <motion.button
                  onClick={captureStill}
                  className="px-4 py-1.5 bg-purple-500/10 border border-purple-500/30 text-purple-400 rounded text-xs font-mono hover:bg-purple-500/20 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  📷 Capture
                </motion.button>
                <motion.button
                  onClick={stopStream}
                  className="px-3 py-1.5 text-gray-600 hover:text-red-400 rounded text-xs font-mono transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label="Stop camera"
                >
                  ✕
                </motion.button>
              </>
            )}
          </div>
        </div>

        {/* Live ASCII preview */}
        {isLive && liveResult ? (
          <div className="bg-black p-2 overflow-auto max-h-[400px]">
            <pre
              className="ascii-output text-[8px] leading-[1.1]"
              style={{ color: '#00ff41' }}
              aria-label="Live ASCII art from webcam"
            >
              {liveResult.lines.map((line, li) => (
                <div key={li}>
                  {line.cells.map((cell, ci) => (
                    <span key={ci} style={cell.color ? { color: cell.color } : undefined}>
                      {cell.char}
                    </span>
                  ))}
                </div>
              ))}
            </pre>
          </div>
        ) : (
          <div className="bg-gray-900 min-h-[200px] flex items-center justify-center">
            {error ? (
              <div className="text-center p-6">
                <p className="text-red-400 font-mono text-sm mb-3" role="alert">{error}</p>
                <motion.button
                  onClick={startStream}
                  className="px-4 py-2 border border-red-500/30 text-red-400 rounded text-xs font-mono hover:bg-red-500/10"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Retry
                </motion.button>
              </div>
            ) : !isActive ? (
              <div className="text-center text-gray-600 font-mono text-sm">
                <div className="text-4xl mb-3">📷</div>
                <p>Click &quot;Start Camera&quot; to begin</p>
                <p className="text-xs mt-1 text-gray-700">Camera access required</p>
              </div>
            ) : (
              <div className="text-center text-gray-500 font-mono text-sm">
                <div className="text-3xl mb-2 animate-pulse">░▒▓</div>
                <p>Camera ready — click &quot;Live ASCII&quot; or &quot;Capture&quot;</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
