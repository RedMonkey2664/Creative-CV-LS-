import { site } from '@/lib/content';

/** A single unrevealed hex, echoing the hero at low opacity (STRUCTURE.md § 8). */
function HexMark() {
  return (
    <svg viewBox="0 0 100 86.6" className="h-6 w-7 text-fog-grey" aria-hidden="true">
      <polygon
        points="25,0 75,0 100,43.3 75,86.6 25,86.6 0,43.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
      />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-fog-grey/25 px-gutter py-10 sm:px-gutter-lg">
      <div className="mx-auto flex max-w-content items-center justify-between gap-4">
        <p className="mono-label text-fog-grey-text">
          {site.name} — {site.role}
        </p>
        <div className="flex items-center gap-4">
          <HexMark />
          <p className="mono-label text-fog-grey-text">{new Date().getFullYear()}</p>
        </div>
      </div>
    </footer>
  );
}
