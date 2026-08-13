'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

/**
 * Counts up to `value` when scrolled into view.
 *
 * Writes through React state rather than a motion value because the number is
 * text content, not a style — but the counts here are single digits, so this
 * is a handful of renders over ~900ms, not a per-frame storm.
 *
 * Reduced motion renders the final number immediately.
 */
export default function CountUp({ value, className }: { value: number; className?: string }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  // Always starts at 0, including under reduced motion. Seeding this with
  // `value` when reduced would make the server render "0" and the client
  // render "3" on first paint — a hydration *text* mismatch. The effect below
  // jumps straight to the final number instead.
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setShown(value);
      return;
    }

    const durationMs = 900;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / durationMs, 1);
      // Ease-out quint — matches the visual feel of cubic-bezier(0.16,1,0.3,1).
      const eased = 1 - Math.pow(1 - t, 5);
      setShown(Math.round(eased * value));
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, value]);

  return (
    <span ref={ref} className={className}>
      {shown}
    </span>
  );
}
