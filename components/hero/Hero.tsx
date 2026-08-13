import HeroCopy from './HeroCopy';
import HexMapScene from './HexMapSceneLoader';
import HeroFrame from './HeroFrame';

export default function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-void-900 pt-24"
    >
      <HexMapScene />

      {/* DESIGN.md requires the headline to stay legible regardless of reveal
          state; a ping directly behind the text would otherwise fight it. */}
      <div className="hero-scrim pointer-events-none absolute inset-0" aria-hidden="true" />

      <HeroCopy />
      <HeroFrame />
    </section>
  );
}
