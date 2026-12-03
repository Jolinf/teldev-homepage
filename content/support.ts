import type { IconName } from '@/lib/icons';

/**
 * Support plans, the service level agreement and the site-wide FAQ.
 * Prices exclude VAT. Review PRICES_VALID_UNTIL whenever the prices change.
 * Answers may use [label](/href) for inline links; see components/inline-links.tsx.
 */

export const PRICES_VALID_UNTIL = '30 June 2027';
export const OUT_OF_HOURS_RATE = '₦10,000';
export const SUPPORT_PHONE = '+234 708 403 6561';
export const SUPPORT_PHONE_HREF = 'tel:+2347084036561';
export const SUPPORT_WHATSAPP_HREF = 'https://wa.me/2347084036561';
export const SUPPORT_EMAIL = 'support@teldev.org';

export interface Plan {
  id: 'essentials' | 'business' | 'scale';
  name: string;
  team: string;
  monthly: string;
  quarterly: string;
  from?: boolean;
  bestFor: string;
  highlights: string[];
  featured?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: 'essentials',
    name: 'Essentials',
    team: 'Up to 10 staff',
    monthly: '₦300,000',
    quarterly: '₦810,000',
    bestFor: 'Small offices and studios.',
    highlights: ['Remote helpdesk in working hours', '1 planned on-site visit a month', 'Monthly support report'],
  },
  {
    id: 'business',
    name: 'Business',
    team: '11 to 25 staff',
    monthly: '₦500,000',
    quarterly: '₦1,350,000',
    bestFor: 'Growing teams with more devices and a network to look after.',
    highlights: ['Everything in Essentials', '2 planned on-site visits a month', 'Network and Wi-Fi monitoring', 'Quarterly IT review'],
    featured: true,
  },
  {
    id: 'scale',
    name: 'Scale',
    team: '26 to 50 staff',
    monthly: '₦900,000',
    quarterly: '₦2,430,000',
    from: true,
    bestFor: 'Multi-team offices that need someone on site every week.',
    highlights: ['Everything in Business', 'Weekly on-site visits', 'A named engineer', 'Yearly IT roadmap and budget plan'],
  },
];

/** true = included; a string = included, with that detail; false = not included. */
export const PLAN_FEATURES: { label: string; values: [boolean | string, boolean | string, boolean | string] }[] = [
  { label: 'Remote helpdesk, Monday to Friday, 8am to 6pm', values: [true, true, true] },
  { label: 'Microsoft 365 or Google Workspace administration', values: [true, true, true] },
  { label: 'New starters and leavers set up and closed off', values: [true, true, true] },
  { label: 'Security basics: multi-factor sign-in, updates, antivirus checks', values: [true, true, true] },
  { label: 'Backup monitoring', values: [true, true, true] },
  { label: 'Monthly support report', values: [true, true, true] },
  { label: 'Planned on-site visits (Lagos)', values: ['1 a month', '2 a month', 'Weekly'] },
  { label: 'Network and Wi-Fi monitoring', values: [false, true, true] },
  { label: 'Quarterly IT review and recommendations', values: [false, true, true] },
  { label: 'Named engineer', values: [false, false, true] },
  { label: 'Yearly IT roadmap and budget plan', values: [false, false, true] },
];

export const NOT_INCLUDED: { title: string; body: string }[] = [
  { title: 'Hardware and software licences', body: 'We can supply them, and each item is quoted separately.' },
  { title: 'Projects', body: 'New websites, apps, office moves, migrations and network installs are quoted as projects.' },
  {
    title: 'Out-of-hours work',
    body: `We respond to critical issues 24/7. Work outside Monday to Friday, 8am to 6pm, is billed at ${OUT_OF_HOURS_RATE} an hour.`,
  },
  { title: 'Extra on-site visits', body: 'Visits beyond your plan are billed per visit.' },
];

export const PLAN_STEPS: { title: string; body: string }[] = [
  { title: 'Free 30-minute call', body: 'We learn how your business works and what you need from IT.' },
  {
    title: 'Onboarding',
    body: 'We audit your devices, accounts and network, document everything and set up our access. A one-off fee, quoted after the call.',
  },
  { title: 'Your plan starts', body: 'Paid in advance, monthly or quarterly. Our response times apply from day one.' },
];

export const PLAN_TERMS: string[] = [
  "Minimum term of 3 months, then 30 days' notice to cancel.",
  'Paid in advance by bank transfer.',
  'Move up or down a plan at the start of any billing period.',
  `All prices exclude VAT (7.5%) and are valid until ${PRICES_VALID_UNTIL}.`,
];

export interface SlaRow {
  priority: string;
  icon: IconName;
  meaning: string;
  example: string;
  respond: string;
  resolve: string;
}

export const SLA_ROWS: SlaRow[] = [
  {
    priority: 'Critical',
    icon: 'alert-triangle',
    meaning: 'The whole business, or a key part of it, has stopped.',
    example: 'Office internet down, nobody can get email, a security breach.',
    respond: '15 minutes, 24/7',
    resolve: "We keep working until it's fixed",
  },
  {
    priority: 'High',
    icon: 'alert-circle',
    meaning: "One person or one important system can't work.",
    example: 'A manager locked out, the shared printer down before a deadline.',
    respond: '1 hour',
    resolve: 'Same working day',
  },
  {
    priority: 'Normal',
    icon: 'info',
    meaning: "Something is broken, but there's a way around it.",
    example: 'One laptop running slowly, an app crashing now and then.',
    respond: '4 working hours',
    resolve: 'Within 2 working days',
  },
  {
    priority: 'Low',
    icon: 'message-circle',
    meaning: 'A request or a question.',
    example: 'Set up a new mailbox, install software, how-to questions.',
    respond: 'Next working day',
    resolve: 'On a date we agree with you',
  },
];

export const SLA_CLOCK: string[] = [
  'Working hours are Monday to Friday, 8am to 6pm (Lagos time), excluding public holidays.',
  `Critical issues are answered around the clock. Work done outside working hours is billed at ${OUT_OF_HOURS_RATE} an hour.`,
  'All other issues raised outside working hours are picked up from 8am on the next working day.',
  "We set the priority when you report an issue and tell you which one we've given it. If you disagree, say so and we'll review it.",
];

export const SLA_EXCLUSIONS: string[] = [
  "Outages at third parties we don't control, such as your internet provider, Microsoft or Google. We'll chase them for you and keep you updated.",
  "Hardware or software that isn't covered by your plan.",
  'Delays while we wait on you, for example for access, an approval or someone to be on site.',
];

export interface FaqGroup {
  title: string;
  items: { q: string; a: string }[];
}

export const FAQ_GROUPS: FaqGroup[] = [
  {
    title: 'Working with us',
    items: [
      {
        q: 'What does TELDEV do?',
        a: "We're an IT services company. We run helpdesk support, set up networks and infrastructure, build websites and apps, move businesses to the cloud, give IT advice, automate repetitive work with AI, and deliver event technology through [TELDEV Events](/work/events). See [all our services](/services).",
      },
      {
        q: 'Where are you based, and do you work outside Lagos?',
        a: "We're based in Lagos. Remote support works anywhere. On-site visits currently cover Lagos only.",
      },
      {
        q: 'Is the first consultation free?',
        a: "Yes. The first 30-minute call is free. We use it to understand what you need and whether we're the right fit.",
      },
      {
        q: 'How quickly will you get back to me?',
        a: 'We reply to new enquiries within one working day. Support plan clients get the response times in our [service level agreement](/sla).',
      },
      {
        q: 'Will you sign a non-disclosure agreement?',
        a: 'Yes. We sign NDAs whenever the work needs one or you ask for one.',
      },
    ],
  },
  {
    title: 'Pricing and payment',
    items: [
      {
        q: 'How do you price your work?',
        a: 'Projects get a fixed quote. Ongoing support runs on a monthly or quarterly [support plan](/support-plans) with a fixed fee.',
      },
      {
        q: 'How do I get a quote?',
        a: "Tell us what you need through our [contact page](/contact). We review the work involved, then send you either a project quote or a recommended support plan, depending on what we find.",
      },
      {
        q: 'Do you take a deposit?',
        a: 'Yes. Projects under ₦1.5m are paid 50% upfront and 50% on delivery. Larger projects are paid 40% upfront, 30% at an agreed midpoint and 30% before handover. Hardware and software licences are paid in full before we order them.',
      },
      {
        q: 'How do I pay?',
        a: 'By bank transfer. Support plans are paid in advance. Prices exclude VAT, and full terms are set out in your agreement.',
      },
      {
        q: 'Do you supply hardware?',
        a: 'Yes. We can source laptops, networking equipment and other hardware, set it up and support it. Each item is quoted separately.',
      },
    ],
  },
  {
    title: 'Support',
    items: [
      {
        q: 'What are your support hours?',
        a: `Monday to Friday, 8am to 6pm. Critical issues are answered 24/7, and out-of-hours work is billed at ${OUT_OF_HOURS_RATE} an hour.`,
      },
      {
        q: 'How fast do you respond when something breaks?',
        a: 'Within 15 minutes for critical issues, at any hour. Response times for everything else are in our [service level agreement](/sla).',
      },
      {
        q: 'What happens after you hand over a project?',
        a: 'For major projects, we fix defects in what we delivered free of charge for three months after handover. The period can vary by project and is set out in your agreement. New features and changes are quoted separately. After that, you can keep us on through a [support plan](/support-plans).',
      },
      {
        q: 'Can I cancel a support plan?',
        a: "Yes. Plans have a three-month minimum term, then you can cancel with 30 days' notice.",
      },
    ],
  },
  {
    title: 'Ownership, security and data',
    items: [
      {
        q: 'Who owns what you build?',
        a: 'Once the project is paid in full, you own everything we built specifically for you. Tools and software we developed beforehand stay ours, and you get a permanent licence to use them as part of your project.',
      },
      {
        q: 'How do you handle access to our systems and passwords?',
        a: 'We use our own named accounts with only the access the job needs, never shared passwords. We turn on multi-factor sign-in and keep credentials in an encrypted password manager. We never ask for passwords over WhatsApp or email, and we remove our access when the work ends.',
      },
      {
        q: 'How do you use AI with our data?',
        a: "We only use the data an automation needs to do its job, and you approve what that is. We use business versions of AI tools that don't train on your data. A person reviews any decision with real consequences, and we handle data in line with the Nigeria Data Protection Act 2023.",
      },
      {
        q: 'What happens to our data when we stop working together?',
        a: 'We keep your data only while we support you, and only for that purpose. When the work ends, we return or delete it within 30 days, unless the law requires us to keep it longer.',
      },
    ],
  },
  {
    title: 'Events',
    items: [
      {
        q: 'Do you handle event technology?',
        a: 'Yes, through [TELDEV Events](/work/events): digital invitations and guest lists, event websites, on-site technology and check-in, and the communication around your event.',
      },
    ],
  },
];
