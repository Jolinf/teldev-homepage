import type { Metadata } from 'next';

/**
 * SEO helpers, patterned after the `lib/seo/metadata.ts` module in the usebash.io
 * codebase (same author's other Next.js project): one `generateMetadata()` call per
 * page instead of a hand-rolled `Metadata` object, and a `generateJsonLdGraph()` that
 * combines every schema a page needs into a single `<script type="application/ld+json">`
 * instead of one tag per schema.
 */

export const SITE_NAME = 'TELDEV Technologies';
export const SITE_URL = 'https://www.teldev.org';
const DEFAULT_OG_IMAGE = '/opengraph-image';

const isProduction = process.env.NODE_ENV === 'production';

export interface SEOConfig {
  title: string;
  /**
   * Full title to use as-is, without the "· TELDEV Technologies" template. Needed on the
   * home page (the root layout's template doesn't apply to its own page) and wherever the
   * page title should carry search words like the service and "Lagos".
   */
  absoluteTitle?: string;
  description: string;
  path: string;
  keywords?: string[];
  noindex?: boolean;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
}

/**
 * Full production SEO; disallows crawling outside production so staging never gets
 * indexed. `title` is the page's short title (e.g. "Services"); the `<title>` tag
 * itself picks up the root layout's `%s · TELDEV Technologies` template automatically,
 * but Open Graph/Twitter cards don't inherit that template, so this spells the full
 * title out for them explicitly.
 */
export function generateMetadata(config: SEOConfig): Metadata {
  const {
    title,
    absoluteTitle,
    description,
    path,
    keywords = [],
    noindex = false,
    image,
    imageAlt,
    type = 'website',
    publishedTime,
  } = config;

  const canonical = `${SITE_URL}${path}`;
  const shouldIndex = isProduction && !noindex;
  const fullTitle = absoluteTitle ?? (title === SITE_NAME ? title : `${title} · ${SITE_NAME}`);
  const ogImage = {
    url: image ?? DEFAULT_OG_IMAGE,
    alt: imageAlt ?? fullTitle,
    width: 1200,
    height: 630,
  };

  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    keywords: keywords.length ? keywords : undefined,
    robots: shouldIndex ? 'index, follow' : 'noindex, nofollow',
    alternates: { canonical },
    openGraph: {
      type,
      locale: 'en_GB',
      url: canonical,
      title: fullTitle,
      description,
      siteName: SITE_NAME,
      images: [ogImage],
      ...(type === 'article' && { publishedTime }),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogImage.url],
    },
  };
}

type SchemaType = 'ProfessionalService' | 'Service' | 'Article' | 'BreadcrumbList' | 'Event' | 'FAQPage';

export function generateStructuredData(type: SchemaType, data: Record<string, unknown>): object {
  return { '@context': 'https://schema.org', '@type': type, ...data };
}

export function organizationSchema() {
  return generateStructuredData('ProfessionalService', {
    name: SITE_NAME,
    description:
      'Helpdesk support, network infrastructure, application and website development, cloud solutions, IT consulting and AI & automation for individuals, businesses and communities in Nigeria.',
    url: SITE_URL,
    email: 'contact@teldev.org',
    telephone: ['+2347084036561', '+2349037562951'],
    foundingDate: '2021',
    sameAs: [
      'https://www.linkedin.com/company/teldev-ng/',
      'https://www.instagram.com/teldev_ltd/',
      'https://github.com/TelDev-LTD',
    ],
    address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' },
  });
}

export function serviceSchema({ name, description }: { name: string; description: string }) {
  return generateStructuredData('Service', {
    serviceType: name,
    description,
    provider: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    areaServed: 'NG',
  });
}

export function articleSchema({
  title,
  description,
  publishedTime,
  url,
  image,
  author,
  authorRole,
}: {
  title: string;
  description: string;
  publishedTime: string;
  url?: string;
  image?: string;
  author?: string;
  authorRole?: string;
}) {
  // Named people get credited as people (Google weighs who wrote a post); otherwise the company.
  const byPerson = author && author !== SITE_NAME;
  return generateStructuredData('Article', {
    headline: title,
    description,
    datePublished: publishedTime,
    ...(url && { url, mainEntityOfPage: url }),
    ...(image && { image: image.startsWith('http') ? image : `${SITE_URL}${image}` }),
    author: byPerson
      ? { '@type': 'Person', name: author, ...(authorRole && { jobTitle: authorRole }) }
      : { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/apple-icon` },
  });
}

export function breadcrumbSchema(items: { label: string; href?: string }[]) {
  return generateStructuredData('BreadcrumbList', {
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      item: item.href ? `${SITE_URL}${item.href}` : undefined,
    })),
  });
}

export function faqSchema(items: { q: string; a: string }[]) {
  return generateStructuredData('FAQPage', {
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  });
}

/** Combines multiple schemas into one `@graph` script tag per page. */
export function generateJsonLdGraph(schemas: object[]): object {
  return {
    '@context': 'https://schema.org',
    '@graph': schemas.map((schema) => {
      const copy = { ...(schema as Record<string, unknown>) };
      delete copy['@context'];
      return copy;
    }),
  };
}
