import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ServiceHero } from '@/components/page-heroes';
import { Reveal } from '@/components/reveal';
import { Container } from '@/components/container';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { Section } from '@/components/section';
import { SectionHeader } from '@/components/section-header';
import { ProcessSteps } from '@/components/process-steps';
import { CTABanner } from '@/components/cta-banner';
import { SERVICES, SERVICE_DETAILS, type ServiceSlug } from '@/content/services';
import type { IconName } from '@/lib/icons';
import {
  generateMetadata as generateSEOMetadata,
  generateJsonLdGraph,
  serviceSchema,
  breadcrumbSchema,
} from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

function getDetail(slug: string) {
  if (!(slug in SERVICE_DETAILS)) return null;
  return SERVICE_DETAILS[slug as ServiceSlug];
}

/** Page titles for search results: what people type into Google, plus the city. */
const SEARCH_TITLES: Record<ServiceSlug, string> = {
  'helpdesk-support': 'Helpdesk and IT support in Lagos',
  'network-infrastructure': 'Network installation and infrastructure in Lagos',
  'website-development': 'Website and app development in Lagos',
  'cloud-solutions': 'Cloud solutions for businesses in Lagos',
  'it-consulting': 'IT consulting in Lagos',
  'ai-automation': 'AI and business automation in Lagos',
  'event-technology': 'Event technology and ticketing in Lagos',
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const detail = getDetail(slug);
  if (!detail) return {};
  return generateSEOMetadata({
    title: SEARCH_TITLES[slug as ServiceSlug] ?? detail.title,
    description: detail.lead,
    path: `/services/${slug}`,
  });
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const detail = getDetail(slug);
  if (!detail) notFound();
  const nav = SERVICES.find((s) => s.slug === slug)!;

  const blocks: { icon: IconName; title: string; body: string }[] = [
    { icon: 'alert-circle', title: 'The problem', body: detail.problem },
    { icon: 'sparkles', title: 'What we do', body: detail.what },
    { icon: 'check-circle', title: 'Outcomes', body: detail.outcomes },
  ];
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Services', href: '/services' },
    { label: detail.title },
  ];

  return (
    <>
      <JsonLd
        graph={generateJsonLdGraph([
          serviceSchema({ name: detail.title, description: detail.lead }),
          breadcrumbSchema(breadcrumbs),
        ])}
      />
      <ServiceHero
        current={nav.slug}
        breadcrumbs={breadcrumbs}
        icon={nav.icon}
        title={detail.title}
        lead={detail.lead}
        actions={
          <>
            <Button variant="primary" size="lg" icon="arrow-right" href="/contact?type=hire">
              Request a quote
            </Button>
            {nav.more ? (
              <Button variant="ghost" size="lg" href={nav.more.href}>
                {nav.more.label}
              </Button>
            ) : (
              <Button variant="ghost" size="lg" href="#how-we-work">
                See how we work
              </Button>
            )}
          </>
        }
      />

      <section className="ds-section ds-section--subtle">
        <Container>
          <div className="ds-detail-cols">
            {blocks.map((blk, i) => (
              <Reveal
                key={blk.title}
                delay={i * 100}
                className="ds-card ds-card--onSubtle ds-stack"
                style={{ gap: '12px' }}
              >
                <span className="ds-icon-tile">
                  <Icon name={blk.icon} size={22} />
                </span>
                <h2 className="h5">{blk.title}</h2>
                <p className="body text-text-muted">{blk.body}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <Section navy id="how-we-work">
        <SectionHeader heading="Plain steps, no black box" />
        <ProcessSteps />
      </Section>

      <Section>
        <CTABanner
          heading={
            slug === 'event-technology'
              ? 'Planning an event? Make it a TELDEV event.'
              : `Need help with ${detail.title.toLowerCase()}?`
          }
          body="Tell us what's going wrong or what you want to build. We reply within one working day with a plain answer on how we'd approach it."
          cta="Request a quote"
        />
      </Section>
    </>
  );
}
