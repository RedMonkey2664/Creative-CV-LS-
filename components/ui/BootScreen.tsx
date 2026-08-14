'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ease } from '@/lib/tokens';
import { site } from '@/lib/content';

/**
 * Boot screen — a game loading sequence in front of the CV.
 *
 * The hex cluster fills outward from the centre as progress climbs, which is
 * the site's own fog-of-war idea used as a progress bar: the map is revealing
 * itself before you arrive. Status lines and a percentage read like a game
 * loading its assets, because that is literally what is happening.
 *
 * Rules it obeys, because a loading screen is the easiest thing to get wrong:
 * - **It never outstays real loading.** Progress is gated on the document
 *   actually reaching `complete`; the timed portion only stops it flashing past
 *   too fast to read. It cannot sit at 99% forever waiting on nothing.
 * - **It is skippable.** Any key, any click, or the focusable skip button ends
 *   it immediately. Nobody is trapped behind chrome.
 * - **Once per session.** Repeat navigations don't replay it.
 * - **Never blocks content without JS.** A `<noscript>` rule hides it outright,
 *   so the page is readable if scripts fail — the real content is already in
 *   the DOM underneath.
 * - **Reduced motion skips it.** No sequence, no fill, straight to the page.
 *
 * Hydration: the server always renders the overlay visible at 0%. So does the
 * client's first paint. Every decision that differs per-visitor — session
 * state, motion preference — happens in an effect *after* hydration. Branching
 * markup or `initial` on those would mismatch, which this file has been bitten
 * by elsewhere in the project.
 */

const SESSION_KEY = 'somya-booted';
/** Long enough to read, short enough not to be a toll gate. */
const MIN_DURATION_MS = 1700;

/** Flat-top hex cluster, rings 0–2, ordered centre-outward so it fills like a reveal. */
const HEX_SIZE = 15;
const CLUSTER = (() => {
  const cells: { q: number; r: number; x: number; y: number; dist: number }[] = [];
  for (let q = -2; q <= 2; q++) {
    for (let r = -2; r <= 2; r++) {
      const s = -q - r;
      if (Math.abs(s) > 2) continue;
      const dist = (Math.abs(q) + Math.abs(r) + Math.abs(s)) / 2;
      cells.push({
        q,
        r,
        x: HEX_SIZE * 1.5 * q,
        y: HEX_SIZE * Math.sqrt(3) * (r + q / 2),
        dist,
      });
    }
  }
  // Ring by ring, and clockwise within each ring. Sorting by `q` inside a ring
  // instead made the cluster fill left-to-right at every ring boundary, which
  // reads as a wipe rather than territory opening up from the centre.
  return cells.sort(
    (a, b) => a.dist - b.dist || Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x),
  );
})();

const HEX_PATH = (cx: number, cy: number) => {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 180) * 60 * i;
    return `${(cx + HEX_SIZE * 0.86 * Math.cos(angle)).toFixed(2)},${(
      cy +
      HEX_SIZE * 0.86 * Math.sin(angle)
    ).toFixed(2)}`;
  });
  return pts.join(' ');
};

const STATUS = [
  { at: 0, label: 'Initialising hex map' },
  { at: 0.28, label: 'Loading project data' },
  { at: 0.52, label: 'Calibrating ping radius' },
  { at: 0.78, label: 'Revealing territory' },
  { at: 1, label: 'Ready' },
];

function statusFor(progress: number) {
  let label = STATUS[0].label;
  for (const s of STATUS) if (progress >= s.at) label = s.label;
  return label;
}

export default function BootScreen() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    setProgress(1);
    setVisible(false);
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Private mode or blocked storage — the screen simply replays next load.
    }
  }, []);

  useEffect(() => {
    // Seen this session, or the visitor doesn't want motion: don't run it.
    let alreadyBooted = false;
    try {
      alreadyBooted = sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      alreadyBooted = false;
    }

    if (alreadyBooted || reduced) {
      finish();
      return;
    }

    document.body.style.overflow = 'hidden';

    let loaded = document.readyState === 'complete';
    const onLoad = () => {
      loaded = true;
    };
    window.addEventListener('load', onLoad);

    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const timed = Math.min(elapsed / MIN_DURATION_MS, 1);
      // Hold just short of full until the document is genuinely ready, so the
      // bar can never claim done before the page is.
      const target = loaded ? timed : Math.min(timed, 0.92);
      const eased = 1 - Math.pow(1 - target, 3);

      setProgress(eased);

      if (eased >= 0.999 && loaded) {
        finish();
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    const skip = () => finish();
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
  }, [reduced, finish]);

  // Always restore scrolling when the overlay goes, including on unmount.
  useEffect(() => {
    if (!visible) document.body.style.overflow = '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [visible]);

  const lit = Math.round(progress * CLUSTER.length);
  const percent = Math.round(progress * 100);

  return (
    <>
      {/* Without JS the overlay would cover the page forever. */}
      <noscript>
        <style>{`.boot-screen { display: none !important; }`}</style>
      </noscript>

      <AnimatePresence>
        {visible ? (
          <motion.div
            key="boot"
            className="boot-screen fixed inset-0 z-[200] flex flex-col items-center justify-center bg-void-900 px-gutter"
            role="status"
            aria-label="Loading"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            // Safe to branch: `transition` is never serialised into the SSR
            // markup, unlike `initial`. Reduced motion gets no fade at all.
            transition={reduced ? { duration: 0 } : { duration: 0.55, ease: ease.reveal }}
          >
            {/* Hex cluster filling outward. */}
            <svg
              width="200"
              height="200"
              viewBox="-80 -80 160 160"
              className="mb-14"
              aria-hidden="true"
            >
              {CLUSTER.map((cell, i) => {
                const isLit = i < lit;
                return (
                  <polygon
                    key={`${cell.q},${cell.r}`}
                    points={HEX_PATH(cell.x, cell.y)}
                    className={
                      isLit
                        ? 'fill-signal-amber stroke-signal-amber'
                        : 'fill-void-800 stroke-fog-grey/40'
                    }
                    strokeWidth="1"
                    style={{
                      // A short CSS transition per hex so each one eases on
                      // instead of snapping. Nothing else animates these, so
                      // there's no second system to collide with.
                      transition: 'fill 260ms ease-out, stroke 260ms ease-out',
                      opacity: isLit ? 1 : 0.55,
                    }}
                  />
                );
              })}
            </svg>

            <p className="mono-label mb-3 text-paper">{site.name}</p>
            <p className="mono-label mb-12 text-fog-grey-text">{site.role}</p>

            {/* Progress bar. */}
            <div className="w-full max-w-sm">
              <div className="h-px w-full bg-fog-grey/35">
                <div
                  className="h-px bg-signal-amber"
                  style={{ width: `${percent}%`, transition: 'width 120ms linear' }}
                />
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-4">
                <span className="mono-label text-fog-grey-text">
                  {statusFor(progress)}
                </span>
                <span className="mono-label tabular-nums text-paper">{percent}%</span>
              </div>
            </div>

            <button
              type="button"
              onClick={finish}
              className="mono-label mt-16 text-fog-grey-text transition-colors duration-micro-hover ease-out hover:text-paper"
            >
              Skip
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
