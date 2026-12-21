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
import { SERVICE_EXTRAS } from '@/content/service-extras';
import type { IconName } from '@/lib/icons';
import {
  generateMetadata as generateSEOMetadata,
  generateJsonLdGraph,
  serviceSchema,
  breadcrumbSchema,
  faqSchema,
} from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';
import { InlineLinks, stripLinks } from '@/components/inline-links';
import { BlogCard } from '@/components/blog-card';
import { getAllBlogPosts } from '@/lib/content';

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
  const extras = SERVICE_EXTRAS[nav.slug];
  const allPosts = getAllBlogPosts();
  const related = extras.posts
    .map((s) => allPosts.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <>
      <JsonLd
        graph={generateJsonLdGraph([
          serviceSchema({ name: detail.title, description: detail.lead }),
          faqSchema(extras.faqs.map((f) => ({ q: f.q, a: stripLinks(f.a) }))),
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

      <Section>
        <div className="ds-two-col ds-two-col--start">
          <Reveal className="ds-stack" style={{ gap: '20px' }}>
            <h2 className="h3">Who it&rsquo;s for</h2>
            <ul className="ds-plan__list">
              {extras.forWho.map((item) => (
                <li key={item}>
                  <Icon name="arrow-right" size={16} />
                  <span className="body">{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={100} className="ds-stack" style={{ gap: '20px' }}>
            <h2 className="h3">What&rsquo;s included</h2>
            <ul className="ds-plan__list">
              {extras.included.map((item) => (
                <li key={item}>
                  <Icon name="check" size={16} />
                  <span className="body">{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>

      <Section navy id="how-we-work">
        <SectionHeader heading="Plain steps, no black box" />
        <ProcessSteps />
      </Section>

      <Section>
        <SectionHeader
          heading={slug === 'event-technology' ? 'Questions about TELDEV Events' : `Questions about ${detail.title.toLowerCase()}`}
        />
        <div className="ds-faq" style={{ maxWidth: '760px' }}>
          {extras.faqs.map((item) => (
            <details key={item.q} className="ds-faq__item">
              <summary>
                <span className="ds-faq__q">{item.q}</span>
                <Icon name="chevron-down" size={18} className="ds-faq__chev" />
              </summary>
              <div className="ds-faq__a ds-faq__a--flush">
                <p className="body text-text-muted">
                  <InlineLinks text={item.a} />
                </p>
              </div>
            </details>
          ))}
        </div>
        <p className="body text-text-muted" style={{ marginTop: '24px' }}>
          <InlineLinks text="More on pricing, support hours and data in our [FAQ](/faq)." />
        </p>
      </Section>

      {related.length > 0 && (
        <Section subtle>
          <SectionHeader heading="From the blog" />
          <div className="ds-blog-grid">
            {related.map((post, i) => (
              <Reveal key={post.slug} delay={i * 100}>
                <BlogCard
                  href={`/blog/${post.slug}`}
                  category={post.frontmatter.category}
                  title={post.frontmatter.title}
                  excerpt={post.frontmatter.excerpt}
                  date={`${new Date(post.frontmatter.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · ${post.frontmatter.readTime}`}
                  image={post.frontmatter.image}
                />
              </Reveal>
            ))}
          </div>
        </Section>
      )}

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
