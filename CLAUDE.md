# CLAUDE.md — Project Brief

## What this is
A personal portfolio site for Somi, a game designer/developer, built to showcase
game projects (currently: Echo Maze, a stealth-puzzle course project; Territory
Wars, a hex-based location-fitness game built for RevenueCat Shipaton 2026).
Not a generic "web dev portfolio" template — the site's own interaction model
should feel like it was made by someone who designs games, not just lists them.

## Read order
1. This file (CLAUDE.md) — brief, stack, principles
2. DESIGN.md — color/type/layout tokens and the signature interaction, don't
   deviate from these values
3. STRUCTURE.md — page/section map and component tree
4. ANIMATION.md — motion spec, timing tokens, the fog-of-war reveal system
5. CONTENT.md — actual copy to use, not placeholder lorem ipsum

## Stack
- Next.js 14+ (App Router), TypeScript
- Tailwind CSS — all design tokens from DESIGN.md go into `tailwind.config.ts`,
  no ad-hoc hex values in components
- react-three-fiber + drei for the hex-grid hero scene (see ANIMATION.md)
- Framer Motion for scroll-triggered reveals and micro-interactions
- Deploy target: Vercel

```bash
npx create-next-app@latest . --typescript --tailwind --app
npm install three @react-three/fiber @react-three/drei framer-motion
```

## Non-negotiable principles
- **One signature move.** The hex fog-of-war reveal (DESIGN.md, ANIMATION.md)
  is the one bold thing on this page. Every other element stays quiet and
  disciplined around it — no competing animation effects.
- **No overlapping animation triggers.** Only one motion system (GSAP-style
  scroll trigger or Framer Motion `whileInView`) drives a given element at a
  time. Never stack a CSS transition and a JS-driven animation on the same
  property — this was a hard lesson from an earlier project (CloudSpace) where
  overlapping triggers caused visible jank.
- **Content over chrome.** Echo Maze and Territory Wars are real, specific
  projects with real mechanics — the copy and case-study detail should reflect
  that, not generic "innovative solution" portfolio-speak.
- **Accessible by default.** Keyboard focus states visible everywhere,
  `prefers-reduced-motion` swaps the hex-reveal for a plain opacity fade,
  color contrast holds at WCAG AA against the dark background.
- **Mobile is not an afterthought.** The hex-map hero needs a version that
  works on a 375px viewport without becoming a performance problem — see
  STRUCTURE.md for the mobile fallback approach.

## File map (what you're building)
```
app/
  layout.tsx
  page.tsx                 → assembles sections from STRUCTURE.md
  globals.css
components/
  hero/HexMapScene.tsx      → r3f canvas, fog-of-war ping reveal
  hero/HeroCopy.tsx
  projects/ProjectTile.tsx  → hex-shaped project card
  projects/ProjectDetail.tsx→ case-study panel (Echo Maze / Territory Wars)
  about/AboutPanel.tsx
  skills/SkillGrid.tsx
  contact/ContactBlock.tsx
  layout/Nav.tsx
  layout/Footer.tsx
lib/
  tokens.ts                 → exported design tokens, mirrors DESIGN.md
  content.ts                → typed content objects, mirrors CONTENT.md
tailwind.config.ts
```

## Open decisions (flag back to Somi, don't guess)
- Whether to add more projects beyond Echo Maze / Territory Wars before launch
- Whether Territory Wars' case study should link out to a live build/repo or
  stay text+visuals only (hackathon project, may not have a public deploy)
- Domain / hosting details
