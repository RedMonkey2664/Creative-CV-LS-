'use client';

import { MotionConfig } from 'framer-motion';
import type { ReactNode } from 'react';

/**
 * Takes reduced-motion handling away from Framer and keeps it in our own code.
 *
 * Framer's default behaviour silently drops transform animations when the user
 * prefers reduced motion. That sounds helpful, but the server has no media
 * query: it renders the `y` offset, the client then omits it, and React reports
 * a hydration mismatch on every reveal on the page.
 *
 * `reducedMotion="never"` makes Framer render the same thing in both places.
 * The accessibility behaviour is not lost — every motion component here reads
 * `useReducedMotion()` itself and collapses its transition to zero duration,
 * which is the instant state change ANIMATION.md asks for.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="never">{children}</MotionConfig>;
}
