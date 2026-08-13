/**
 * Cubic-bezier sampling for animations driven per-frame in JS (the hex grid),
 * where a CSS timing function isn't available.
 *
 * Builds a lookup table once and lerps into it — the ping decay runs across
 * ~350 hexes every frame, so this must not solve the bezier per hex per frame.
 */
export function makeBezierLUT(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  resolution = 64,
): (x: number) => number {
  const bezier = (t: number, a: number, b: number) => {
    const mt = 1 - t;
    return 3 * mt * mt * t * a + 3 * mt * t * t * b + t * t * t;
  };

  // Sample densely in t, then resample onto a uniform x grid.
  const samples = 256;
  const xs = new Float32Array(samples + 1);
  const ys = new Float32Array(samples + 1);
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    xs[i] = bezier(t, x1, x2);
    ys[i] = bezier(t, y1, y2);
  }

  const lut = new Float32Array(resolution + 1);
  let cursor = 0;
  for (let i = 0; i <= resolution; i++) {
    const targetX = i / resolution;
    while (cursor < samples && xs[cursor + 1] < targetX) cursor++;
    const x0 = xs[cursor];
    const x1s = xs[Math.min(cursor + 1, samples)];
    const span = x1s - x0;
    const f = span > 1e-6 ? (targetX - x0) / span : 0;
    lut[i] = ys[cursor] + (ys[Math.min(cursor + 1, samples)] - ys[cursor]) * f;
  }

  return (x: number) => {
    const clamped = x <= 0 ? 0 : x >= 1 ? 1 : x;
    const pos = clamped * resolution;
    const i = Math.floor(pos);
    if (i >= resolution) return lut[resolution];
    return lut[i] + (lut[i + 1] - lut[i]) * (pos - i);
  };
}

/** The ping curve: fast rise, slow settle — "sound fading out" (ANIMATION.md). */
export const pingCurve = makeBezierLUT(0.22, 1, 0.36, 1);
