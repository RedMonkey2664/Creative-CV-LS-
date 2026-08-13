import { contact } from '@/lib/content';
import { Section } from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';

export default function ContactBlock() {
  return (
    <Section id="contact" labelledBy="contact-heading" className="bg-void-800">
      <Reveal className="max-w-prose">
        <p className="mono-label mb-4 text-fog-grey-text">Contact</p>
        <h2 id="contact-heading" className="font-display text-display-lg text-paper">
          {contact.copy}
        </h2>

        <dl className="mt-12 space-y-8">
          <div>
            <dt className="mono-label mb-3 text-fog-grey-text">Email</dt>
            <dd>
              <a
                href={`mailto:${contact.email}`}
                className="font-display text-display-md text-signal-amber underline decoration-1 underline-offset-8 transition-colors duration-micro-hover ease-out hover:text-paper"
              >
                {contact.email}
              </a>
            </dd>
          </div>

          <div>
            <dt className="mono-label mb-3 text-fog-grey-text">Phone</dt>
            <dd>
              {/* Paper, not amber: signal-amber is allowed one appearance per
                  viewport and the email link already spends it here. */}
              <a
                href={contact.phone.href}
                className="font-display text-display-md text-paper underline decoration-1 underline-offset-8 transition-colors duration-micro-hover ease-out hover:text-signal-amber"
              >
                {contact.phone.display}
              </a>
            </dd>
          </div>
        </dl>

        {contact.socials.length > 0 ? (
          <ul className="mt-8 flex flex-wrap gap-6">
            {contact.socials.map((social) => (
              <li key={social.href}>
                <a
                  href={social.href}
                  className="mono-label text-fog-grey-text transition-colors duration-micro-hover ease-out hover:text-paper"
                  rel="noreferrer noopener"
                  target="_blank"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </Reveal>
    </Section>
  );
}
