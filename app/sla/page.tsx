import type { Metadata } from 'next';
import { Section } from '@/components/section';
import { SectionHeader } from '@/components/section-header';
import { TitleHero } from '@/components/page-heroes';
import { Icon } from '@/components/ui/icon';
import { TextLink } from '@/components/ui/text-link';
import { Reveal } from '@/components/reveal';
import { CTABanner } from '@/components/cta-banner';
import { JsonLd } from '@/components/json-ld';
import {
  SLA_ROWS,
  SLA_CLOCK,
  SLA_EXCLUSIONS,
  SUPPORT_PHONE,
  SUPPORT_PHONE_HREF,
  SUPPORT_WHATSAPP_HREF,
  SUPPORT_EMAIL,
} from '@/content/support';
import { generateMetadata as generateSEOMetadata, generateJsonLdGraph, breadcrumbSchema } from '@/lib/seo';

export const metadata: Metadata = generateSEOMetadata({
  title: 'Service level agreement',
  description:
    'How fast TELDEV responds to support plan clients: 15 minutes for critical issues, 24/7, and published targets for everything else.',
  path: '/sla',
});

const breadcrumbs = [
  { label: 'Home', href: '/' },
  { label: 'Support plans', href: '/support-plans' },
  { label: 'Service level agreement' },
];

export default function SlaPage() {
  return (
    <>
      <JsonLd graph={generateJsonLdGraph([breadcrumbSchema(breadcrumbs)])} />

      <TitleHero
        breadcrumbs={breadcrumbs}
        title="How fast we respond"
        lead="These are the response times every support plan client gets. A response means a TELDEV engineer has picked up your issue and is working on it. An automatic reply doesn't count."
      />

      {/* Targets */}
      <Section>
        <SectionHeader heading="Response and resolution targets" />
        <div className="ds-compare-wrap">
          <table className="ds-compare ds-compare--sla">
            <thead>
              <tr>
                <th scope="col">Priority</th>
                <th scope="col">What it means</th>
                <th scope="col">We respond within</th>
                <th scope="col">We aim to resolve</th>
              </tr>
            </thead>
            <tbody>
              {SLA_ROWS.map((r) => (
                <tr key={r.priority}>
                  <th scope="row">
                    <span className="ds-row" style={{ gap: '8px' }}>
                      <Icon name={r.icon} size={18} />
                      {r.priority}
                    </span>
                  </th>
                  <td>
                    <span className="body">{r.meaning}</span>
                    <span className="small text-text-muted ds-compare__eg">For example: {r.example}</span>
                  </td>
                  <td>
                    <span className="label">{r.respond}</span>
                  </td>
                  <td>{r.resolve}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small text-text-muted">
          Resolution times are targets, not guarantees. Some fixes depend on parts, suppliers or third parties.
        </p>
      </Section>

      {/* Clock + contact */}
      <Section subtle>
        <div className="ds-sla-split">
          <div className="ds-stack" style={{ gap: '16px' }}>
            <h2 className="h3">How the clock works</h2>
            <ul className="ds-plan__list">
              {SLA_CLOCK.map((c) => (
                <li key={c}>
                  <Icon name="clock" size={16} />
                  <span className="body">{c}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="ds-stack" style={{ gap: '16px' }}>
            <h2 className="h3">How to reach us</h2>
            <Reveal className="ds-card ds-card--onSubtle ds-stack" style={{ gap: '10px' }}>
              <h3 className="h6">Critical issues, 24/7</h3>
              <p className="body text-text-muted">Call or WhatsApp. This line is answered around the clock.</p>
              <div className="ds-row ds-wrap" style={{ gap: '16px' }}>
                <a href={SUPPORT_PHONE_HREF} className="ds-row label" style={{ gap: '8px' }}>
                  <Icon name="phone" size={16} />
                  {SUPPORT_PHONE}
                </a>
                <a
                  href={SUPPORT_WHATSAPP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-row label"
                  style={{ gap: '8px' }}
                >
                  <Icon name="message-circle" size={16} />
                  WhatsApp
                </a>
              </div>
            </Reveal>
            <Reveal delay={100} className="ds-card ds-card--onSubtle ds-stack" style={{ gap: '10px' }}>
              <h3 className="h6">Everything else</h3>
              <p className="body text-text-muted">
                Email us or use the{' '}
                <TextLink href="/contact" inline>
                  contact form
                </TextLink>
                .
              </p>
              <a href={`mailto:${SUPPORT_EMAIL}`} className="ds-row label" style={{ gap: '8px' }}>
                <Icon name="mail" size={16} />
                {SUPPORT_EMAIL}
              </a>
            </Reveal>
          </div>
        </div>
      </Section>

      {/* Exclusions */}
      <Section>
        <div className="ds-stack" style={{ gap: '16px', maxWidth: '760px' }}>
          <h2 className="h3">What this agreement doesn&apos;t cover</h2>
          <ul className="ds-plan__list">
            {SLA_EXCLUSIONS.map((e) => (
              <li key={e}>
                <Icon name="info" size={16} />
                <span className="body">{e}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section>
        <Reveal>
          <CTABanner
            heading="Want these response times for your business?"
            body="Every support plan includes this agreement. See the plans, or book a free 30-minute call."
            cta="See support plans"
            href="/support-plans"
          />
        </Reveal>
      </Section>
    </>
  );
}
