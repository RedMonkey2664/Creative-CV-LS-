import { projectList } from '@/lib/content';
import { Section, SectionHeading } from '@/components/ui/Section';
import ProjectTile from './ProjectTile';

export default function FeaturedWorlds() {
  return (
    <Section id="work" labelledBy="work-heading">
      <SectionHeading id="work-heading" eyebrow="Featured Worlds">
        Two games about revealing what you can’t see.
      </SectionHeading>

      {/* Two up on desktop, full-width stacked on mobile. A third tile drops
          into this grid without a redesign (STRUCTURE.md § 3). */}
      <ul className="grid gap-12 sm:grid-cols-2 sm:gap-8 lg:gap-14">
        {projectList.map((project) => (
          <li key={project.slug}>
            <ProjectTile project={project} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
