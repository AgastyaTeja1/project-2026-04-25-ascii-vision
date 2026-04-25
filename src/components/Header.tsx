'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass-card border-b border-green-500/10 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4 max-w-screen-2xl">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="text-2xl select-none"
              aria-hidden="true"
            >
              ░▒▓
            </motion.div>
            <div>
              <h1 className="font-mono font-bold text-lg leading-none gradient-text-green">
                ASCII Vision
              </h1>
              <p className="text-gray-500 text-xs font-mono">real-time art studio</p>
            </div>
          </div>

          {/* Nav badges */}
          <div className="hidden sm:flex items-center gap-2">
            {[
              { label: '10+ char sets', color: 'green' },
              { label: 'Color modes', color: 'cyan' },
              { label: 'Webcam live', color: 'purple' },
            ].map(badge => (
              <span
                key={badge.label}
                className={`
                  px-2.5 py-1 rounded-full text-xs font-mono border
                  ${badge.color === 'green' ? 'border-green-500/30 text-green-400 bg-green-500/5' : ''}
                  ${badge.color === 'cyan' ? 'border-cyan-500/30 text-cyan-400 bg-cyan-500/5' : ''}
                  ${badge.color === 'purple' ? 'border-purple-500/30 text-purple-400 bg-purple-500/5' : ''}
                `}
              >
                {badge.label}
              </span>
            ))}
          </div>

          {/* GitHub link */}
          <a
            href="https://github.com/AgastyaTeja1"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-500 hover:text-green-400 transition-colors duration-200"
            aria-label="View source on GitHub"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          </a>
        </div>
      </div>

      {/* Animated tagline strip */}
      <div className="border-t border-green-500/10 py-1.5 overflow-hidden">
        <motion.div
          animate={{ x: [0, -50 + '%'] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="flex gap-8 text-xs font-mono text-green-500/30 whitespace-nowrap"
          aria-hidden="true"
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i}>
              ░ UPLOAD IMAGE ░ DRAG & DROP ░ WEBCAM LIVE ░ 10+ CHARACTER SETS ░ COLOR MODES ░ DOWNLOAD PNG ░ EXPORT TEXT ░ OPEN SOURCE ░
            </span>
          ))}
        </motion.div>
      </div>
    </motion.header>
  );
}
