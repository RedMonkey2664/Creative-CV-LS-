'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { duration, ease } from '@/lib/tokens';
import { formatCoord, pixelToAxial } from '@/lib/hexCoords';

/**
 * Hex HUD cursor — a targeting reticle in place of the system pointer.
 *
 * Four layers, each carrying something:
 * - A slowly rotating hexagon, the same flat-top hex the grid, tiles and
 *   footer mark are built from. Rotation is what separates a live instrument
 *   from a static icon.
 * - Corner brackets that converge inward and fade in over any interactive
 *   element — the "target acquired" beat.
 * - A live axial coordinate readout. DESIGN.md reserves JetBrains Mono for
 *   data that is genuinely data — "coordinates on the hex map" is its first
 *   listed use, so this is the type spec being used literally.
 * - A `signal-amber` ping ripple on click, on the same 600ms decay curve as
 *   the hero. Clicking fires a ping; that is what the whole site is about.
 *
 * Restraint note: DESIGN.md scopes the ping motif to the hero and the tile
 * borders, and amber to one appearance per viewport. The click ripple
 * deliberately spends a little of that budget — it is transient (600ms) and
 * only ever fires on an explicit user action, never ambiently.
 *
 * Cost control:
 * - Position rides Framer motion values, so pointer movement never re-renders
 *   React.
 * - The coordinate readout writes `textContent` through a ref, and only when
 *   the hex under the pointer actually changes — not on every mouse move.
 * - Lock-on state changes only when the pointer crosses an element boundary.
 *
 * Guards: fine-pointer devices only, so touch keeps native behaviour and pays
 * nothing. Under `prefers-reduced-motion` the reticle tracks exactly, with no
 * spring lag, no rotation and no ripple.
 */

/** Circumradius of the notional map the coordinate readout reports against. */
const COORD_HEX_SIZE = 48;
/** Idle width of the reticle hexagon, in px. */
const SIZE = 30;

interface Ripple {
  id: number;
  x: number;
  y: number;
}

const HEX_POINTS = '25,0 75,0 100,43.3 75,86.6 25,86.6 0,43.3';

export default function HexCursor() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [locked, setLocked] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const coordRef = useRef<HTMLSpanElement>(null);
  const lastCell = useRef('');

  const rawX = useMotionValue(-200);
  const rawY = useMotionValue(-200);

  // Enough lag to feel like a tracked instrument, stiff enough not to feel slow.
  const spring = { stiffness: 750, damping: 44, mass: 0.42 };
  const springX = useSpring(rawX, spring);
  const springY = useSpring(rawY, spring);

  const x = reduced ? rawX : springX;
  const y = reduced ? rawY : springY;

  const dropRipple = useCallback((id: number) => {
    setRipples((current) => current.filter((ripple) => ripple.id !== id));
  }, []);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine) and (hover: hover)').matches) return;
    setEnabled(true);
    document.documentElement.classList.add('hex-cursor');
    return () => document.documentElement.classList.remove('hex-cursor');
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const onMove = (event: PointerEvent) => {
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      setVisible(true);

      // Only touch the DOM when the pointer crosses into a different hex.
      const { q, r } = pixelToAxial(event.clientX, event.clientY, COORD_HEX_SIZE);
      const cell = `${q},${r}`;
      if (cell !== lastCell.current) {
        lastCell.current = cell;
        if (coordRef.current) {
          coordRef.current.textContent = `Q${formatCoord(q)} R${formatCoord(r)}`;
        }
      }
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target as Element | null;
      setLocked(Boolean(target?.closest?.('a, button, [role="button"]')));
    };

    const onDown = (event: PointerEvent) => {
      if (reduced) return;
      setRipples((current) => [
        ...current,
        { id: Date.now() + Math.random(), x: event.clientX, y: event.clientY },
      ]);
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerover', onOver, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, [enabled, reduced, rawX, rawY]);

  if (!enabled) return null;

  const snap = reduced
    ? { duration: 0 }
    : { duration: duration.microHover, ease: ease.reveal };

  return (
    <>
      {/* Click ripples live outside the moving reticle: a ping marks where you
          clicked and stays there while the cursor travels on. */}
      <div className="pointer-events-none fixed inset-0 z-[99]" aria-hidden="true">
        {ripples.map((ripple) => (
          <div
            key={ripple.id}
            className="absolute text-signal-amber"
            style={{ left: ripple.x, top: ripple.y }}
          >
            {/* Inner flash: a quick filled pop, gone in under 300ms. This is
                the part that reads as impact. */}
            <motion.svg
              className="absolute"
              style={{ x: '-50%', y: '-50%' }}
              width={SIZE * 1.6}
              height={SIZE * 1.6 * 0.866}
              viewBox="0 0 100 86.6"
              initial={{ scale: 0.7, opacity: 0.55 }}
              animate={{ scale: 1.7, opacity: 0 }}
              transition={{ duration: 0.28, ease: ease.reveal }}
            >
              <polygon points={HEX_POINTS} fill="currentColor" />
            </motion.svg>

            {/* Expanding ring. Scale eases out like a shockwave, but opacity
                fades linearly — pairing both with the ping curve made the ring
                jump to full size instantly and then hang there invisibly. */}
            <motion.svg
              className="absolute"
              style={{ x: '-50%', y: '-50%' }}
              width={SIZE * 1.8}
              height={SIZE * 1.8 * 0.866}
              viewBox="0 0 100 86.6"
              fill="none"
              initial={{ scale: 0.6, opacity: 1 }}
              animate={{ scale: 2.6, opacity: 0 }}
              transition={{
                scale: { duration: duration.pingDecay, ease: ease.ping },
                opacity: { duration: duration.pingDecay, ease: 'linear' },
              }}
              onAnimationComplete={() => dropRipple(ripple.id)}
            >
              <polygon
                points={HEX_POINTS}
                stroke="currentColor"
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
              />
            </motion.svg>
          </div>
        ))}
      </div>

      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[100]"
        style={{ x, y }}
      >
        <motion.div animate={{ opacity: visible ? 1 : 0 }} transition={snap}>
          {/* Reticle hexagon: CSS holds centring, Framer holds scale, and a
              third element holds rotation — one transform per system. */}
          <div className="absolute -translate-x-1/2 -translate-y-1/2">
            <motion.div animate={{ scale: locked ? 1.3 : 1 }} transition={snap}>
              <motion.div
                animate={reduced ? undefined : { rotate: 360 }}
                transition={
                  reduced
                    ? undefined
                    : { duration: 16, ease: 'linear', repeat: Infinity }
                }
              >
                <svg
                  width={SIZE}
                  height={SIZE * 0.866}
                  viewBox="0 0 100 86.6"
                  fill="none"
                  className={locked ? 'text-paper' : 'text-fog-grey-text'}
                >
                  <polygon
                    points={HEX_POINTS}
                    stroke="currentColor"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </motion.div>
            </motion.div>
          </div>

          {/* Centre pip — hidden on lock-on so it doesn't sit on top of
              whatever you're about to click. */}
          <motion.div
            className="absolute h-[3px] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fog-grey-text"
            animate={{ opacity: locked ? 0 : 1 }}
            transition={snap}
          />

          {/* Corner brackets: wide and invisible at rest, converging as they
              fade in. The convergence is the "acquired" beat — brackets that
              simply appeared would read as a static frame. */}
          <div className="absolute -translate-x-1/2 -translate-y-1/2">
            <motion.div
              animate={{ opacity: locked ? 1 : 0, scale: locked ? 1 : 1.55 }}
              transition={snap}
            >
              <svg width={58} height={58} viewBox="0 0 100 100" fill="none" className="text-paper">
                <g stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
                  <path d="M2,22 L2,2 L22,2" />
                  <path d="M78,2 L98,2 L98,22" />
                  <path d="M98,78 L98,98 L78,98" />
                  <path d="M22,98 L2,98 L2,78" />
                </g>
              </svg>
            </motion.div>
          </div>

          {/* Live coordinate readout. Updated via ref, never via React state. */}
          <span
            ref={coordRef}
            // Offset past the 29px bracket radius so the readout never sits
            // inside the reticle when it's locked on.
            className="mono-label absolute left-9 top-4 whitespace-nowrap text-[0.625rem] leading-none text-fog-grey-text"
          >
            Q+00 R+00
          </span>
        </motion.div>
      </motion.div>
    </>
  );
}
