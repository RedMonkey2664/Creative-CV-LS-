import Image from 'next/image';

/**
 * Portrait, dissolved into the panel rather than pasted onto it.
 *
 * The blend is the point. A studio headshot dropped in as a rectangle — or
 * hard-clipped to a hexagon — reads as a sticker on the page: you see the cut
 * line before you see the person. Instead the photo is feathered out on every
 * edge with `void-800` gradients that exactly match the panel behind it, so
 * there is no boundary to find. He emerges from the void; the hex frame is
 * drawn *around* him rather than cutting him.
 *
 * Grading: the source has a mid-grey studio backdrop that would glow against
 * this palette, so at rest it's pushed dark and desaturated until it sits at
 * panel level. Hover restores full colour — the fog-of-war reveal, applied to
 * the author.
 *
 * Motion note: reveal is a CSS transition on filter and opacity. The enclosing
 * <Reveal> animates a *parent*, so no two systems share an element.
 */
const HEX_POINTS = '25,0 75,0 100,43.3 75,86.6 25,86.6 0,43.3';

export default function Portrait() {
  return (
    <figure className="group relative mx-auto w-full max-w-[25rem] lg:mx-0">
      <div className="relative aspect-square w-full">
        {/* `isolate` keeps the duotone's blend mode inside this stack so it
            tints the photo and not the page behind it. */}
        <div className="absolute inset-0 isolate">
          <Image
            src="/somya-headshot.png"
            alt="Somya Soni"
            fill
            sizes="(max-width: 1024px) 90vw, 25rem"
            priority={false}
            className="portrait-media object-cover object-top brightness-[0.88] contrast-[1.1] transition-[filter] duration-500 ease-out group-hover:brightness-100 group-hover:contrast-100"
          />

          {/* Navy duotone. `mix-blend-mode: color` rewrites hue and saturation
              while keeping luminance, which drags the studio backdrop's warm
              grey into the palette's blue instead of leaving an olive haze
              floating in a navy panel. Clears on hover for true colour. */}
          <div
            aria-hidden="true"
            className="portrait-tint pointer-events-none absolute inset-0 bg-void-800 opacity-70 mix-blend-color transition-opacity duration-500 ease-out group-hover:opacity-0"
          />

          {/* Edge feather. These gradients are void-800 — the exact panel
              colour — so the photo has no findable edge. */}
          <div
            aria-hidden="true"
            className="portrait-fog pointer-events-none absolute inset-0 transition-opacity duration-500 ease-out group-hover:opacity-60"
            style={{
              background: [
                // Corners and rim, closing in tighter than the backdrop's own
                // falloff so none of the studio grey survives at the edges.
                'radial-gradient(ellipse 66% 62% at 50% 40%, transparent 22%, rgba(18,23,42,0.62) 58%, #12172A 86%)',
                // Shoulders melting into the panel.
                'linear-gradient(to top, #12172A 0%, rgba(18,23,42,0.8) 12%, transparent 34%)',
                // Left and right bleed.
                'linear-gradient(to right, #12172A 0%, transparent 22%, transparent 78%, #12172A 100%)',
              ].join(', '),
            }}
          />
        </div>

        {/* Hex frame, drawn *after* the photo stack so it isn't painted over,
            and larger than the head so it reads as a HUD bracket around him
            rather than a cookie cutter through him. */}
        <svg
          viewBox="0 0 100 86.6"
          className="pointer-events-none absolute left-0 top-1/2 z-10 h-[88%] w-full -translate-y-1/2 text-fog-grey transition-colors duration-500 ease-out group-hover:text-signal-amber"
          aria-hidden="true"
        >
          <polygon
            points={HEX_POINTS}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Name only: the role is already carried by the hero eyebrow and the
          footer, and the full string wrapped to two lines at this width. */}
      <figcaption className="mono-label mt-2 text-center text-fog-grey-text lg:text-left">
        Somya Soni
      </figcaption>
    </figure>
  );
}
