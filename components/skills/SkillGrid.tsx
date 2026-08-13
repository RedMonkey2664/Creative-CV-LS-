import { toolkit } from '@/lib/content';
import { Section, SectionHeading } from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';

/**
 * Toolkit as a loadout: each skill is a hex-cornered chip that lights on
 * hover, grouped under mono headers.
 *
 * No proficiency bars or percentages — a "Level 4 / 5" on a skill is a number
 * nobody measured, and inventing one on a CV is worse than saying less.
 */
export default function SkillGrid() {
  return (
    <Section id="toolkit" labelledBy="toolkit-heading" className="bg-void-800">
      <SectionHeading id="toolkit-heading" eyebrow="Toolkit">
        What I build with.
      </SectionHeading>

      <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
        {toolkit.map((group, i) => (
          <Reveal key={group.group} delay={i * 0.07} className="border-t border-fog-grey/40 pt-6">
            <h3 className="mono-label mb-6 text-paper">{group.group}</h3>

            {group.items.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    // Hex-cut corners via clip-path so the chips echo the
                    // site's geometry without needing an SVG each.
                    className="group/chip cursor-default bg-void-900 px-4 py-2.5 text-body text-fog-grey-text transition-colors duration-micro-hover ease-out hover:bg-signal-amber hover:text-void-900"
                    style={{
                      clipPath:
                        'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
                    }}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              // CONTENT GAP — renders honestly as an empty state rather than
              // inventing a stack Somya did not name.
              <p className="text-body italic text-fog-grey-text">
                {group.pending} — to be added.
              </p>
            )}
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
