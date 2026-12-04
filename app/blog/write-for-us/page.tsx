import type { Metadata } from 'next';
import { Section } from '@/components/section';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { GuestPostForm } from '@/components/guest-post-form';
import { JsonLd } from '@/components/json-ld';
import { generateMetadata as generateSEOMetadata, generateJsonLdGraph, breadcrumbSchema } from '@/lib/seo';

export const metadata: Metadata = generateSEOMetadata({
  title: 'Write for the TELDEV blog',
  description:
    'Share what you have learned using technology, AI and automation in Nigerian businesses, schools and everyday life. Read the guidelines and submit your article.',
  path: '/blog/write-for-us',
});

const breadcrumbs = [
  { label: 'Home', href: '/' },
  { label: 'Blog', href: '/blog' },
  { label: 'Write for us' },
];

export default function WriteForUsPage() {
  return (
    <Section>
      <JsonLd graph={generateJsonLdGraph([breadcrumbSchema(breadcrumbs)])} />
      <Breadcrumbs items={breadcrumbs} />
      <div className="ds-prose" style={{ maxWidth: '760px' }}>
        <h1 className="h1">Write for the TELDEV blog</h1>
        <p className="lead text-text-muted">
          Have you made technology work somewhere it usually doesn&rsquo;t? We publish practical, first-hand articles
          from people using technology, AI and automation in businesses, schools and everyday life, starting in Nigeria.
        </p>

        <h2 className="h3">What we are looking for</h2>
        <ul>
          <li>Lessons from something you built, fixed, moved, automated or taught, with what worked and what didn&rsquo;t.</li>
          <li>Clear explanations of a tool, idea or risk that a busy business owner, teacher or student can act on.</li>
          <li>Topics such as cloud and Microsoft 365, cybersecurity, AI in work and education, automation, websites, IT support and digital skills.</li>
        </ul>

        <h2 className="h3">Guidelines</h2>
        <ul>
          <li><strong>Original and unpublished.</strong> Your own work, not published elsewhere, including on your own blog or LinkedIn.</li>
          <li><strong>800 to 2,000 words.</strong> Use headings, short paragraphs and examples. Cite your sources with links.</li>
          <li><strong>Useful, not promotional.</strong> No sales pitches or affiliate links. You get one link to your profile or site in your bio.</li>
          <li><strong>AI is fine as a helper.</strong> The ideas, experience and final wording must be yours, and you must check every fact.</li>
          <li><strong>Images you have the right to use.</strong> Your own photos and screenshots, or images with a licence that allows it. Tell us the source.</li>
        </ul>

        <h2 className="h3">What happens next</h2>
        <ol>
          <li>We read every submission and reply within 10 working days.</li>
          <li>If it is a fit, we may suggest edits for clarity, length and our house style, and send you the final version before it goes live.</li>
          <li>We publish it under your name with your bio, and share it on our social channels.</li>
        </ol>
        <p>
          You keep the copyright to your article. By submitting, you give TELDEV Technologies Limited permission to
          edit, publish and share it on teldev.org and our channels. Guest posts are unpaid. We may decline articles
          that do not fit, and we will tell you either way.
        </p>
      </div>

      <div style={{ marginTop: '48px' }}>
        <GuestPostForm />
      </div>
    </Section>
  );
}
