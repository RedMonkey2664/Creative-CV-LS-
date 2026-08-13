# ANIMATION.md — Motion Spec

## The no-overlap rule
Exactly one system drives motion on a given element at any moment — either
Framer Motion or a CSS transition, never both on the same property. This is
a hard lesson from an earlier project (CloudSpace) where a GSAP trigger and a
CSS transition fought over the same transform and produced visible jank.
Before adding any animation, check: is something else already animating this
property? If yes, extend that system instead of adding a second one.

## Signature interaction: the fog-of-war ping

**Desktop (hero):**
- Hex grid rendered in Three.js (react-three-fiber), instanced mesh, ~200–400
  hexes depending on viewport, each starts at `void-900` fill, near-zero
  emissive.
- On pointer move, raycast to the nearest hex(es). That hex and its immediate
  neighbors ramp emissive color to `signal-amber` over 120ms, hold while the
  cursor stays near, then decay back to void over 600ms ease-out — a ping,
  not a light switch.
- While a hex is lit, a low-opacity fragment of the relevant background
  artwork (if positioned under that hex) becomes visible, then fades with it.
- Decay curve: `cubic-bezier(0.22, 1, 0.36, 1)` — fast rise, slow settle,
  matches the "sound fading out" feel from Echo Maze's own mechanic.

**Mobile (hero):**
- Same visual language, driven by scroll position instead of pointer.
- Use `IntersectionObserver`/scroll progress, not per-frame pointer math —
  keep this cheap.

## Scroll-triggered reveals (rest of page)
- Framer Motion `whileInView`, one shared variant set: elements enter at
  `opacity: 0, y: 16` → `opacity: 1, y: 0`, 400ms, ease `cubic-bezier(0.16, 1, 0.3, 1)`.
- Project tiles get one extra touch tied to the theme: as a tile enters view,
  its hex border briefly draws itself (stroke-dashoffset animation, 500ms)
  before the fill/content fades in — "resolving out of the fog." This is the
  *only* place outside the hero the ping motif repeats — don't add it
  anywhere else, per DESIGN.md's restraint rule.
- Everything else (about panel, skill grid, contact) uses the plain fade+rise
  variant with no extra flourish.

## Micro-interactions
- Buttons/links: 150ms color/opacity transition on hover, no scale/transform
  tricks that fight the layout.
- Nav solidify-on-scroll: background-color transition, 200ms, triggered once
  past a fixed scroll threshold (not scroll-linked, to avoid jitter).

## Timing tokens
```
ping-rise      120ms   cubic-bezier(0.22, 1, 0.36, 1)
ping-decay     600ms   cubic-bezier(0.22, 1, 0.36, 1)
reveal-inview  400ms   cubic-bezier(0.16, 1, 0.3, 1)
tile-border    500ms   linear (stroke-dashoffset)
micro-hover    150ms   ease-out
nav-solidify   200ms   ease-out
```

## Reduced motion
`prefers-reduced-motion: reduce` →
- Hero: render the hex grid at a static, evenly low-opacity `fog-grey` fill,
  no pointer/scroll reveal at all. Headline and subhead remain identical.
- Scroll reveals: swap to instant opacity change, no y-offset, no border-draw.
- No JavaScript listens for pointer/scroll motion to drive visuals in this mode.
