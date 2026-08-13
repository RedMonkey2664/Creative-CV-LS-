/**
 * Design tokens — mirrors DESIGN.md and ANIMATION.md.
 *
 * This is the single source of truth. `tailwind.config.ts` imports from here,
 * so a token changes in one place. Components must never hard-code a hex value
 * or a duration; use the Tailwind class or import from here.
 */

/** Void-and-signal palette (DESIGN.md § Color). */
export const colors = {
  /** Base background — the unexplored map. */
  'void-900': '#0B0E1A',
  /** Raised surfaces, cards, panel backgrounds. */
  'void-800': '#12172A',
  /** The ping/reveal accent. At most one use per viewport. */
  'signal-amber': '#F2A65A',
  /** Revealed-territory state (Territory Wars), secondary accent. */
  'hex-cyan': '#4FD1C5',
  /** Sound-wave accent — Echo Maze case study only. */
  'echo-violet': '#7C6FE0',
  /**
   * Unrevealed state, disabled states, hex strokes, dividers.
   *
   * Measured 3.07:1 against `void-900` — clears the 3:1 threshold for
   * non-text/UI elements, but *not* AA's 4.5:1 for text. So this token is
   * scoped to non-text use only. See `fog-grey-text`.
   */
  'fog-grey': '#5A6072',
  /**
   * Muted *text*. Same hue as `fog-grey`, lifted well clear of WCAG AA on both
   * backgrounds (7.37:1 on `void-900`, 6.89:1 on `void-800`) — comfortably
   * into AAA for body sizes.
   *
   * A derived accessibility tint, not a new palette colour: CLAUDE.md lists AA
   * as non-negotiable and DESIGN.md's own floor only certifies `paper`. Set
   * bright deliberately — dim secondary text was the main thing making the
   * page feel low-contrast. It still reads clearly below `paper` (16:1).
   */
  'fog-grey-text': '#9AA0B2',
  /** Primary text — warm off-white, not pure white. */
  paper: '#EDEAE3',
} as const;

/**
 * Type scale (DESIGN.md § Type). Tuple of
 * [size, { lineHeight, fontWeight, letterSpacing? }].
 *
 * DESIGN.md specifies the desktop size; display sizes are wrapped in `clamp()`
 * with that value as the hard maximum so one token stays correct from 375px up
 * — 4.5rem headlines do not fit a phone. Line-height and weight are exactly as
 * specified. Body and mono sizes are fixed: they are already reading sizes.
 */
export const fontSize = {
  'display-xl': [
    'clamp(2.75rem, 7vw, 5.25rem)',
    { lineHeight: '1.02', fontWeight: '700', letterSpacing: '-0.03em' },
  ],
  'display-lg': [
    'clamp(2rem, 4.4vw, 3.25rem)',
    { lineHeight: '1.08', fontWeight: '600', letterSpacing: '-0.022em' },
  ],
  'display-md': [
    'clamp(1.5rem, 2.4vw, 2rem)',
    { lineHeight: '1.18', fontWeight: '600', letterSpacing: '-0.015em' },
  ],
  'body-lg': ['1.25rem', { lineHeight: '1.6', fontWeight: '400', letterSpacing: '-0.005em' }],
  body: ['1.0625rem', { lineHeight: '1.65', fontWeight: '400' }],
  'mono-label': [
    '0.875rem',
    { lineHeight: '1.4', fontWeight: '500', letterSpacing: '0.14em' },
  ],
  /**
   * Narrow-viewport mono label. The full name plus three nav items at
   * `mono-label`'s size and tracking overruns 375px; this keeps the nav on one
   * line without dropping to a hamburger for three links.
   */
  'mono-label-sm': [
    '0.75rem',
    { lineHeight: '1.4', fontWeight: '500', letterSpacing: '0.1em' },
  ],
} as const;

/** Motion timings (ANIMATION.md § Timing tokens). */
export const motion = {
  pingRise: { duration: 120, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  pingDecay: { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  revealInview: { duration: 400, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  tileBorder: { duration: 500, easing: 'linear' },
  microHover: { duration: 150, easing: 'ease-out' },
  navSolidify: { duration: 200, easing: 'ease-out' },
} as const;

/** Framer Motion accepts easing as a bezier tuple, not a CSS string. */
export const ease = {
  /** Fast rise, slow settle — the "sound fading out" curve. */
  ping: [0.22, 1, 0.36, 1] as const,
  /** Scroll-reveal curve. */
  reveal: [0.16, 1, 0.3, 1] as const,
};

/** Seconds, for Framer Motion (which is unitless-seconds, unlike CSS). */
export const duration = {
  pingRise: motion.pingRise.duration / 1000,
  pingDecay: motion.pingDecay.duration / 1000,
  revealInview: motion.revealInview.duration / 1000,
  tileBorder: motion.tileBorder.duration / 1000,
  microHover: motion.microHover.duration / 1000,
  navSolidify: motion.navSolidify.duration / 1000,
} as const;
