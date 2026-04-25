'use client';

import { motion } from 'framer-motion';

interface Props {
  onSelectExample: (dataUrl: string) => void;
}

const PREVIEW_ASCII = [
  {
    title: 'Portrait',
    art: `...,;ccllll;
  .cloodddddoc.
 ;dOOOOOkkkOOx:
 lOOOOOkxxxkOOo
 cOOOOOkxxxkOOl
  ;oOOOOkkkOOo.
    .,coddc,.`,
    color: '#00ff41',
  },
  {
    title: 'Landscape',
    art: `  ^   ^   ^  ^
 /|\\ /|\\ /|\\ /|\\
/   X   X   X  \\
_______________
~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~`,
    color: '#00ffff',
  },
  {
    title: 'Cyber',
    art: `01001000 01100101
01101100 01101100
01101111 00100000
01010111 01101111
01110010 01101100
01100100 00100001`,
    color: '#bc00ff',
  },
];

export default function ExamplesGallery({ onSelectExample }: Props) {
  const handleDemoClick = (type: string) => {
    const canvas = document.createElement('canvas');
    const size = 400;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (type === 'gradient') {
      const grd = ctx.createRadialGradient(200, 200, 10, 200, 200, 200);
      grd.addColorStop(0, '#00ff41');
      grd.addColorStop(0.5, '#00ffff');
      grd.addColorStop(1, '#000000');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, size, size);
    } else if (type === 'checkers') {
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#000000';
          ctx.fillRect(x * 50, y * 50, 50, 50);
        }
      }
    } else if (type === 'portrait') {
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#f5c6aa';
      ctx.beginPath();
      ctx.ellipse(200, 180, 100, 120, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2c1810';
      ctx.beginPath();
      ctx.ellipse(200, 100, 110, 80, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a3728';
      ctx.fillRect(100, 280, 200, 120);
    } else if (type === 'space') {
      ctx.fillStyle = '#000011';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 200; i++) {
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.8 + 0.2})`;
        const s = Math.random() * 3;
        ctx.fillRect(Math.random() * size, Math.random() * size, s, s);
      }
      const g = ctx.createRadialGradient(200, 200, 0, 200, 200, 150);
      g.addColorStop(0, 'rgba(255,200,50,0.8)');
      g.addColorStop(0.3, 'rgba(255,100,0,0.3)');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    }

    onSelectExample(canvas.toDataURL('image/png'));
  };

  return (
    <div className="space-y-8">
      {/* Hero text */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center py-8"
      >
        <motion.h2
          className="text-4xl sm:text-5xl font-bold font-mono gradient-text-green mb-4"
          animate={{ opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          ░▒▓ ASCII VISION ▓▒░
        </motion.h2>
        <p className="text-gray-400 text-lg max-w-lg mx-auto">
          Transform any image into stunning ASCII art. Upload a photo, use your webcam, or try a demo below.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3 text-sm font-mono">
          {['10+ char sets', 'Color modes', 'Live webcam', 'PNG export', 'Zero upload'].map(feat => (
            <span key={feat} className="text-green-500/60 before:content-['▸'] before:mr-1">{feat}</span>
          ))}
        </div>
      </motion.div>

      {/* Demo images */}
      <div>
        <h3 className="text-sm font-mono text-gray-600 uppercase tracking-widest mb-4 text-center">
          — Try a demo —
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { type: 'gradient', label: 'Gradient Orb', emoji: '🌈' },
            { type: 'portrait', label: 'Stylized Face', emoji: '👤' },
            { type: 'space', label: 'Deep Space', emoji: '🌌' },
            { type: 'checkers', label: 'Checkerboard', emoji: '♟' },
          ].map(demo => (
            <motion.button
              key={demo.type}
              onClick={() => handleDemoClick(demo.type)}
              className="glass-card rounded-xl p-4 flex flex-col items-center gap-2 hover:border-green-500/30 transition-all group cursor-pointer"
              whileHover={{ scale: 1.04, y: -3 }}
              whileTap={{ scale: 0.96 }}
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">{demo.emoji}</span>
              <span className="text-xs font-mono text-gray-400 group-hover:text-green-400 transition-colors">
                {demo.label}
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* ASCII previews */}
      <div>
        <h3 className="text-sm font-mono text-gray-600 uppercase tracking-widest mb-4 text-center">
          — Example outputs —
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {PREVIEW_ASCII.map((example, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 + 0.3 }}
              className="glass-card rounded-xl overflow-hidden"
            >
              <div className="px-3 py-1.5 border-b border-gray-800 text-xs font-mono text-gray-600">
                {example.title}
              </div>
              <div className="bg-black p-3">
                <pre
                  className="ascii-output text-xs leading-tight"
                  style={{ color: example.color, textShadow: `0 0 8px ${example.color}40` }}
                >
                  {example.art}
                </pre>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
