import { stats } from '@/lib/content';
import Reveal from '@/components/ui/Reveal';
import CountUp from '@/components/ui/CountUp';

/**
 * HUD stat bar sitting between the hero and the work index — the character
 * sheet line of a CV, read at a glance before the detail below it.
 *
 * Counts come from the real project data, so they can't drift out of sync with
 * the work on the page.
 */
export default function HeroStats() {
  return (
    <div className="border-y border-fog-grey/25 bg-void-800">
      <div className="mx-auto max-w-content px-gutter py-10 sm:px-gutter-lg">
        <Reveal>
          <dl className="grid grid-cols-3 gap-6 sm:gap-12">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-2">
                <dt className="mono-label order-2 text-fog-grey-text">{stat.label}</dt>
                <dd className="order-1 font-display text-display-lg text-paper">
                  <CountUp value={stat.value} />
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </div>
  );
}
