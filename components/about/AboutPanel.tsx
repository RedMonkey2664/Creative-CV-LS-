import { about } from '@/lib/content';
import { Section, SectionHeading } from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import Portrait from './Portrait';

export default function AboutPanel() {
  return (
    <Section id="about" labelledBy="about-heading" className="bg-void-800">
      <SectionHeading id="about-heading" eyebrow="About">
        A game is a system, an interface, and a piece of writing at once.
      </SectionHeading>

      {/* Portrait leads on desktop and the bio sits beside it; on mobile the
          photo stacks above the text so the section still opens on a face. */}
      <div className="grid items-start gap-12 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-20">
        <Reveal>
          <Portrait />
        </Reveal>

        <Reveal delay={0.08} className="max-w-prose space-y-6">
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-body-lg text-paper">
              {paragraph}
            </p>
          ))}
        </Reveal>
      </div>
    </Section>
  );
}
