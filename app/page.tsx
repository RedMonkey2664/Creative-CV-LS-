import Nav from '@/components/layout/Nav';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/hero/Hero';
import HeroStats from '@/components/hero/HeroStats';
import FeaturedWorlds from '@/components/projects/FeaturedWorlds';
import Trajectory from '@/components/trajectory/Trajectory';
import AboutPanel from '@/components/about/AboutPanel';
import SkillGrid from '@/components/skills/SkillGrid';
import ContactBlock from '@/components/contact/ContactBlock';

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <HeroStats />
        <FeaturedWorlds />
        {/* CV spine: the work first, then the route that produced it. */}
        <Trajectory />
        <AboutPanel />
        <SkillGrid />
        <ContactBlock />
      </main>
      <Footer />
    </>
  );
}
