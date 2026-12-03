import type { Metadata } from 'next';
import { Section } from '@/components/section';
import { SectionHeader } from '@/components/section-header';
import { TitleHero } from '@/components/page-heroes';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { TextLink } from '@/components/ui/text-link';
import { Reveal } from '@/components/reveal';
import { CTABanner } from '@/components/cta-banner';
import { JsonLd } from '@/components/json-ld';
import {
  PLANS,
  PLAN_FEATURES,
  NOT_INCLUDED,
  PLAN_STEPS,
  PLAN_TERMS,
  PRICES_VALID_UNTIL,
} from '@/content/support';
import {
  generateMetadata as generateSEOMetadata,
  generateJsonLdGraph,
  serviceSchema,
  breadcrumbSchema,
} from '@/lib/seo';

const description =
  'Managed IT support for Nigerian businesses on one fixed monthly or quarterly fee. Three plans by team size, with published response times.';

export const metadata: Metadata = generateSEOMetadata({
  title: 'Support plans',
  description,
  path: '/support-plans',
});

const breadcrumbs = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'Support plans' },
];

const enquiryHref = '/contact?type=hire&service=helpdesk-support';

function Cell({ value }: { value: boolean | string }) {
  if (value === true)
    return (
      <span className="ds-compare__yes">
        <Icon name="check" size={18} />
        <span className="ds-sr-only">Included</span>
      </span>
    );
  if (value === false)
    return (
      <span className="ds-compare__no">
        <span aria-hidden="true">&ndash;</span>
        <span className="ds-sr-only">Not included</span>
      </span>
    );
  return <span className="label">{value}</span>;
}

export default function SupportPlansPage() {
  return (
    <>
      <JsonLd
        graph={generateJsonLdGraph([
          serviceSchema({ name: 'Managed IT support plans', description }),
          breadcrumbSchema(breadcrumbs),
        ])}
      />

      <TitleHero
        breadcrumbs={breadcrumbs}
        title="Support plans"
        lead="One fixed fee, and your IT stays looked after. Pick the plan that fits the size of your team. Every plan covers your staff, devices and business accounts, and comes with published response times."
      />

      {/* Plans */}
      <Section>
        <div className="ds-plans">
          {PLANS.map((p, i) => (
            <Reveal
              key={p.id}
              delay={i * 100}
              className={`ds-card ds-plan ${p.featured ? 'ds-plan--featured' : ''}`}
            >
              <div className="ds-stack" style={{ gap: '6px' }}>
                <h2 className="h4">{p.name}</h2>
                <p className="body text-text-muted">{p.team}</p>
              </div>
              <div className="ds-plan__price">
                {p.from && <span className="small text-text-muted">From</span>}
                <span className="ds-plan__amount">{p.monthly}</span>
                <span className="small text-text-muted">a month</span>
              </div>
              <p className="small text-text-muted">
                or {p.from ? 'from ' : ''}
                {p.quarterly} a quarter (save 10%)
              </p>
              <p className="body">{p.bestFor}</p>
              <ul className="ds-plan__list">
                {p.highlights.map((h) => (
                  <li key={h}>
                    <Icon name="check" size={16} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <Button
                variant={p.featured ? 'primary' : 'secondary'}
                size="md"
                href={enquiryHref}
                className="ds-plan__cta"
              >
                Book a free call
              </Button>
            </Reveal>
          ))}
        </div>
        <p className="small text-text-muted">
          More than 50 staff, or several offices? We&apos;ll scope a plan for you. All prices exclude VAT (7.5%)
          and are valid until {PRICES_VALID_UNTIL}.
        </p>
      </Section>

      {/* Comparison */}
      <Section subtle>
        <SectionHeader heading="What each plan includes" />
        <div className="ds-compare-wrap">
          <table className="ds-compare">
            <thead>
              <tr>
                <th scope="col">
                  <span className="ds-sr-only">Feature</span>
                </th>
                {PLANS.map((p) => (
                  <th key={p.id} scope="col">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PLAN_FEATURES.map((f) => (
                <tr key={f.label}>
                  <th scope="row">{f.label}</th>
                  {f.values.map((v, i) => (
                    <td key={PLANS[i]?.id ?? i}>
                      <Cell value={v} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="body text-text-muted">
          Every plan comes with our{' '}
          <TextLink href="/sla" inline>
            service level agreement
          </TextLink>
          : 15 minutes to respond to a critical issue, at any hour.
        </p>
      </Section>

      {/* Not included */}
      <Section>
        <SectionHeader heading="Not included, quoted separately" lead="So there are no surprises on your invoice." />
        <div className="ds-detail-cols ds-detail-cols--4">
          {NOT_INCLUDED.map((n, i) => (
            <Reveal key={n.title} delay={i * 80} className="ds-card ds-stack" style={{ gap: '8px' }}>
              <h3 className="h6">{n.title}</h3>
              <p className="body text-text-muted">{n.body}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* How it starts */}
      <Section navy>
        <SectionHeader heading="How it starts" />
        <ol className="ds-process ds-process--3">
          {PLAN_STEPS.map((s, i) => (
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

      {/* Terms */}
      <Section>
        <div className="ds-stack" style={{ gap: '16px', maxWidth: '760px' }}>
          <h2 className="h3">Terms</h2>
          <ul className="ds-plan__list">
            {PLAN_TERMS.map((t) => (
              <li key={t}>
                <Icon name="check" size={16} />
                <span className="body">{t}</span>
              </li>
            ))}
          </ul>
          <p className="body text-text-muted">
            Questions about how this works?{' '}
            <TextLink href="/faq" inline>
              Read the FAQ
            </TextLink>
            .
          </p>
        </div>
      </Section>

      <Section>
        <Reveal>
          <CTABanner
            heading="Not sure which plan fits?"
            body="Book a free 30-minute call. We'll look at your team and your setup and recommend a plan."
            cta="Book a free call"
            href={enquiryHref}
          />
        </Reveal>
      </Section>
    </>
  );
}
