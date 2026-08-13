/**
 * Pixel → axial hex coordinates, flat-top orientation.
 *
 * Used by the cursor HUD to report which hex of an implied map the pointer is
 * over. Same flat-top orientation as the hero grid, the project tiles and the
 * footer mark, so the numbers correspond to a real lattice rather than being
 * decorative digits.
 */

export interface Axial {
  q: number;
  r: number;
}

/** Cube rounding — rounds each axis, then fixes up whichever drifted most. */
function axialRound(q: number, r: number): Axial {
  const s = -q - r;
  let rq = Math.round(q);
  let rr = Math.round(r);
  const rs = Math.round(s);

  const dq = Math.abs(rq - q);
  const dr = Math.abs(rr - r);
  const ds = Math.abs(rs - s);

  if (dq > dr && dq > ds) rq = -rr - rs;
  else if (dr > ds) rr = -rq - rs;

  return { q: rq, r: rr };
}

export function pixelToAxial(x: number, y: number, size: number): Axial {
  const q = ((2 / 3) * x) / size;
  const r = ((-1 / 3) * x + (Math.sqrt(3) / 3) * y) / size;
  return axialRound(q, r);
}

/** Fixed-width signed label, e.g. `+04` / `-12`, so the HUD doesn't reflow. */
export function formatCoord(value: number): string {
  const sign = value < 0 ? '-' : '+';
  return `${sign}${String(Math.abs(value)).padStart(2, '0')}`;
}
