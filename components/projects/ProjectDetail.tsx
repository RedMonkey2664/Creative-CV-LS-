import Link from 'next/link';
import type { Project } from '@/lib/content';
import Reveal from '@/components/ui/Reveal';
import KeyVisual from './KeyVisual';

/**
 * Case-study panel. Calm and high-legibility — the fog motif does not follow
 * you in here (DESIGN.md § Layout concept). This is the only place a project's
 * own accent colour appears.
 */
const ACCENT = {
  'echo-violet': {
    text: 'text-echo-violet',
    border: 'border-echo-violet',
  },
  'hex-cyan': {
    text: 'text-hex-cyan',
    border: 'border-hex-cyan',
  },
} as const;

export default function ProjectDetail({ project }: { project: Project }) {
  const accent = ACCENT[project.accent];

  return (
    <article>
      {/* Header */}
      <header className="border-b border-fog-grey/25 bg-void-800 px-gutter pb-16 pt-36 sm:px-gutter-lg md:pb-20 md:pt-44">
        <div className="mx-auto max-w-content">
          <Link
            href="/#work"
            className="mono-label text-fog-grey-text transition-colors duration-micro-hover ease-out hover:text-paper"
          >
            ← Work
          </Link>

          <h1 className="mt-8 font-display text-display-xl text-paper">{project.title}</h1>
          <p className="mt-6 max-w-prose text-body-lg text-paper">{project.detailHook}</p>

          <dl className="mt-12 flex flex-wrap gap-x-14 gap-y-6">
            {project.stats.map((stat) => (
              <div key={stat.label}>
                <dt className="mono-label text-fog-grey-text">{stat.label}</dt>
                <dd className="mt-2 text-body text-paper">{stat.value}</dd>
              </div>
            ))}
            {/* CONTENT GAP — role, timeframe and tools per CONTENT.md. Shown
                rather than hidden so the gap stays visible while Somi drafts. */}
            <div>
              <dt className="mono-label text-fog-grey-text">Role · Tools</dt>
              <dd className="mt-2 text-body italic text-fog-grey-text">To be added</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="mx-auto max-w-content px-gutter py-section-sm sm:px-gutter-lg md:py-section">
        <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-20">
          <div className="space-y-16">
            {/* The mechanic is the pitch — it leads, at display size. The
                accent marks the label only: a seven-line paragraph set in
                hex-cyan is loud and harder to read, and spends the project's
                one colour on the largest block on the page. */}
            <Reveal as="section" className="max-w-prose">
              <h2 className={`mono-label mb-5 ${accent.text}`}>The mechanic</h2>
              <p className="font-display text-display-md text-paper">{project.mechanic}</p>
            </Reveal>

            <Reveal as="section" className="max-w-prose">
              <h2 className="mono-label mb-5 text-fog-grey-text">The design problem</h2>
              <p className="text-body-lg text-paper">{project.problem}</p>
            </Reveal>

            {project.aside ? (
              <Reveal
                as="section"
                className={`max-w-prose border-l-2 pl-6 ${accent.border}`}
              >
                <h2 className="mb-4 font-display text-display-md text-paper">
                  {project.aside.title}
                </h2>
                <p className="text-body text-paper">{project.aside.body}</p>
              </Reveal>
            ) : null}

            <section>
              <Reveal>
                <h2 className="mono-label mb-8 text-fog-grey-text">Key decisions</h2>
              </Reveal>
              <ul className="space-y-10">
                {project.decisions.map((decision, i) => (
                  <Reveal as="li" key={decision.title} delay={i * 0.06} className="max-w-prose">
                    <h3 className="font-display text-display-md text-paper">
                      {decision.title}
                    </h3>
                    <p className="mt-3 text-body text-paper">{decision.body}</p>
                  </Reveal>
                ))}
              </ul>
            </section>
          </div>

          {/* Visual slots — Somi supplies the assets. The mechanic diagram is
              real and stays; the empty frames are honest placeholders. */}
          <Reveal as="section" className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="mono-label mb-6 text-fog-grey-text">Visuals</h2>
            <div className={`mb-6 rounded-sm bg-void-800 p-8 ${accent.text}`}>
              <KeyVisual slug={project.slug} />
            </div>
            <ul className="space-y-3">
              {project.visualSlots.map((slot) => (
                <li
                  key={slot.caption}
                  className="flex items-center justify-between border border-dashed border-fog-grey/40 px-4 py-4"
                >
                  <span className="text-body text-fog-grey-text">{slot.caption}</span>
                  <span className="mono-label text-fog-grey-text">Pending</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal className="mt-section-sm border-t border-fog-grey/25 pt-10">
          <Link
            href="/#work"
            className="mono-label text-fog-grey-text transition-colors duration-micro-hover ease-out hover:text-paper"
          >
            ← Back to work
          </Link>
        </Reveal>
      </div>
    </article>
  );
}
