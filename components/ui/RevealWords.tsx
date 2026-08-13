'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ease } from '@/lib/tokens';

/**
 * Word-by-word heading reveal.
 *
 * Words rise and fade in sequence rather than the whole block moving at once,
 * which reads as typeset rather than as a div sliding. Splitting on words (not
 * characters) keeps the text selectable and intact for screen readers — the
 * full string stays in the accessible name via the wrapper, and each visual
 * word is `aria-hidden`.
 *
 * `mode="mount"` fires immediately (hero, above the fold); `mode="inview"`
 * waits for scroll.
 *
 * Reduced motion collapses the stagger and duration to zero rather than
 * swapping markup — same reason as Reveal.tsx: the server can't know the
 * user's preference, so branching the DOM on it causes a hydration mismatch.
 */
export default function RevealWords({
  text,
  className,
  mode = 'inview',
  delay = 0,
}: {
  text: string;
  className?: string;
  mode?: 'mount' | 'inview';
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const words = text.split(' ');

  const container = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduced ? 0 : 0.055,
        delayChildren: reduced ? 0 : delay,
      },
    },
  };

  const word = {
    hidden: { opacity: 0, y: '0.35em' },
    visible: {
      opacity: 1,
      y: '0em',
      transition: reduced ? { duration: 0 } : { duration: 0.62, ease: ease.reveal },
    },
  };

  const activation =
    mode === 'mount'
      ? { animate: 'visible' as const }
      : {
          whileInView: 'visible' as const,
          viewport: { once: true, margin: '-12% 0px' },
        };

  return (
    <span className={className}>
      {/* The intact string for assistive tech. `aria-label` on a generic span
          is not reliably exposed, so the real text is present and hidden
          visually while the split copy is hidden from the a11y tree. */}
      <span className="sr-only">{text}</span>

      <motion.span
        aria-hidden="true"
        variants={container}
        initial="hidden"
        {...activation}
      >
        {words.map((w, i) => (
          <motion.span
            key={`${w}-${i}`}
            variants={word}
            // inline-block so the y transform applies; the trailing space keeps
            // natural word spacing without a flex gap hack.
            className="inline-block whitespace-pre"
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        ))}
      </motion.span>
    </span>
  );
}
