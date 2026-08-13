'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ease } from '@/lib/tokens';

/**
 * Game-UI frame over the hero: four corner brackets that draw themselves in on
 * load, plus a single scanline that sweeps down once and never returns.
 *
 * The brackets are what makes the hero read as a viewport into a world rather
 * than a web page with a background — it's the HUD chrome every strategy game
 * puts around its map. They draw with stroke-dashoffset rather than fading,
 * because a line that draws implies an instrument powering up.
 *
 * The sweep fires once on mount only. A looping scanline is a screensaver; a
 * single pass is a boot sequence.
 *
 * Reduced motion: brackets appear drawn, no sweep at all.
 */
const BRACKET = 46;
const LEG = 200;

function Bracket({
  className,
  d,
  delay,
  reduced,
}: {
  className: string;
  d: string;
  delay: number;
  reduced: boolean;
}) {
  return (
    <svg
      className={`absolute h-[46px] w-[46px] text-fog-grey ${className}`}
      viewBox={`0 0 ${BRACKET} ${BRACKET}`}
      fill="none"
      aria-hidden="true"
    >
      {/* `initial` is serialised into the SSR markup, so it must never branch
          on reduced motion — the server can't know the preference and React
          reports a hydration mismatch. Only `transition` branches. */}
      <motion.path
        d={d}
        stroke="currentColor"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
        strokeDasharray={LEG}
        initial={{ strokeDashoffset: LEG, opacity: 0 }}
        animate={{ strokeDashoffset: 0, opacity: 1 }}
        transition={reduced ? { duration: 0 } : { duration: 0.75, ease: ease.reveal, delay }}
      />
    </svg>
  );
}

export default function HeroFrame() {
  const reduced = useReducedMotion() ?? false;

  return (
    <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
      {/* Corner brackets, insetting the hero like a targeting viewport. */}
      <Bracket
        className="left-6 top-24 sm:left-10"
        d={`M1,${BRACKET} L1,1 L${BRACKET},1`}
        delay={0.5}
        reduced={reduced}
      />
      <Bracket
        className="right-6 top-24 sm:right-10"
        d={`M0,1 L${BRACKET - 1},1 L${BRACKET - 1},${BRACKET}`}
        delay={0.6}
        reduced={reduced}
      />
      <Bracket
        className="bottom-10 left-6 sm:left-10"
        d={`M1,0 L1,${BRACKET - 1} L${BRACKET},${BRACKET - 1}`}
        delay={0.7}
        reduced={reduced}
      />
      <Bracket
        className="bottom-10 right-6 sm:right-10"
        d={`M${BRACKET - 1},0 L${BRACKET - 1},${BRACKET - 1} L0,${BRACKET - 1}`}
        delay={0.8}
        reduced={reduced}
      />

      {/* Single boot sweep. Always rendered — conditionally *omitting* it under
          reduced motion would change the DOM shape between server and client.
          A zero-duration transition jumps it straight to its end keyframe,
          where opacity is 0, so it is simply never seen. */}
      <motion.div
        className="absolute inset-x-0 h-px"
        style={{
          background:
            'linear-gradient(to right, transparent, rgba(242,166,90,0.55), transparent)',
        }}
        initial={{ top: '12%', opacity: 0 }}
        animate={{ top: ['12%', '92%'], opacity: [0, 1, 1, 0] }}
        transition={
          reduced
            ? { duration: 0 }
            : { duration: 1.5, ease: ease.reveal, delay: 0.35, times: [0, 0.15, 0.8, 1] }
        }
      />
    </div>
  );
}
