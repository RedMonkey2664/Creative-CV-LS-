'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { duration, ease } from '@/lib/tokens';

/** Fixed map, not `motion(tag)` at render time — that would remount on every render. */
const MOTION_TAGS = {
  div: motion.div,
  li: motion.li,
  p: motion.p,
  section: motion.section,
  article: motion.article,
} as const;

type Tag = keyof typeof MOTION_TAGS;

/**
 * The one shared scroll-reveal variant (ANIMATION.md § Scroll-triggered
 * reveals): opacity 0 / y 16 → opacity 1 / y 0, 400ms, cubic-bezier(0.16, 1, 0.3, 1).
 *
 * Everything below the hero uses this and nothing else. Project tiles add
 * their border-draw on top, and that is the only exception.
 *
 * Reduced motion collapses the transition to zero duration rather than
 * swapping in different markup. That distinction matters: the server cannot
 * know the user's motion preference, so branching the DOM on it renders one
 * tree on the server and another on the client and React reports a hydration
 * mismatch. Duration is a runtime-only prop, never serialised into the HTML,
 * so both trees stay identical and the reduced-motion user gets the instant
 * state change the spec asks for — no fade, no y-offset, no movement.
 */
export default function Reveal({
  children,
  as = 'div',
  className,
  delay = 0,
}: {
  children: ReactNode;
  as?: Tag;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const MotionTag = MOTION_TAGS[as];

  return (
    <MotionTag
      className={className}
      data-reveal=""
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px -10% 0px' }}
      transition={
        reduced
          ? { duration: 0, delay: 0 }
          : { duration: duration.revealInview, ease: ease.reveal, delay }
      }
    >
      {children}
    </MotionTag>
  );
}
