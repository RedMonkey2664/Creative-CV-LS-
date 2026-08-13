'use client';

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { hero } from '@/lib/content';
import RevealWords from '@/components/ui/RevealWords';

/**
 * Hero copy.
 *
 * Two motion jobs, on separate elements so neither shares a property with the
 * other (ANIMATION.md's no-overlap rule):
 * - The outer wrapper drifts and fades on scroll — the copy layer parts to
 *   reveal the map underneath as you leave, rather than the whole hero
 *   sliding away as one flat plate.
 * - The headline's words stagger in on mount, inside <RevealWords>.
 *
 * Reduced motion disables the parallax entirely; the scroll cue's bob is a CSS
 * animation, which the global reduced-motion rule already flattens.
 */
export default function HeroCopy() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const driftRaw = useTransform(scrollYProgress, [0, 0.18], [0, -90]);
  const fadeRaw = useTransform(scrollYProgress, [0, 0.14], [1, 0]);

  // Both branches are MotionValues holding the same value at scroll 0, so the
  // server and the client render identical inline styles either way. Swapping
  // a MotionValue for a plain number here would change the SSR markup and trip
  // a hydration mismatch.
  const still = useMotionValue(0);
  const opaque = useMotionValue(1);

  const y = reduced ? still : driftRaw;
  const opacity = reduced ? opaque : fadeRaw;

  return (
    <motion.div
      style={{ y, opacity }}
      // pointer-events-none so the fog keeps revealing underneath the copy —
      // the hero should feel like one surface, not a text box sitting on a
      // canvas. Only the scroll cue takes the pointer back.
      className="pointer-events-none relative z-10 mx-auto w-full max-w-content px-gutter sm:px-gutter-lg"
    >
      {/* Deliberately not amber. DESIGN.md allows signal-amber in at most one
          place per viewport, and in this viewport that place is the ping. */}
      <p className="mono-label text-fog-grey-text">{hero.eyebrow}</p>

      <h1 id="hero-heading" className="mt-6 max-w-4xl font-display text-display-xl text-paper">
        <RevealWords text={hero.headline} mode="mount" delay={0.15} />
      </h1>

      <p className="mt-8 max-w-prose text-body-lg text-paper">{hero.subhead}</p>

      <a
        href="#work"
        className="mono-label pointer-events-auto mt-14 inline-flex items-center gap-3 text-fog-grey-text transition-colors duration-micro-hover ease-out hover:text-paper"
      >
        {hero.scrollCue}
        <span aria-hidden="true" className="hero-cue-bob inline-block">
          ↓
        </span>
      </a>
    </motion.div>
  );
}
