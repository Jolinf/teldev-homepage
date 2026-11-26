import type { Metadata } from 'next';
import { Container } from '@/components/container';
import { Section } from '@/components/section';
import { SectionHeader } from '@/components/section-header';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Reveal } from '@/components/reveal';
import { CTABanner } from '@/components/cta-banner';
import { PartnerLogo } from '@/components/partner-logo';
import { EVENTS } from '@/content/initiatives/events';
import { BASH } from '@/content/partners';
import {
  generateMetadata as generateSEOMetadata,
  generateJsonLdGraph,
  serviceSchema,
  breadcrumbSchema,
} from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';

const path = `/work/${EVENTS.slug}`;

export const metadata: Metadata = generateSEOMetadata({
  title: EVENTS.name,
  description: EVENTS.aim,
  path,
});

const breadcrumbs = [
  { label: 'Home', href: '/' },
  { label: 'Work', href: '/work' },
  { label: EVENTS.name },
];

export default function EventsPage() {
  return (
    <>
      <JsonLd
        graph={generateJsonLdGraph([
          serviceSchema({ name: EVENTS.name, description: EVENTS.aim }),
          breadcrumbSchema(breadcrumbs),
        ])}
      />

      {/* Hero */}
      <section className="ds-event-hero">
        <Container className="ds-stack" style={{ gap: '32px' }}>
          <div className="ds-event-hero__copy ds-anim-in">
            <Breadcrumbs items={breadcrumbs} />
            <h1 className="display ds-event-hero__title">{EVENTS.name}</h1>
            <p className="h4">{EVENTS.tagline}</p>
            <p className="lead text-text-muted">{EVENTS.aim}</p>
            <ul className="ds-event-hero__meta">
              <li>
                <Icon name="ticket" size={18} />
                From the first invitation to the last check-in
              </li>
              <li>
                <Icon name="users" size={18} />
                Corporate, private, social, educational and brand events
              </li>
              <li>
                <Icon name="map-pin" size={18} />
                Lagos and beyond
              </li>
              <li>
                <Icon name="check-circle" size={18} />
                {EVENTS.status}
              </li>
            </ul>
            <div className="ds-row ds-wrap" style={{ gap: '12px' }}>
              <Button variant="primary" size="lg" icon="arrow-right" href={EVENTS.enquiryHref}>
                Make an enquiry
              </Button>
              <Button variant="ghost" size="lg" href="#what-we-handle">
                What we handle
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* At a glance */}
      <Section subtle>
        <dl className="ds-event-facts ds-event-facts--4">
          {EVENTS.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* Why */}
      <Section>
        <SectionHeader heading="Why TELDEV Events" lead={EVENTS.whyLead} />
        <div className="ds-detail-cols">
          {EVENTS.why.map((w, i) => (
            <Reveal key={w.title} delay={i * 100} className="ds-card ds-stack" style={{ gap: '10px' }}>
              <h3 className="h5">{w.title}</h3>
              <p className="body text-text-muted">{w.body}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* What we handle */}
      <Section subtle id="what-we-handle">
        <SectionHeader heading="Everything your event needs, handled" lead={EVENTS.pillarsLead} />
        <div className="ds-grid-12">
          {EVENTS.pillars.map((p, i) => (
            <Reveal
              key={p.title}
              delay={(i % 3) * 90}
              className="ds-svc-col ds-card ds-card--onSubtle ds-stack"
              style={{ gap: '12px' }}
            >
              <span className="ds-icon-tile" aria-hidden="true">
                <Icon name={p.icon} size={22} />
              </span>
              <h3 className="h5">{p.title}</h3>
              <p className="body text-text-muted">{p.body}</p>
              <ul className="ds-stack" style={{ gap: '8px', margin: 0, padding: 0, listStyle: 'none' }}>
                {p.items.map((item) => (
                  <li key={item} className="ds-row small text-text-muted" style={{ gap: '8px', alignItems: 'flex-start' }}>
                    <Icon name="check" size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Ticketing partner */}
      <Section>
        <div className="ds-spotlight">
          <Reveal className="ds-spotlight__brand">
            <div className="ds-spotlight__logo">
              <PartnerLogo partner={BASH.logo} height={64} />
            </div>
            <div className="ds-row ds-wrap" style={{ gap: '12px' }}>
              <a href={BASH.url} target="_blank" rel="noopener noreferrer" className="ds-btn ds-btn--secondary ds-btn--md">
                <span>usebash.io</span>
                <Icon name="arrow-up-right" size={18} />
              </a>
              <a href={BASH.instagram} target="_blank" rel="noopener noreferrer" className="ds-btn ds-btn--secondary ds-btn--md">
                <Icon name="instagram" size={18} />
                <span>@usebashapp</span>
              </a>
            </div>
          </Reveal>

          <Reveal delay={120} className="ds-spotlight__copy">
            <h2 className="h2">Ticketing and check-in on Bash</h2>
            <p className="lead text-text-muted">{EVENTS.bashLead}</p>
            <p className="body text-text-muted">{EVENTS.bashBody}</p>
            <ul className="ds-spotlight__features">
              {BASH.features.map((f) => (
                <li key={f.title}>
                  <span className="ds-icon-tile" aria-hidden="true">
                    <Icon name={f.icon} size={20} />
                  </span>
                  <span className="ds-stack" style={{ gap: '4px' }}>
                    <span className="label">{f.title}</span>
                    <span className="body text-text-muted">{f.body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>

      {/* Who it's for */}
      <Section subtle>
        <SectionHeader heading="Events we support" lead={EVENTS.audienceLead} />
        <ul className="ds-tars-stages">
          {EVENTS.audience.map((a, i) => (
            <Reveal
              key={a.title}
              as="li"
              delay={i * 80}
              className="ds-card ds-card--onSubtle ds-stack"
              style={{ gap: '10px' }}
            >
              <span className="ds-icon-tile" aria-hidden="true">
                <Icon name={a.icon} size={20} />
              </span>
              <h3 className="h6">{a.title}</h3>
              <p className="body text-text-muted">{a.body}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* How it works */}
      <Section navy>
        <SectionHeader heading="How it works" />
        <ol className="ds-process">
          {EVENTS.steps.map((s, i) => (
            <Reveal key={s.title} as="li" delay={i * 140} className="ds-process__step">
              <span className="ds-process__num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="h6">{s.title}</h3>
              <p className="body text-text-muted" style={{ marginTop: '6px' }}>
                {s.body}
              </p>
            </Reveal>
          ))}
        </ol>
      </Section>

      {/* FAQ */}
      <Section>
        <div className="ds-stack" style={{ gap: '24px', maxWidth: '760px' }}>
          <h2 className="h3">Questions organisers ask</h2>
          <div className="ds-faq">
            {EVENTS.faq.map((item, i) => (
              <details key={item.q} className="ds-faq__item" open={i === 0}>
                <summary>
                  <span className="ds-faq__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="ds-faq__q">{item.q}</span>
                  <Icon name="chevron-down" size={18} className="ds-faq__chev" />
                </summary>
                <div className="ds-faq__a">
                  <p className="body text-text-muted">{item.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </Section>

      <Section>
        <Reveal>
          <CTABanner
            heading="Make your next event a TELDEV event"
            body="Tell us the date, the venue and roughly how many guests you expect. We'll come back with what your event needs and a quote."
            cta="Make an enquiry"
            href={EVENTS.enquiryHref}
          />
        </Reveal>
      </Section>
    </>
  );
}
