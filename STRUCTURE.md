# STRUCTURE.md — Site Structure

## Pages
Single-page portfolio (`app/page.tsx`), sections in this order. Each project
also gets its own detail route for a deeper case study, linked from its hex
tile.

```
/                       → home, all sections below
/work/echo-maze         → full case study
/work/territory-wars    → full case study
```

## Sections (home page)

### 1. Nav
Fixed, transparent over the hero, solidifies to `void-800` on scroll.
Items: SOMI (logo/home) · WORK · ABOUT · CONTACT. Mono-label style, numbered
prefix optional only if it reflects something real (section order) — see
DESIGN.md note on not using decorative numbering.

### 2. Hero
Full-viewport. Three.js hex-grid canvas (ANIMATION.md) + headline + one-line
subhead + scroll cue. Headline should say what Somi does, not a generic tagline
— pull exact copy from CONTENT.md.

### 3. Featured Worlds (project index)
Two hex-shaped project tiles (room to add a third later without redesign):
Echo Maze, Territory Wars. Each tile: project name, one-line hook, a small
mono-label stat (e.g. "SEM V · GAME DESIGN OPEN ELECTIVE" / "SHIPATON 2026 ·
48HR HACKATHON"), and a muted background fragment of that project's key visual
(maze sound-ping diagram / hex territory map). Click → project detail route.

### 4. Project detail (per project, own route)
- Header: title, one-line hook, stat row (role, timeframe, tools)
- The core mechanic explained in plain terms (this is a design portfolio —
  the mechanic *is* the pitch)
- Problem/constraint the project was solving
- Key decisions and why (2–4 short call-outs, not a wall of text)
- Visuals: diagrams/screenshots (placeholder slots — Somi supplies images)
- Back-to-work link

### 5. About
Short bio panel — who Somi is as a designer, the throughline across technical
and design work. Pull from CONTENT.md, don't invent claims.

### 6. Toolkit
Grid of skills/tools, grouped (e.g. Design, Engineering, Tools) — not a wall
of undifferentiated badges. Mono-label group headers.

### 7. Contact
Simple: email link, optionally socials. No form unless Somi wants one later
(flagged as open decision in CLAUDE.md).

### 8. Footer
Minimal — name, year, maybe a small unrevealed hex motif echoing the hero at
low opacity.

## Component tree
```
<Nav />
<Hero>
  <HexMapScene />       (r3f canvas)
  <HeroCopy />
</Hero>
<FeaturedWorlds>
  <ProjectTile project="echo-maze" />
  <ProjectTile project="territory-wars" />
</FeaturedWorlds>
<AboutPanel />
<SkillGrid />
<ContactBlock />
<Footer />
```

`/work/[slug]/page.tsx` renders `<ProjectDetail project={slug} />`, sourcing
content from `lib/content.ts`.

## Mobile fallback (hero)
A full interactive Three.js scene driven by cursor movement doesn't translate
to touch. On viewports under ~768px:
- Replace cursor-driven reveal with a scroll-driven one: hexes near the
  current scroll position light up as the user scrolls past the hero.
- Cap the rendered hex count and disable any per-frame post-processing to
  protect performance on mid-range phones.
- Everything else in the layout stacks to a single column; project tiles go
  full-width instead of side-by-side.
