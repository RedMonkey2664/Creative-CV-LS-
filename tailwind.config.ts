import type { Config } from 'tailwindcss';
import { colors, fontSize, motion } from './lib/tokens';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors,
      fontSize: fontSize as unknown as Config['theme'],
      fontFamily: {
        // Loaded via next/font in app/layout.tsx; these read the CSS variables.
        display: ['var(--font-display)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      transitionDuration: {
        'ping-rise': `${motion.pingRise.duration}ms`,
        'ping-decay': `${motion.pingDecay.duration}ms`,
        'reveal-inview': `${motion.revealInview.duration}ms`,
        'tile-border': `${motion.tileBorder.duration}ms`,
        'micro-hover': `${motion.microHover.duration}ms`,
        'nav-solidify': `${motion.navSolidify.duration}ms`,
      },
      transitionTimingFunction: {
        ping: motion.pingRise.easing,
        reveal: motion.revealInview.easing,
      },
      // 8px rhythm for section-scale spacing; Tailwind's 4px default scale
      // still covers everything below.
      spacing: {
        section: '7.5rem', // 120px — vertical gap between page sections
        'section-sm': '5rem', // 80px — mobile equivalent
        gutter: '1.5rem', // 24px — page edge padding, mobile
        'gutter-lg': '3rem', // 48px — page edge padding, desktop
      },
      aspectRatio: {
        // Regular flat-top hexagon: width / height = 2 / √3.
        hex: '1.1547',
      },
      maxWidth: {
        content: '72rem', // 1152px — page container
        prose: '38rem', // 608px — case-study reading measure
      },
    },
  },
  plugins: [],
};

export default config;
