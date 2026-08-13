import type { ReactNode } from 'react';
import RevealWords from './RevealWords';

/**
 * Page section shell: consistent vertical rhythm, gutters, and max width.
 * Below the hero the fog motif recedes, so these are calm flat panels
 * (DESIGN.md § Layout concept).
 */
export function Section({
  id,
  labelledBy,
  children,
  className = '',
}: {
  id?: string;
  labelledBy?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`scroll-mt-24 px-gutter py-section-sm sm:px-gutter-lg md:py-section ${className}`}
    >
      <div className="mx-auto max-w-content">{children}</div>
    </section>
  );
}

/**
 * Section header: mono eyebrow above a display heading. The eyebrow carries
 * genuinely structural information (section name), which is what the mono
 * face is reserved for.
 */
export function SectionHeading({
  id,
  eyebrow,
  children,
}: {
  id: string;
  eyebrow: string;
  /** Plain string — the heading is split into words for the reveal. */
  children: string;
}) {
  return (
    <div className="mb-12 md:mb-16">
      <p className="mono-label mb-4 text-fog-grey-text">{eyebrow}</p>
      <h2 id={id} className="font-display text-display-lg text-paper">
        <RevealWords text={children} />
      </h2>
    </div>
  );
}
