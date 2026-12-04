import type { Metadata } from 'next';
import Link from 'next/link';
import { Section } from '@/components/section';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { generateMetadata as generateSEOMetadata, generateJsonLdGraph, breadcrumbSchema } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';

export const metadata: Metadata = generateSEOMetadata({
  title: 'Privacy policy',
  description:
    'How TELDEV Technologies Limited collects, uses, shares and protects personal data, and how to use your rights under the Nigeria Data Protection Act 2023.',
  path: '/privacy',
});

const breadcrumbs = [{ label: 'Home', href: '/' }, { label: 'Privacy policy' }];

const LAST_UPDATED = '4 December 2026';
const PRIVACY_EMAIL = 'contact@teldev.org';

export default function PrivacyPage() {
  return (
    <Section>
      <JsonLd graph={generateJsonLdGraph([breadcrumbSchema(breadcrumbs)])} />
      <Breadcrumbs items={breadcrumbs} />
      <div className="ds-prose" style={{ maxWidth: '760px' }}>
        <h1 className="h1">Privacy policy</h1>
        <p className="lead text-text-muted">
          This policy explains what personal data we collect, why we collect it, who we share it with, how long we keep
          it and the rights you have over it. It applies to teldev.org, to the messages you send us, and to the services
          we deliver to clients.
        </p>
        <p className="small text-text-muted">Last updated: {LAST_UPDATED}</p>

        <h2 className="h3">Who we are</h2>
        <p>
          TELDEV Technologies Limited (RC 1881982), Ikeja, Lagos, Nigeria, is the data controller for the personal data
          described in this policy, unless we say otherwise below. We follow the Nigeria Data Protection Act 2023 (NDPA)
          and the guidance of the Nigeria Data Protection Commission (NDPC).
        </p>
        <p>
          For anything about your personal data, email <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a> with
          &ldquo;Privacy&rdquo; in the subject line.
        </p>

        <h2 className="h3">The short version</h2>
        <ul>
          <li>We only collect what you give us through our forms, emails and calls, plus anonymous site statistics.</li>
          <li>We use it to reply to you, deliver the work you ask for, and run and improve this website.</li>
          <li>We do not sell personal data, and we do not use advertising or cross-site tracking cookies.</li>
          <li>Client data we handle while supporting you stays yours. We keep it only as long as we need it to support you.</li>
          <li>You can ask to see, correct or delete your data at any time.</li>
        </ul>

        <h2 className="h3">What we collect and why</h2>

        <h3 className="h4">When you contact us</h3>
        <p>
          Through the <Link href="/contact">contact form</Link>, email, WhatsApp or phone, we receive your name, email
          address or phone number, what you are getting in touch about, and anything you choose to tell us in your
          message.
        </p>
        <ul>
          <li><strong>Why:</strong> to reply, understand what you need, and prepare a quote or proposal.</li>
          <li><strong>Legal basis:</strong> your consent, which you give when you tick the box on the form, and steps you ask us to take before entering a contract.</li>
          <li><strong>How long:</strong> for as long as the conversation is active, then up to 24 months so we have context if you come back. If you become a client, the client rules below apply.</li>
        </ul>

        <h3 className="h4">When you submit a guest post</h3>
        <p>
          Through the <Link href="/blog/write-for-us">guest post form</Link> we receive your name, email address, a short
          bio, an optional profile link, and the article file you upload, including anything inside it.
        </p>
        <ul>
          <li><strong>Why:</strong> to review your article, contact you about edits, and publish it with your byline if we accept it.</li>
          <li><strong>Legal basis:</strong> your consent, which you give when you tick the box on the form.</li>
          <li><strong>How long:</strong> if we publish your article, your name, bio and photo stay on the post for as long as it is live. If we do not publish it, we delete the submission within 6 months of telling you our decision.</li>
        </ul>

        <h3 className="h4">When you are our client</h3>
        <p>
          To deliver support, websites, systems and training, we hold contact details for your team and may handle data
          inside your systems, such as user accounts, emails, files and records.
        </p>
        <ul>
          <li><strong>Why:</strong> to deliver and support the services in our agreement, invoice you, and meet our legal and tax obligations.</li>
          <li><strong>Legal basis:</strong> performance of our contract with you, and our legal obligations.</li>
          <li><strong>Our role:</strong> for data inside your systems, you are the data controller and we process it only on your instructions, as set out in our agreement.</li>
          <li><strong>How long:</strong> only as long as we need it to support you. When the engagement ends we return or delete it, except records we must keep by law, such as invoices.</li>
          <li><strong>AI tools:</strong> where we use AI tools on client data, we use plans that do not train on that data.</li>
        </ul>

        <h3 className="h4">When you browse this website</h3>
        <p>
          We use Vercel Web Analytics and Speed Insights to see which pages are visited and how fast they load. These do
          not use cookies and do not identify you. They give us totals such as page views, referring sites, country,
          device type and browser.
        </p>
        <ul>
          <li><strong>Why:</strong> to understand what is useful on the site and fix what is slow or broken.</li>
          <li><strong>Legal basis:</strong> our legitimate interest in running a working website, which does not override your rights because the data is aggregated and anonymous.</li>
          <li><strong>Server logs:</strong> our host, Vercel, records technical details such as IP address and request time for security and to keep the site running, and keeps them for a short period.</li>
        </ul>

        <h3 className="h4">TARS initiative and school workshops</h3>
        <p>
          We do not collect students&rsquo; personal data through this website. Any data involved in workshops or
          research with schools is handled under a separate agreement with each school, and we do not name students
          in our promotional material.
        </p>

        <h2 className="h3">Cookies and browser storage</h2>
        <p>We do not use advertising, profiling or cross-site tracking cookies. This site stores only:</p>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Purpose</th>
              <th>How long</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>theme</td>
              <td>Browser storage</td>
              <td>Remembers whether you chose light or dark mode</td>
              <td>Until you clear it</td>
            </tr>
            <tr>
              <td>teldev_admin</td>
              <td>Cookie</td>
              <td>Keeps TELDEV staff signed in to the site admin. Visitors never receive it.</td>
              <td>12 hours</td>
            </tr>
          </tbody>
        </table>
        <p>Both are needed for the site to work as you would expect, so they do not need a consent banner.</p>

        <h2 className="h3">Who we share data with</h2>
        <p>We never sell personal data. We share it only with:</p>
        <ul>
          <li><strong>Microsoft</strong> (Microsoft 365), which hosts our email. Form submissions are delivered to our inbox through it.</li>
          <li><strong>Vercel</strong>, which hosts this website and provides the anonymous analytics described above.</li>
          <li><strong>GitHub</strong>, which stores the website&rsquo;s content, including published blog posts and guest author bylines.</li>
          <li><strong>Subcontractors</strong> we bring in to deliver part of a client project, only where you have agreed and under written confidentiality terms.</li>
          <li><strong>Professional advisers and authorities</strong>, such as our accountants and lawyers, or a regulator, court or law enforcement body when the law requires it.</li>
        </ul>

        <h2 className="h3">Transfers outside Nigeria</h2>
        <p>
          Microsoft, Vercel and GitHub may store or process data outside Nigeria, including in the United States and the
          European Union. We rely on the data protection terms these providers offer, which commit them to protect
          personal data to a standard comparable to the NDPA, and on the other grounds the NDPA allows for cross-border
          transfers.
        </p>

        <h2 className="h3">How we protect your data</h2>
        <ul>
          <li>The site is served only over encrypted connections (HTTPS).</li>
          <li>Access to our email, systems and client environments is limited to the people who need it and protected with multi-factor authentication.</li>
          <li>We sign confidentiality agreements with clients where needed or requested.</li>
          <li>If a breach puts your rights at risk, we will report it to the NDPC within 72 hours of becoming aware of it, and tell you without delay where the risk to you is high.</li>
        </ul>

        <h2 className="h3">Your rights</h2>
        <p>Under the NDPA you have the right to:</p>
        <ul>
          <li>be told how your data is used, which is what this policy is for;</li>
          <li>get a copy of the personal data we hold about you;</li>
          <li>have inaccurate or incomplete data corrected;</li>
          <li>have your data deleted when we no longer need it or have no lawful basis to keep it;</li>
          <li>ask us to restrict or stop processing your data;</li>
          <li>receive your data in a commonly used format, or have it sent to another provider;</li>
          <li>withdraw your consent at any time, without affecting what we did before you withdrew it;</li>
          <li>not be subject to a decision based solely on automated processing that significantly affects you;</li>
          <li>complain to the Nigeria Data Protection Commission.</li>
        </ul>
        <p>
          To use any of these rights, email <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>. It is free. We may
          ask you to confirm your identity before acting, and we will respond within 30 days.
        </p>

        <h2 className="h3">Children</h2>
        <p>
          This website is not aimed at people under 18, and we do not knowingly collect their personal data through it.
          If you believe a child has sent us personal data, contact us and we will delete it.
        </p>

        <h2 className="h3">Other websites</h2>
        <p>
          Our pages link to other sites, such as our social media profiles, partners and the sources in our blog posts.
          Their own privacy policies apply once you leave teldev.org.
        </p>

        <h2 className="h3">Changes to this policy</h2>
        <p>
          We will update this page when the way we handle data changes, and change the date at the top. If a change
          significantly affects how we use data you have already given us, we will tell you directly where we can.
        </p>

        <h2 className="h3">Contact and complaints</h2>
        <p>
          Questions or concerns: <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>. If you are not satisfied with
          our response, you can complain to the{' '}
          <a href="https://ndpc.gov.ng" target="_blank" rel="noopener noreferrer">
            Nigeria Data Protection Commission
          </a>
          .
        </p>
      </div>
    </Section>
  );
}
