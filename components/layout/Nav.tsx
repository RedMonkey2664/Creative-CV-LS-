'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { nav, site } from '@/lib/content';

/**
 * Fixed nav, transparent over the hero, solidifying to `void-800` past a fixed
 * scroll threshold.
 *
 * Per ANIMATION.md the solidify is a plain CSS background-color transition
 * (200ms ease-out) driven by a boolean, not a scroll-linked value — a
 * scroll-linked background jitters, and this keeps exactly one system on the
 * property.
 */
const SOLIDIFY_AT = 64;

export default function Nav() {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > SOLIDIFY_AT);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-nav-solidify ease-out ${
        solid ? 'bg-void-800/95 backdrop-blur-sm' : 'bg-transparent'
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-content items-center justify-between px-gutter py-5 sm:px-gutter-lg"
      >
        <Link
          href="/"
          className="mono-label-nav text-paper transition-colors duration-micro-hover ease-out hover:text-signal-amber"
        >
          {site.name}
        </Link>
        <ul className="flex items-center gap-4 sm:gap-8">
          {nav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="mono-label-nav text-fog-grey-text transition-colors duration-micro-hover ease-out hover:text-paper"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
