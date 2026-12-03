import type { Metadata } from 'next';
import { Section } from '@/components/section';
import { TitleHero } from '@/components/page-heroes';
import { Icon } from '@/components/ui/icon';
import { CTABanner } from '@/components/cta-banner';
import { Reveal } from '@/components/reveal';
import { JsonLd } from '@/components/json-ld';
import { InlineLinks, stripLinks } from '@/components/inline-links';
import { FAQ_GROUPS } from '@/content/support';
import {
  generateMetadata as generateSEOMetadata,
  generateJsonLdGraph,
  breadcrumbSchema,
  faqSchema,
} from '@/lib/seo';

export const metadata: Metadata = generateSEOMetadata({
  title: 'FAQ',
  description:
    'Answers about working with TELDEV: pricing, deposits, support hours, response times, who owns what we build, and how we handle your data.',
  path: '/faq',
});

const breadcrumbs = [{ label: 'Home', href: '/' }, { label: 'FAQ' }];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export default function FaqPage() {
  const all = FAQ_GROUPS.flatMap((g) => g.items);
  return (
    <>
      <JsonLd
        graph={generateJsonLdGraph([
          faqSchema(all.map((i) => ({ q: i.q, a: stripLinks(i.a) }))),
          breadcrumbSchema(breadcrumbs),
        ])}
      />

      <TitleHero
        breadcrumbs={breadcrumbs}
        title="Questions, answered plainly"
        lead="How we work, what it costs, how fast we respond and what happens to your data. Can't find your question? Ask us."
      />

      <Section>
        <div className="ds-faq-layout">
          <nav aria-label="FAQ topics" className="ds-faq-nav">
            <ul>
              {FAQ_GROUPS.map((g) => (
                <li key={g.title}>
                  <a href={`#${slug(g.title)}`}>{g.title}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ds-stack" style={{ gap: '48px' }}>
            {FAQ_GROUPS.map((g) => (
              <section key={g.title} id={slug(g.title)} className="ds-stack ds-faq-group" style={{ gap: '16px' }}>
                <h2 className="h3">{g.title}</h2>
                <div className="ds-faq">
                  {g.items.map((item) => (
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
              </section>
            ))}
          </div>
        </div>
      </Section>

      <Section>
        <Reveal>
          <CTABanner
            heading="Still have a question?"
            body="Tell us what you're trying to do. We reply within one working day."
            cta="Ask us"
            href="/contact?type=other"
          />
        </Reveal>
      </Section>
    </>
  );
}
