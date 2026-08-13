'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import type { Project } from '@/lib/content';
import KeyVisual from './KeyVisual';
import { duration, ease } from '@/lib/tokens';

/** Flat-top hexagon, as SVG points and as a CSS clip-path. */
const HEX_POINTS = '25,0 75,0 100,43.3 75,86.6 25,86.6 0,43.3';
const HEX_CLIP = 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)';

/**
 * Perimeter in viewBox units: two 50-unit horizontal edges plus four 50-unit
 * diagonals (25² + 43.3² = 50²). Hard-coded so the border draw can animate
 * stroke-dashoffset directly, as ANIMATION.md specifies, instead of going
 * through Framer's normalised `pathLength` — that normalisation and
 * `vector-effect: non-scaling-stroke` disagree about which coordinate space
 * the dashes live in, and the stroke renders with gaps.
 */
const HEX_PERIMETER = 300;

/**
 * Hex-shaped project tile.
 *
 * Motion (ANIMATION.md): the hex border draws itself via stroke-dashoffset
 * (500ms linear) as the tile enters view, then the content fades in behind it
 * — "resolving out of the fog." This is the only place outside the hero where
 * the ping motif repeats, so the tile owns its motion outright and is
 * deliberately *not* wrapped in <Reveal>; stacking the two would put two
 * systems on the same opacity.
 *
 * Colour: index tiles stay monochrome. `echo-violet` and `hex-cyan` are scoped
 * to each project's own case study per DESIGN.md, and two accent-coloured
 * tiles here would compete with the hero for the page's one bold moment.
 */
export default function ProjectTile({ project }: { project: Project }) {
  const reduced = useReducedMotion();

  // Only the transitions branch on reduced motion, never the markup — see the
  // note in Reveal.tsx on why branching the DOM here causes a hydration
  // mismatch. Zero duration gives the reduced-motion user the finished state
  // with no border-draw and no fade.
  const viewport = { once: true, margin: '-15% 0px' };

  const draw = {
    'data-reveal-stroke': '',
    initial: { strokeDashoffset: HEX_PERIMETER },
    whileInView: { strokeDashoffset: 0 },
    viewport,
    transition: reduced
      ? { duration: 0 }
      : { duration: duration.tileBorder, ease: 'linear' as const },
  };

  const fadeIn = {
    'data-reveal': '',
    initial: { opacity: 0 },
    whileInView: { opacity: 1 },
    viewport,
    transition: reduced
      ? { duration: 0, delay: 0 }
      : {
          duration: duration.revealInview,
          ease: ease.reveal,
          // Content resolves *after* the border finishes drawing.
          delay: duration.tileBorder,
        },
  };

  return (
    // Grid + place-items-center so the copy stays in normal flow: that makes
    // <article> the containing block for the stretched link below.
    // Capped rather than filling the column: at full width the hexagon's empty
    // top and bottom wedges dominate and the tile reads as a gap, not a card.
    <article className="group relative mx-auto grid aspect-hex w-full max-w-[27rem] place-items-center">
      {/* Key-visual fragment, clipped to the hex and kept well under the copy.
          Two nested elements on purpose: Framer owns the reveal opacity on the
          outer one, CSS owns the hover opacity on the inner one. Putting both
          on a single element would be two systems fighting over one property. */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ clipPath: HEX_CLIP }}
        {...fadeIn}
      >
        <div className="h-full w-full bg-void-800 opacity-25 transition-opacity duration-micro-hover ease-out group-hover:opacity-45">
          <div className="absolute inset-0 p-[14%] text-fog-grey">
            <KeyVisual slug={project.slug} />
          </div>
        </div>
      </motion.div>

      {/* Hex border — the drawn stroke. */}
      {/* The tile's aspect ratio already matches the viewBox, so the default
          preserveAspectRatio introduces no distortion and the stroke stays in
          one coordinate space. */}
      <svg
        viewBox="0 0 100 86.6"
        className="pointer-events-none absolute inset-0 h-full w-full text-fog-grey transition-colors duration-micro-hover ease-out group-hover:text-paper group-focus-within:text-signal-amber"
        aria-hidden="true"
      >
        <motion.polygon
          points={HEX_POINTS}
          fill="none"
          stroke="currentColor"
          strokeWidth="0.4"
          strokeDasharray={HEX_PERIMETER}
          {...draw}
        />
      </svg>

      {/* Copy sits in the hexagon's full-width middle band. `relative z-10`
          is load-bearing: the fragment and border layers are absolutely
          positioned siblings and would otherwise paint straight over it. */}
      <motion.div className="relative z-10 w-[74%] text-center" {...fadeIn}>
        <p className="mono-label text-fog-grey-text">{project.tileStat}</p>
        <h3 className="mt-3 font-display text-display-md text-paper">
          <Link
            href={`/work/${project.slug}`}
            className="transition-colors duration-micro-hover ease-out hover:text-signal-amber"
          >
            {/* Stretched hit area: the whole hex is clickable, but the
                accessible name stays just the project title. */}
            <span className="absolute inset-0" style={{ clipPath: HEX_CLIP }} />
            {project.title}
          </Link>
        </h3>
        <p className="mt-3 text-body text-fog-grey-text">{project.hook}</p>
      </motion.div>
    </article>
  );
}
