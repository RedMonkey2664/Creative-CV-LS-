import type { ProjectSlug } from '@/lib/content';

/**
 * Key-visual fragments used as muted tile backgrounds (STRUCTURE.md § Featured
 * Worlds). These are structural diagrams of each game's actual mechanic — the
 * ping radius, the hex territory map — not stand-in artwork. They stay in
 * place once Somi supplies real screenshots for the case studies.
 *
 * Deterministic geometry only: no Math.random, so server and client markup match.
 */

/** Echo Maze: wall segments with a ping expanding from one cell. */
function EchoMazeFragment() {
  // Wall segments on a 12x8 cell grid, cell = 16 units.
  const walls: [number, number, number, number][] = [
    [0, 0, 192, 0],
    [0, 0, 0, 128],
    [32, 16, 32, 64],
    [32, 64, 96, 64],
    [64, 16, 64, 48],
    [96, 32, 160, 32],
    [128, 32, 128, 96],
    [48, 96, 112, 96],
    [160, 48, 160, 112],
    [16, 112, 80, 112],
    [96, 80, 96, 128],
    [176, 16, 176, 80],
  ];
  const ping = { x: 56, y: 80 };

  return (
    <svg
      viewBox="0 0 192 128"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" opacity="0.55">
        {walls.map(([x1, y1, x2, y2]) => (
          <line key={`${x1}-${y1}-${x2}-${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} />
        ))}
      </g>
      {/* Ping radius — the reveal, decaying outward. */}
      <g stroke="currentColor" fill="none">
        {[14, 26, 38, 50].map((r, i) => (
          <circle
            key={r}
            cx={ping.x}
            cy={ping.y}
            r={r}
            strokeWidth="1"
            opacity={0.5 - i * 0.11}
          />
        ))}
        <circle cx={ping.x} cy={ping.y} r="2.5" fill="currentColor" stroke="none" opacity="0.8" />
      </g>
    </svg>
  );
}

/** Territory Wars: a hex territory map, part claimed. */
function TerritoryWarsFragment() {
  const cols = 9;
  const rows = 6;
  const size = 12; // circumradius, pointy-top
  const w = Math.sqrt(3) * size;
  const h = 1.5 * size;

  // Claimed cells, fixed so the "captured" cluster reads as a walked route.
  const claimed = new Set([
    '2,1', '3,1', '3,2', '4,2', '4,3', '5,3', '5,2', '6,3', '2,2', '6,4',
  ]);

  const hexPoints = (cx: number, cy: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const angle = (Math.PI / 180) * (60 * i - 30);
      return `${(cx + size * Math.cos(angle)).toFixed(2)},${(cy + size * Math.sin(angle)).toFixed(2)}`;
    }).join(' ');

  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = w * (c + (r % 2) * 0.5) + w / 2;
      const cy = h * r + size;
      const isClaimed = claimed.has(`${c},${r}`);
      cells.push(
        <polygon
          key={`${c},${r}`}
          points={hexPoints(cx, cy)}
          fill={isClaimed ? 'currentColor' : 'none'}
          fillOpacity={isClaimed ? 0.28 : 0}
          stroke="currentColor"
          strokeWidth="0.8"
          strokeOpacity={isClaimed ? 0.7 : 0.3}
        />,
      );
    }
  }

  return (
    <svg
      viewBox={`0 0 ${w * (cols + 0.5)} ${h * rows + size}`}
      className="h-full w-full"
      aria-hidden="true"
      focusable="false"
    >
      {cells}
    </svg>
  );
}

export default function KeyVisual({ slug }: { slug: ProjectSlug }) {
  return slug === 'echo-maze' ? <EchoMazeFragment /> : <TerritoryWarsFragment />;
}
