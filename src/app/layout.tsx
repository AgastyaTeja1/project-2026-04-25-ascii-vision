import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ASCII Vision — Real-time ASCII Art Studio',
  description:
    'Convert images and webcam to stunning ASCII art with color modes, 10+ character sets, and instant download. Browser-based, no upload needed.',
  keywords: ['ASCII art', 'image converter', 'webcam', 'ASCII generator', 'text art', 'creative tools'],
  authors: [{ name: 'ASCII Vision' }],
  openGraph: {
    title: 'ASCII Vision — Real-time ASCII Art Studio',
    description: 'Convert images and webcam to stunning ASCII art',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#00ff41',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-950 text-gray-100 antialiased">{children}</body>
    </html>
  );
}
