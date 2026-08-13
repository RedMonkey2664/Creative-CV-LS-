import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Nav from '@/components/layout/Nav';
import Footer from '@/components/layout/Footer';
import ProjectDetail from '@/components/projects/ProjectDetail';
import { projects, projectOrder, type ProjectSlug } from '@/lib/content';

function isSlug(value: string): value is ProjectSlug {
  return (projectOrder as string[]).includes(value);
}

export function generateStaticParams() {
  return projectOrder.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isSlug(slug)) return {};
  const project = projects[slug];
  return {
    title: `${project.title} — Somi`,
    description: project.detailHook,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isSlug(slug)) notFound();

  return (
    <>
      <Nav />
      <main id="main">
        <ProjectDetail project={projects[slug]} />
      </main>
      <Footer />
    </>
  );
}
