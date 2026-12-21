import type { Metadata } from 'next';
import { ContactSection } from '@/components/contact-section';
import { generateMetadata as generateSEOMetadata, generateJsonLdGraph, breadcrumbSchema } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';
import { SERVICES } from '@/content/services';

export const metadata: Metadata = generateSEOMetadata({
  title: 'Contact',
  absoluteTitle: 'Contact TELDEV Technologies, Lagos',
  description:
    "Talk to TELDEV Technologies about IT support, websites, cloud or AI. Call or WhatsApp 0708 403 6561, email contact@teldev.org, or send a message. We reply within one working day.",
  path: '/contact',
});

const VALID_TYPES = new Set(['hire', 'partner', 'other']);
const breadcrumbs = [{ label: 'Home', href: '/' }, { label: 'Contact' }];

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ type?: string; service?: string }> }) {
  const { type, service } = await searchParams;
  const defaultService = SERVICES.find((s) => s.slug === service)?.name;
  const defaultEnquiryType = VALID_TYPES.has(type ?? '') ? (type as 'hire' | 'partner' | 'other') : 'hire';

  return (
    <>
      <JsonLd graph={generateJsonLdGraph([breadcrumbSchema(breadcrumbs)])} />
      <ContactSection defaultEnquiryType={defaultEnquiryType} defaultService={defaultService} />
    </>
  );
}
