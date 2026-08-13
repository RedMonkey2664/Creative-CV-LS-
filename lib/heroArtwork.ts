/**
 * The artwork buried under the hero's fog.
 *
 * DESIGN.md: while a hex is lit, "a low-opacity fragment of the relevant
 * background artwork (if positioned under that hex) becomes visible." These
 * are diagrams of the two games' actual mechanics — Echo Maze's ping radius
 * over maze walls on the left, Territory Wars' claimed hex territory on the
 * right — so the reveal shows something true about the work rather than
 * decorative noise.
 *
 * Drawn to a canvas rather than loaded as an image: no network request, no
 * layout-shift risk, and it scales with device pixel ratio. Swap this for
 * Somi's real key art by replacing the two draw functions.
 *
 * White-on-black by design — the shader adds this to the hex colour scaled by
 * the ping, so black regions contribute nothing.
 */

const W = 1024;
const H = 512;

function drawEchoMaze(ctx: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number) {
  const cell = Math.min(w / 12, h / 8);
  const ox = x0 + (w - cell * 12) / 2;
  const oy = y0 + (h - cell * 8) / 2;

  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = Math.max(2, cell * 0.07);
  ctx.lineCap = 'square';

  // Wall segments, in cell coordinates.
  const walls: [number, number, number, number][] = [
    [0, 0, 12, 0], [0, 0, 0, 8], [2, 1, 2, 4], [2, 4, 6, 4],
    [4, 1, 4, 3], [6, 2, 10, 2], [8, 2, 8, 6], [3, 6, 7, 6],
    [10, 3, 10, 7], [1, 7, 5, 7], [6, 5, 6, 8], [11, 1, 11, 5],
  ];
  ctx.beginPath();
  for (const [ax, ay, bx, by] of walls) {
    ctx.moveTo(ox + ax * cell, oy + ay * cell);
    ctx.lineTo(ox + bx * cell, oy + by * cell);
  }
  ctx.stroke();

  // Ping rings expanding from the player's position.
  const px = ox + 3.5 * cell;
  const py = oy + 5 * cell;
  ctx.lineWidth = Math.max(1.5, cell * 0.05);
  [0.9, 1.7, 2.5, 3.3].forEach((r, i) => {
    ctx.strokeStyle = `rgba(255,255,255,${0.75 - i * 0.16})`;
    ctx.beginPath();
    ctx.arc(px, py, r * cell, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.arc(px, py, cell * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTerritoryWars(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
) {
  const cols = 8;
  const rows = 7;
  const size = Math.min(w / (Math.sqrt(3) * (cols + 0.5)), h / (1.5 * rows + 0.5));
  const hexW = Math.sqrt(3) * size;
  const hexH = 1.5 * size;
  const ox = x0 + (w - hexW * (cols + 0.5)) / 2;
  const oy = y0 + (h - (hexH * rows + size)) / 2;

  const claimed = new Set(['2,1', '3,1', '3,2', '4,2', '4,3', '5,3', '2,2', '5,4', '4,4']);

  ctx.save();
  ctx.lineWidth = Math.max(1.5, size * 0.06);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = ox + hexW * (c + (r % 2) * 0.5) + hexW / 2;
      const cy = oy + hexH * r + size;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 180) * (60 * i - 30);
        const vx = cx + size * Math.cos(a);
        const vy = cy + size * Math.sin(a);
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      if (claimed.has(`${c},${r}`)) {
        ctx.fillStyle = 'rgba(255,255,255,0.32)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.34)';
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Returns the artwork canvas, or null if called without a DOM. */
export function createHeroArtworkCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);

  // Both fragments live in the right half of the map, side by side, so a ping
  // reveals one project at a time. They stay clear of the left third, which
  // the headline scrim darkens — artwork buried under the scrim could never be
  // revealed no matter where the cursor went.
  drawEchoMaze(ctx, W * 0.5, H * 0.08, W * 0.25, H * 0.84);
  drawTerritoryWars(ctx, W * 0.76, H * 0.08, W * 0.23, H * 0.84);

  return canvas;
}
