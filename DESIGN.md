# DESIGN.md — Design System

## Ground it in the subject
This isn't "a portfolio with a dark theme." The subject is game design — and
specifically Somi's two games, both built around *revealing the unknown
through action*: Echo Maze's sound pings reveal walls for one turn; Territory
Wars reveals map territory by physically walking to it. The portfolio's own
hero interaction should be built from that same idea, not bolted on as a
gimmick: **the site itself is fog-of-war until you explore it.**

## Color — void-and-signal palette
Not the generic near-black + acid-green combo. This is a cold, unlit void with
one warm signal color — the "ping" — standing in for the moment a sound wave
or a footstep lights something up.

| Token | Hex | Role |
|---|---|---|
| `void-900` | `#0B0E1A` | Base background — the unexplored map |
| `void-800` | `#12172A` | Raised surfaces, cards, panel backgrounds |
| `signal-amber` | `#F2A65A` | The ping/reveal accent — used sparingly, this is the one "hot" color on the page |
| `hex-cyan` | `#4FD1C5` | Revealed-territory state (Territory Wars), secondary accent |
| `echo-violet` | `#7C6FE0` | Sound-wave / Echo Maze accent, used only in that project's case study |
| `fog-grey` | `#5A6072` | Unrevealed text, muted labels, disabled states |
| `paper` | `#EDEAE3` | Primary text — warm off-white, not pure white |

Rule: `signal-amber` appears in at most one place per viewport at a time. It's
the ping, not a decoration — if it's everywhere, it stops meaning anything.

## Type
- **Display:** Space Grotesk — geometric, slightly technical, reads like a HUD
  without tipping into full monospace-cliché. Used for headlines, project
  titles, section eyebrows. Weight 500–700 only.
- **Body:** Inter — quiet, high-legibility workhorse for case-study copy and
  about text. Weight 400–500.
- **Data/UI:** JetBrains Mono — used only for small structural labels that are
  genuinely data-like: coordinates on the hex map, project stats (e.g. "48HR
  HACKATHON", "SEM V · OPEN ELECTIVE"), nav item numbers. Not for body copy.

Type scale (rem, 1rem = 16px):
```
display-xl   4.5   /  1.05   weight 700   (hero headline)
display-lg   2.75  /  1.1    weight 600   (section headers)
display-md   1.75  /  1.2    weight 600   (project titles)
body-lg      1.125 /  1.6    weight 400
body         1     /  1.6    weight 400
mono-label   0.8125/  1.4    weight 500   (letter-spacing 0.08em, uppercase)
```

## Layout concept
Hero: full-viewport hex grid rendered in Three.js, dark and mostly unrevealed.
As the cursor moves (desktop) or the user scrolls (mobile fallback, see
STRUCTURE.md), nearby hexes light up in `signal-amber`, briefly revealing
fragments of project artwork/wireframes underneath before fading back to void.
Headline text sits on top, always legible regardless of reveal state.

```
┌─────────────────────────────────────────┐
│  NAV: SOMI · WORK · ABOUT · CONTACT      │
├─────────────────────────────────────────┤
│                                           │
│     [ hex-grid canvas, mostly dark ]     │
│     GAME DESIGNER & DEVELOPER            │
│     <headline, on top of the fog>        │
│                                           │
├─────────────────────────────────────────┤
│  FEATURED WORLDS                         │
│  ┌──────────┐   ┌──────────┐             │
│  │ hex tile │   │ hex tile │  ← project  │
│  │ Echo Maze│   │ Territory│    cards as │
│  └──────────┘   │  Wars    │    hexagons │
│                  └──────────┘             │
├─────────────────────────────────────────┤
│  ABOUT · TOOLKIT · CONTACT (see          │
│  STRUCTURE.md for full section spec)     │
└─────────────────────────────────────────┘
```

Below the hero, the fog motif recedes — project detail and about sections are
calm, high-legibility panels on flat `void-800`. The signature stays in the
hero and in small reveal-on-scroll moments (ANIMATION.md); it does not repeat
itself into a full-page gimmick.

## Signature element
**The fog-of-war ping.** One interaction, reused sparingly: hover/scroll
reveals what's nearby, then it fades back to unknown. It appears in the hero
at full strength, and in a quieter form as project tiles resolve into focus
on scroll. Nowhere else. That restraint *is* the design — a page that pinged
on every hover would read as noise, not signal, and would undercut the whole
metaphor.

## Accessibility floor
- Contrast: `paper` on `void-900` and `void-800` both clear WCAG AA for body text.
- Focus states: 2px `signal-amber` outline, offset 2px, on every interactive element.
- `prefers-reduced-motion`: hex reveal becomes a static, evenly-lit low-opacity
  grid — no motion, same information.
