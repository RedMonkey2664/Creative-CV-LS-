'use client';

import dynamic from 'next/dynamic';

/**
 * Client boundary for the WebGL scene. `ssr: false` is only permitted inside a
 * client component, and isolating it here keeps <Hero> a server component so
 * the headline still ships in the initial HTML.
 */
const HexMapScene = dynamic(() => import('./HexMapScene'), { ssr: false });

export default function HexMapSceneLoader() {
  return <HexMapScene />;
}
