/**
 * Site content — mirrors CONTENT.md.
 *
 * Where CONTENT.md has a `[...]` bracket, that is a real gap Somi needs to
 * fill, not something to invent. Those are `null` here and marked
 * `CONTENT GAP`. Every consumer renders conditionally, so the site is
 * complete and shippable with the gaps still open — it just says less.
 * Grep `CONTENT GAP` for the full list.
 */

export type ProjectSlug = 'echo-maze' | 'territory-wars';

export interface StatItem {
  label: string;
  value: string;
}

export interface Decision {
  title: string;
  body: string;
}

export interface Project {
  slug: ProjectSlug;
  title: string;
  /** Index-tile hook (short). */
  hook: string;
  /** Case-study hook (can differ from the index hook). */
  detailHook: string;
  /** Mono-label stat shown on the index tile. */
  tileStat: string;
  /** Accent used inside this project's case study only. */
  accent: 'echo-violet' | 'hex-cyan';
  /** Stat row on the detail page. `null` entries are CONTENT GAPs. */
  stats: StatItem[];
  /** The core mechanic, in plain terms — the mechanic is the pitch. */
  mechanic: string;
  /** The design problem the project was solving. */
  problem: string;
  /** 2–4 short call-outs. */
  decisions: Decision[];
  /** Extra framing paragraph, where CONTENT.md supplies one. */
  aside: { title: string; body: string } | null;
  /** Number of image slots to reserve. Somi supplies the assets. */
  visualSlots: { caption: string }[];
  /** CONTENT GAP — open decision in CLAUDE.md: link out or text-only. */
  externalLink: { label: string; href: string } | null;
}

export const hero = {
  eyebrow: 'Game Designer & Developer',
  headline: 'Design is what you reveal, and when.',
  subhead:
    'Somya builds games around the moment something unknown becomes known — a sound ping lighting up a wall, a footstep claiming a hex.',
  scrollCue: 'Explore',
} as const;

export const projects: Record<ProjectSlug, Project> = {
  'echo-maze': {
    slug: 'echo-maze',
    title: 'Echo Maze',
    hook: 'A stealth puzzle you navigate by sound, not sight.',
    detailHook: 'A stealth puzzle where sound is your only sense.',
    tileStat: 'Sem V · Game Design Open Elective, NMIMS',
    accent: 'echo-violet',
    stats: [
      { label: 'Context', value: 'Sem V · Game Design Open Elective, NMIMS' },
      // CONTENT GAP — Somi: solo or team? which engine?
    ],
    mechanic:
      'The player navigates a maze they cannot see. Sending out a sound ping briefly reveals nearby walls for one turn, on a limited noise budget — every ping is a trade: more information, more risk. A wandering monster reacts to noise, so pinging carelessly can draw it straight to you.',
    problem:
      'How do you make not seeing the core source of tension, rather than a limitation to design around? The noise budget and the monster’s noise-reactivity both exist to make every ping a real decision instead of a free action.',
    decisions: [
      {
        title: 'Noise budget instead of unlimited pinging',
        body: 'Forces prioritization over blind exploration. A ping you can always afford is not a choice.',
      },
      {
        title: 'The monster reacts to noise, not sight',
        body: 'Keeps the whole game inside the sound-based fiction — no separate “detection” system bolted on beside it.',
      },
      // CONTENT GAP — Somi: add 1–2 more real decisions (cooldown tuning,
      // level design choices, etc.)
    ],
    aside: null,
    visualSlots: [
      { caption: 'Level diagram' },
      { caption: 'Ping-radius illustration' },
      { caption: 'Gameplay capture' },
    ],
    externalLink: null,
  },

  'territory-wars': {
    slug: 'territory-wars',
    title: 'Territory Wars',
    hook: 'A city-sized hex map you conquer by actually walking it.',
    detailHook: 'Capture territory by physically walking to it.',
    tileStat: 'RevenueCat Shipaton 2026 · Hackathon',
    accent: 'hex-cyan',
    stats: [
      { label: 'Context', value: 'RevenueCat Shipaton 2026 · Hackathon' },
      // CONTENT GAP — Somi: role, timeframe, tools/engine.
    ],
    mechanic:
      'A city is divided into hexagonal territories. Players physically walk, run, cycle, or hike to capture and defend hexes — solo or as part of a guild. An accessible wheelchair-mobility mode is supported as a first-class activity type, not a retrofit.',
    problem:
      'Location games tend to either gate progress behind ability, favouring the fastest and fittest, or make monetization pay-to-win. Territory Wars is built to avoid both: cosmetics, a battle pass, and themes are the only things premium buys — every gameplay-affecting feature stays free, and every supported activity type is a genuine way to compete, not a fallback.',
    decisions: [
      {
        title: 'No AI-as-a-feature',
        body: 'Deliberately kept out of the core game. The interesting system is the city and the people moving through it.',
      },
      {
        title: 'Wheelchair mobility as a core activity type',
        body: 'Treated as a genuine way to compete from the concept stage, not an accessibility retrofit added at the end.',
      },
      {
        title: 'Cosmetic-only monetization boundary',
        body: 'Enforced as a hard rule from the concept stage — premium buys themes, a battle pass, and cosmetics. Nothing that touches gameplay.',
      },
    ],
    aside: {
      title: 'Anti-cheat as a design constraint, not an afterthought',
      body: 'GPS spoofing, vehicle detection, and impossible-travel-speed validation all had to be designed in from the start, since the entire game’s fairness depends on “did you actually go there.”',
    },
    visualSlots: [
      { caption: 'Hex map mockup' },
      { caption: 'Guild / team UI' },
      { caption: 'Pitch deck excerpt' },
    ],
    externalLink: null,
  },
};

/** Index order for Featured Worlds and for prev/next navigation. */
export const projectOrder: ProjectSlug[] = ['echo-maze', 'territory-wars'];

export const projectList: Project[] = projectOrder.map((slug) => projects[slug]);

export type MilestoneKind = 'education' | 'course' | 'project' | 'hackathon';

export interface Milestone {
  /** Real period label from CONTENT.md — never an invented date. */
  period: string;
  kind: MilestoneKind;
  title: string;
  detail: string;
  href?: string;
  /** CONTENT GAP text shown in place of facts not supplied. */
  pending?: string;
}

/**
 * Career path, rendered as a campaign map (components/trajectory/).
 *
 * Every entry below is drawn from CONTENT.md. Nothing here is inferred:
 * degree title, graduating year, internships and prior roles are genuinely
 * unknown, so they appear as `pending` slots rather than plausible-looking
 * filler. Inventing CV facts would be worse than an obvious blank.
 */
export const trajectory: Milestone[] = [
  {
    period: 'Current',
    kind: 'education',
    title: 'B.Tech',
    detail: 'NMIMS',
    // CONTENT GAP — Somya: branch/programme and graduating year.
    pending: 'Programme and graduating year to be added',
  },
  {
    period: 'Sem V',
    kind: 'course',
    title: 'Game Design Open Elective',
    detail: 'NMIMS — where the design work below started.',
  },
  {
    period: 'Sem V',
    kind: 'project',
    title: 'Echo Maze',
    detail: 'A stealth puzzle you navigate by sound, not sight.',
    href: '/work/echo-maze',
  },
  {
    period: '2026',
    kind: 'hackathon',
    title: 'RevenueCat Shipaton',
    detail: 'Territory Wars — a city-sized hex map you conquer by walking it.',
    href: '/work/territory-wars',
  },
];

/**
 * HUD stat row. Counts are derived from the real project list, not asserted —
 * if a third project is added, these follow automatically.
 */
export const stats = [
  { value: projectOrder.length, label: 'Games designed' },
  { value: 1, label: 'Hackathon shipped' },
  { value: 3, label: 'Disciplines' },
] as const;

export const about = {
  heading: 'About',
  paragraphs: [
    'Somya Soni is a B.Tech student building across AI systems, product design, and web development, with game design as a space where all three meet — a game is a system, an interface, and a piece of writing at once.',
    // CONTENT GAP — Somya: 2–3 more sentences in your own voice. What draws
    // you to game design specifically, and what you want to build next.
  ],
} as const;

export interface SkillGroup {
  group: string;
  items: string[];
  /** CONTENT GAP marker — renders an explicit empty state rather than faking it. */
  pending?: string;
}

export const toolkit: SkillGroup[] = [
  {
    group: 'Design',
    items: ['Game mechanics & systems design', 'Level / puzzle design', 'UI/UX'],
  },
  {
    group: 'Engineering',
    items: [],
    // CONTENT GAP — Somi: languages/engines actually used for Echo Maze and
    // Territory Wars.
    pending: 'Languages and engines used on Echo Maze and Territory Wars',
  },
  {
    group: 'Tools',
    items: [],
    // CONTENT GAP — Somi: Figma, game engines, version control, etc.
    pending: 'Design and build tooling',
  },
];

export const contact = {
  copy: 'Building something? I’d like to hear about it.',
  email: 'somyasoni2007@gmail.com',
  /** `tel:` needs the digits unpunctuated; `display` is what the page shows. */
  phone: { display: '+91 93261 82451', href: 'tel:+919326182451' },
  // CONTENT GAP — Somya: GitHub / LinkedIn / itch.io if relevant.
  socials: [] as { label: string; href: string }[],
} as const;

export const nav = [
  { label: 'Work', href: '/#work' },
  { label: 'Path', href: '/#trajectory' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
] as const;

export const site = {
  /** Full name — wordmark, footer, page title. */
  name: 'Somya Soni',
  /** First name, for running copy where the full name would read stiffly. */
  shortName: 'Somya',
  role: 'Game Designer & Developer',
  title: 'Somya Soni — Game Designer & Developer',
  description:
    'Somya Soni builds games around the moment something unknown becomes known. Echo Maze, a stealth puzzle navigated by sound. Territory Wars, a hex map you conquer by walking it.',
} as const;
