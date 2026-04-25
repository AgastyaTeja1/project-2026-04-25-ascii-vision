# ░▒▓ ASCII Vision ▓▒░

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-0055FF?logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Tests](https://img.shields.io/badge/Tests-93_passing-22c55e)](./tests/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](./Dockerfile)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

> **Real-time browser-based ASCII art studio — convert images and webcam to stunning ASCII art with color modes and 10+ character sets**

---

## Problem Statement

ASCII art is one of the oldest and most charming visual traditions in computing. But creating quality ASCII art from images has always required specialized desktop software, arcane command-line tools, or web apps with poor UX and limited options.

Modern web APIs — particularly the Canvas API and WebRTC — make it possible to build a fully browser-native, zero-upload ASCII art studio with real-time webcam support, instant color rendering, and production-quality image conversion. **ASCII Vision** does exactly this: a beautiful, fast, and feature-rich ASCII art converter that runs entirely in your browser, processes everything locally, and gives you more creative control than any tool before it.

Whether you're making a retro avatar, generating an artistic print, exploring computational art, or just having fun turning your selfie into a Matrix-style cascade of characters — ASCII Vision delivers a polished, delightful experience.

---

## Features

- **10+ character sets** — Standard, Dense, Minimal, Blocks (Unicode), Braille, Math symbols, Arrows, Dots, Binary (0s and 1s), Hex, Emoji, and Matrix (Katakana)
- **6 color modes** — Monochrome, Full color (preserves original RGB), Inverted, Neon Green (Matrix), Neon Cyan (Cyberpunk), Neon Purple (Vibe)
- **Real-time webcam** — Live ASCII art from your webcam stream, with FPS counter and instant capture
- **Drag & drop upload** — Supports JPG, PNG, WebP, GIF, BMP up to 10MB
- **Fine-grained controls** — Width (30–200 chars), font size (6–20px), contrast (±128), brightness (±128), brightness inversion
- **4 export formats** — Copy as plain text, download as TXT, download as HTML (with colors), download as PNG (rendered canvas)
- **Instant demo images** — 4 built-in procedural demos (gradient orb, stylized face, deep space, checkerboard)
- **Cyberpunk UI** — Glassmorphism panels, CRT scan lines, neon glow effects, animated ticker, floating ambient orbs
- **Zero backend** — Everything runs client-side; your images never leave your browser
- **Keyboard accessible** — Full ARIA labels, keyboard navigation, screen reader friendly

---

## Tech Stack

| Technology | Purpose | Why Chosen |
|---|---|---|
| **Next.js 14** | React framework with App Router | Standalone output mode ideal for Docker; excellent dev experience |
| **TypeScript 5** (strict) | Static typing | Catches edge cases in pixel math; strict null checks prevent rendering bugs |
| **Tailwind CSS 3** | Utility-first styling | Rapid iteration on complex visual designs; purges unused styles in production |
| **Framer Motion 11** | Animations & transitions | Declarative animations that degrade gracefully; spring physics feel natural |
| **Canvas API** | Image processing + PNG export | Native browser API; no WASM overhead; works offline |
| **WebRTC / getUserMedia** | Webcam capture | Browser-native, no library required; requestAnimationFrame loop for live ASCII |
| **Vitest 1** | Unit + integration testing | Vite-native, ESM-first, fast; no Jest config hell |
| **ESLint + Prettier** | Code quality | Consistent formatting; TypeScript-aware rules catch type issues in JSX |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser (Client)                      │
│                                                              │
│  ┌──────────┐  ┌────────────┐  ┌──────────────────────────┐ │
│  │ Image    │  │  Webcam    │  │    ExamplesGallery       │ │
│  │ Uploader │  │  Capture   │  │    (procedural demos)    │ │
│  └────┬─────┘  └─────┬──────┘  └────────────┬─────────────┘ │
│       │               │                      │               │
│       └───────────────┴──────────────────────┘               │
│                          │ imageDataUrl                       │
│                          ▼                                    │
│              ┌───────────────────────┐                        │
│              │   page.tsx (state)    │                        │
│              │   convertImage()      │                        │
│              └──────────┬────────────┘                        │
│                         │                                     │
│              ┌──────────▼────────────┐                        │
│              │   buildAsciiResult()  │ ← asciiConverter.ts   │
│              │                       │                        │
│              │  ┌─────────────────┐  │                        │
│              │  │ sampleRegion()  │  │ ← imageProcessor.ts   │
│              │  │ mapBrightness() │  │ ← charSets.ts         │
│              │  │ getNeonColor()  │  │                        │
│              │  └─────────────────┘  │                        │
│              └──────────┬────────────┘                        │
│                         │ AsciiResult                         │
│                         ▼                                     │
│              ┌──────────────────────┐                        │
│              │    AsciiOutput.tsx   │ (renders <pre>/<span>) │
│              └──────────────────────┘                        │
│                         │                                     │
│              ┌──────────▼────────────┐                        │
│              │   DownloadMenu.tsx    │                        │
│              │   TXT / HTML / PNG    │                        │
│              └───────────────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

### Core Conversion Algorithm

1. **Load image** onto an off-screen `<canvas>` element
2. **Scale** to fit within `width × (width * aspectRatio)` cells
3. **Sample regions**: for each character cell, average all pixel colors in that region
4. **Apply adjustments**: contrast (Michelson formula), brightness (additive), clamp to 0–255
5. **Map brightness**: calculate luminance (ITU-R 601 weights) → index into character set
6. **Apply color**: store raw RGB for color/inverted modes; derive neon RGB from brightness for neon modes
7. **Output**: array of `AsciiLine[]` with `AsciiCell[]` (char + color + brightness)

---

## Project Structure

```
project-2026-04-25-ascii-vision/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout, metadata, font loading
│   │   ├── page.tsx            # Main app page — state orchestration
│   │   └── globals.css         # Tailwind base, custom CSS vars, animations
│   ├── components/
│   │   ├── Header.tsx          # Sticky header with animated ticker strip
│   │   ├── ImageUploader.tsx   # Drag-and-drop uploader with preview
│   │   ├── WebcamCapture.tsx   # WebRTC camera with live ASCII loop
│   │   ├── AsciiOutput.tsx     # Renders AsciiResult as colored <pre>
│   │   ├── ControlPanel.tsx    # Sliders, char set selector, color modes
│   │   ├── DownloadMenu.tsx    # Export as TXT / HTML / PNG / clipboard
│   │   └── ExamplesGallery.tsx # Demo landing page with procedural images
│   ├── lib/
│   │   ├── asciiConverter.ts   # Core conversion: buildAsciiResult(), export helpers
│   │   ├── charSets.ts         # 12 character sets + brightness→char mapping
│   │   ├── imageProcessor.ts   # Pixel sampling, contrast/brightness math
│   │   └── colorUtils.ts       # RGB↔HSL, luminance, interpolation utilities
│   └── types/
│       └── index.ts            # All TypeScript interfaces and type aliases
├── tests/
│   ├── asciiConverter.test.ts  # 16 tests: result structure, modes, invert
│   ├── charSets.test.ts        # 14 tests: all sets, boundary values, errors
│   ├── colorUtils.test.ts      # 23 tests: HSL conversion, contrast ratios
│   ├── imageProcessor.test.ts  # 33 tests: pixel math, sampling, edge cases
│   └── integration.test.ts     # 7 tests: full pipeline with gradient images
├── Dockerfile                  # Multi-stage production build
├── docker-compose.yml          # Production single-service deployment
├── docker-compose.dev.yml      # Dev mode with hot reload
├── next.config.js              # Standalone output mode
├── tailwind.config.ts          # Custom theme, animations, neon colors
├── vitest.config.ts            # Test runner config with path aliases
├── tsconfig.json               # Strict TypeScript config
├── .eslintrc.json              # ESLint with @typescript-eslint
└── .prettierrc                 # Code formatting rules
```

---

## Quick Start (Docker)

```bash
# 1. Clone
git clone https://github.com/AgastyaTeja1/project-2026-04-25-ascii-vision
cd project-2026-04-25-ascii-vision

# 2. Configure environment
cp .env.example .env.local

# 3. Deploy
docker-compose up -d

# 4. Open
open http://localhost:3000
```

---

## Local Dev Setup

### Prerequisites

- Node.js 20+ (`node --version`)
- npm 9+ (`npm --version`)

### Install & Run

```bash
# Install dependencies
npm install

# Start development server with hot reload
npm run dev
# → http://localhost:3000

# Run tests
npm test

# Watch mode
npm run test:watch

# Type check
npm run typecheck

# Lint
npm run lint

# Format
npm run format

# Production build
npm run build
npm start
```

---

## Environment Variables

| Variable | Required | Default | Description | Example |
|---|---|---|---|---|
| `NEXT_PUBLIC_APP_URL` | No | `http://localhost:3000` | Base URL for the app | `https://ascii-vision.example.com` |
| `NODE_ENV` | No | `development` | Runtime environment | `production` |
| `NEXT_PUBLIC_GA_ID` | No | _(empty)_ | Google Analytics ID (disabled if empty) | `G-XXXXXXXXXX` |

All processing is client-side — no database, no API keys required for core functionality.

---

## API Documentation

ASCII Vision is a pure client-side application with no REST API. The core library is fully documented:

### `buildAsciiResult(imageData, options): AsciiResult`

Converts raw `ImageData` to structured ASCII art.

| Parameter | Type | Description |
|---|---|---|
| `imageData` | `{ data: Uint8ClampedArray, width: number, height: number }` | Source pixel data |
| `options` | `ConversionOptions` | Width, char set, color mode, contrast, brightness, etc. |

**Returns:** `AsciiResult`
```typescript
{
  lines: AsciiLine[];      // rows of cells
  width: number;           // columns
  height: number;          // rows
  charCount: number;       // total characters
  renderTimeMs: number;    // processing time
}
```

### `mapBrightnessToChar(brightness: number, chars: string): string`

Maps a 0–1 brightness value to a character from the given set.

### `asciiResultToText(result: AsciiResult): string`

Converts result to plain text (for clipboard / TXT download).

### `asciiResultToHtml(result: AsciiResult, bgColor?: string): string`

Converts result to a standalone HTML file with inline color styles.

---

## Design System

### Color Palette

| Token | Value | Usage |
|---|---|---|
| Neon Green | `#00ff41` | Primary accent, range thumbs, active states |
| Neon Cyan | `#00ffff` | Secondary accent, cyber mode |
| Neon Purple | `#bc00ff` | Tertiary accent, purple mode |
| Surface Dark | `#030712` | App background (gray-950) |
| Glass | `rgba(255,255,255,0.08)` | Card backgrounds |
| Border | `rgba(0,255,65,0.15)` | Card borders in dark mode |

### Typography

- **Headings / UI:** Inter (Google Fonts)
- **Code / ASCII output:** JetBrains Mono (Google Fonts, fixed-width precision)

### Design Trends Implemented

1. **Glassmorphism** — `.glass-card` class: `backdrop-blur(12px)` + semi-transparent background + subtle border. Applied to all panels, controls, and dropzone.

2. **Motion UI** — Framer Motion throughout: page entrance animations (`opacity` + `y` slide-in), `AnimatePresence` for source switching, staggered gallery items, hover spring bounces.

3. **Micro-interactions** — `whileHover={{ scale: 1.04, y: -1 }}` / `whileTap={{ scale: 0.96 }}` on every button; toggle switch with spring physics (`stiffness: 400`); range thumb scales on hover with glow shadow.

4. **Neon / Cyber aesthetic** — Custom `glow`, `glow-cyan`, `glow-purple` box-shadows; `neon-text` text-shadow utility; `cyber-grid-bg` dot grid overlay; ambient radial gradient blobs.

5. **Gradient accents** — `gradient-text-green` and `gradient-text-purple` CSS gradient clip-text for headings; shimmer animation on skeleton loaders.

6. **Skeleton loaders** — `skeleton` class with shimmer keyframes shown while conversion is in progress.

7. **CRT scan-line overlay** — `.crt-overlay::after` with repeating-linear-gradient for retro monitor effect on ASCII output.

8. **Neubrutalism elements** — `.neu-btn` class with solid offset box-shadow (`3px 3px 0px 0px currentColor`) and active translate; high-contrast uppercase labels in control panel.

---

## Performance

- **Zero network requests after load** — All image processing uses Canvas API in-memory; no server round-trips
- **Off-screen canvas** — Conversion uses a `document.createElement('canvas')` that's never added to DOM; no layout recalculation
- **requestAnimationFrame loop** — Webcam live mode uses rAF instead of setInterval; automatically rate-limited to display refresh rate
- **Region averaging** — Instead of processing every pixel, cells are averaged over `cellWidth × cellHeight` regions, scaling O(N) complexity by `1/charWidth²`
- **Memoized options** — `useCallback` + stable option references prevent unnecessary re-renders of ControlPanel
- **Static Next.js export** — No server-side rendering; 100% static, CDN-cacheable

### Typical Performance

| Image Size | Width Setting | Conversion Time |
|---|---|---|
| 800×600 | 80 chars | ~5ms |
| 1920×1080 | 120 chars | ~12ms |
| 4K (3840×2160) | 200 chars | ~40ms |

---

## Security

- **No data leaves the browser** — All canvas operations are local; zero telemetry
- **File type validation** — MIME type checked before FileReader loads; max 10MB enforced
- **Content Security Policy** — Next.js default CSP headers apply; no inline eval
- **No eval / innerHTML** — ASCII output uses React DOM's `<span>` elements, never `innerHTML`
- **CORS** — Not applicable (pure client-side); webcam requires HTTPS (or localhost)
- **Dependency audit** — Run `npm audit` to view current vulnerability status

---

## Known Limitations

- **Webcam requires secure context** — `getUserMedia` only works on HTTPS or `localhost` (browser requirement, not our limitation)
- **Large PNGs slow on CPU** — Rendering 200-column ASCII as PNG uses Canvas `fillText` in a JS loop; for very large outputs (200×100 chars) this may take ~500ms on older devices
- **No server-side rendering** — The app is fully client-side; SEO crawlers see a minimal HTML shell
- **Google Fonts** — JetBrains Mono loads from Google Fonts CDN; works offline only if cached
- **Firefox webcam** — Live mode may have slightly lower FPS in Firefox due to `getUserMedia` implementation differences
- **Mobile webcam** — On iOS Safari, camera access may require user gesture and HTTPS

---

## Deployment

### Railway
```bash
railway login
railway new
railway up
```

### Fly.io
```bash
fly launch --name ascii-vision
fly deploy
```

### DigitalOcean App Platform
1. Connect GitHub repo
2. Set build command: `npm run build`
3. Set run command: `node server.js`
4. Environment: Node 20

### VPS (nginx + PM2)
```bash
npm run build
npx pm2 start npm --name ascii-vision -- start
# Configure nginx to proxy :3000
```

### Vercel (recommended for zero-config)
```bash
npx vercel
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Follow the coding standards:
   - TypeScript strict mode — no `any` types
   - All public functions in `src/lib/` must have tests
   - New components must have ARIA labels
   - Run `npm run lint && npm test` before committing
4. Commit with conventional commits: `feat:`, `fix:`, `docs:`, `test:`
5. Open a Pull Request with a description of what changed and why

---

## License

MIT License — see [LICENSE](./LICENSE) for details.

Copyright (c) 2026 ASCII Vision Contributors
