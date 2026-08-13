'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';
import { trajectory, type Milestone, type MilestoneKind } from '@/lib/content';
import { Section, SectionHeading } from '@/components/ui/Section';
import { ease } from '@/lib/tokens';

/**
 * The CV, drawn as a campaign map.
 *
 * A route runs down the section; a progress trail fills it as you scroll, and
 * each milestone's hex node lights when you reach it. It's the fog-of-war idea
 * applied to a timeline — the path ahead is unlit until you travel it — which
 * makes the CV section the gamified one without inventing a second metaphor.
 *
 * Two motion systems, deliberately on different elements so neither fights the
 * other for a property (ANIMATION.md's no-overlap rule):
 * - The trail is scroll-linked: `scaleY` driven by scroll progress, smoothed
 *   by a spring so it doesn't judder on trackpad scroll.
 * - Each node is `whileInView`, firing once. Cheaper than deriving per-node
 *   thresholds from scroll progress, and it lands on the same beat.
 */

const KIND_LABEL: Record<MilestoneKind, string> = {
  education: 'Education',
  course: 'Course',
  project: 'Project',
  hackathon: 'Hackathon',
};

function MilestoneNode({ item, index }: { item: Milestone; index: number }) {
  const reduced = useReducedMotion();

  const nodeVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduced ? 0 : 0.08 } },
  };

  // `initial="hidden"` resolves these variants into the SSR inline style, so
  // the hidden values must not branch on reduced motion — only the transitions
  // may. With a zero duration the element lands on its visible state instantly.
  const rise = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: reduced ? { duration: 0 } : { duration: 0.5, ease: ease.reveal },
    },
  };

  const hexLight = {
    hidden: { opacity: 0, scale: 0.6 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: reduced ? { duration: 0 } : { duration: 0.45, ease: ease.ping },
    },
  };

  const body = (
    <>
      {/* Period in paper, not amber: with four milestones on screen, amber on
          every label put five of them in one viewport and the colour stopped
          meaning "this is the live thing". The lit node core carries it. */}
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="mono-label text-paper">{item.period}</span>
        <span className="mono-label text-fog-grey-text">{KIND_LABEL[item.kind]}</span>
      </div>
      <h3 className="mt-3 font-display text-display-md text-paper transition-colors duration-micro-hover ease-out group-hover/node:text-signal-amber">
        {item.title}
      </h3>
      <p className="mt-2 text-body text-fog-grey-text">{item.detail}</p>
      {item.pending ? (
        <p className="mono-label mt-4 text-fog-grey-text opacity-80">{item.pending}</p>
      ) : null}
      {item.href ? (
        <span className="mono-label mt-4 inline-block text-fog-grey-text transition-colors duration-micro-hover ease-out group-hover/node:text-paper">
          Open case study →
        </span>
      ) : null}
    </>
  );

  return (
    <motion.li
      className="relative pl-16 sm:pl-24"
      variants={nodeVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-18% 0px -12% 0px' }}
    >
      {/* Hex node sitting on the route. */}
      <motion.span
        variants={hexLight}
        className="absolute left-0 top-1 block h-9 w-10 sm:left-2"
        aria-hidden="true"
      >
        <svg viewBox="0 0 100 86.6" className="h-full w-full">
          <polygon
            points="25,0 75,0 100,43.3 75,86.6 25,86.6 0,43.3"
            className="fill-void-900 stroke-fog-grey"
            strokeWidth="6"
          />
          {/* Only the core is amber — the node reads as lit without spending
              the accent four times over. */}
          <circle cx="50" cy="43.3" r="13" className="fill-signal-amber" />
        </svg>
      </motion.span>

      <motion.div variants={rise}>
        {item.href ? (
          <Link href={item.href} className="group/node block">
            {body}
          </Link>
        ) : (
          <div className="group/node">{body}</div>
        )}
      </motion.div>

      <span className="sr-only">{`Milestone ${index + 1}`}</span>
    </motion.li>
  );
}

export default function Trajectory() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 75%', 'end 60%'],
  });

  /**
   * Trail fill, 0→1.
   *
   * Routed through an intermediate motion value rather than reading
   * `scrollYProgress` directly so that reduced motion can fill the trail
   * without any scroll listener at all — ANIMATION.md is explicit that no JS
   * should watch scroll to drive visuals in that mode.
   *
   * Both branches below are MotionValues that start at 0, so the server and
   * the client's first paint render the same `scaleY(0)`. Handing `style` a
   * plain number in one branch and a MotionValue in the other would change the
   * SSR markup and trip a hydration mismatch.
   */
  const progress = useMotionValue(0);

  useEffect(() => {
    if (reduced) {
      progress.set(1);
      return;
    }
    return scrollYProgress.on('change', (v) => progress.set(v));
  }, [reduced, scrollYProgress, progress]);

  // Spring-smoothed so the trail glides instead of snapping to each scroll tick.
  const smoothed = useSpring(progress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  const trail = reduced ? progress : smoothed;

  return (
    <Section id="trajectory" labelledBy="trajectory-heading">
      <SectionHeading id="trajectory-heading" eyebrow="Trajectory">
        The route so far.
      </SectionHeading>

      <div ref={ref} className="relative">
        {/* Unlit route. */}
        <div
          className="absolute left-[19px] top-2 h-full w-px bg-fog-grey/35 sm:left-[27px]"
          aria-hidden="true"
        />
        {/* Trail filled by scroll progress. Under reduced motion it is simply
            drawn in full — same information, no scroll-linked movement. */}
        <motion.div
          className="absolute left-[19px] top-2 h-full w-px origin-top bg-signal-amber sm:left-[27px]"
          style={{ scaleY: trail }}
          aria-hidden="true"
        />

        <ol className="space-y-14 sm:space-y-16">
          {trajectory.map((item, i) => (
            <MilestoneNode key={item.title} item={item} index={i} />
          ))}
        </ol>
      </div>
    </Section>
  );
}
