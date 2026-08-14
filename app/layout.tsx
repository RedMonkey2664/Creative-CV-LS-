import type { Metadata } from 'next';
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { site } from '@/lib/content';
import MotionProvider from '@/components/ui/MotionProvider';
import HexCursor from '@/components/ui/HexCursor';
import BootScreen from '@/components/ui/BootScreen';

// Variable axes rather than pinned static weights: the display face gets true
// 600/700 cuts instead of browser-synthesised ones, which is most of what makes
// large headline type look crisp rather than smeared.
const display = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
  openGraph: {
    title: site.title,
    description: site.description,
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <head>
        {/* Scroll reveals are server-rendered in their `initial` state, so the
            HTML ships with opacity:0 on everything below the hero. Without JS
            those elements would never animate in and the page would look
            empty. This restores the finished state for that case. */}
        <noscript>
          <style>{`
            [data-reveal] { opacity: 1 !important; transform: none !important; }
            [data-reveal-stroke] { stroke-dashoffset: 0 !important; }
          `}</style>
        </noscript>
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-void-800 focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <MotionProvider>
          <BootScreen />
          <HexCursor />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
