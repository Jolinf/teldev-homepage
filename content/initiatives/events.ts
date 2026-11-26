import type { IconName } from '@/lib/icons';

/**
 * TELDEV Events: TELDEV's event technology and digital solutions service. TELDEV is the single
 * provider the organiser deals with; specialist equipment and crew are brought in by TELDEV as
 * needed (not named on the page). Ticketing, registration and check-in run on Bash, TELDEV's
 * ticketing partner (see BASH in content/partners.ts).
 * Shown on /work and on its own page at /work/events; also listed as a service line
 * (content/services.ts, slug `event-technology`).
 *
 * Event figures (invitations sent, registrations, attendance) and a case study are still to come
 * from the event currently being run with Bash. Pricing stays off the page.
 */

export interface EventsPillar {
  icon: IconName;
  title: string;
  body: string;
  items: string[];
}

export const EVENTS = {
  slug: 'events',
  name: 'TELDEV Events',
  status: 'Now taking event bookings',
  tagline: 'Make it a TELDEV event.',
  aim: 'TELDEV Events handles the technology behind your event, from the first invitation to the last guest out: invitations and ticketing, event websites, on-site tech support, communication, automation and audience engagement. You focus on the event. We make sure everything that runs on technology runs.',
  /** Contact link that opens the enquiry form with this service already chosen. */
  enquiryHref: '/contact?type=hire&service=event-technology',

  facts: [
    { label: 'Who it\'s for', value: 'Corporate, private, social, educational and brand events' },
    { label: 'What we handle', value: 'Every technology and digital need, from invitation to check-out' },
    { label: 'Ticketing', value: 'Event pages, tickets and QR check-in on Bash' },
    { label: 'How you work with us', value: 'One team for the whole job, or only the parts you need' },
  ],

  whyLead: 'Most events rely on half a dozen tools and suppliers that never talk to each other. The cracks show at the door, on stage and in your guests\' inboxes.',
  why: [
    {
      title: 'One team, not six suppliers',
      body: 'Ticketing, the event website, the screens, the Wi-Fi, the reminders and the social media usually sit with different people. With TELDEV Events, one team is responsible for all of it.',
    },
    {
      title: 'Every guest accounted for',
      body: 'Invitations, RSVPs, tickets and check-in live in one system, so you always know who is coming, who has arrived and who still needs a reminder.',
    },
    {
      title: 'Ready before your guests arrive',
      body: 'Connectivity, displays and presentations are set up and tested ahead of time, with our team on site to keep things running and fix problems before anyone notices.',
    },
  ],

  pillarsLead: 'Choose the full package or only the parts your event needs.',
  pillars: [
    {
      icon: 'ticket',
      title: 'Digital invitations & guest management',
      body: 'Invite, register and admit your guests without a spreadsheet in sight.',
      items: [
        'Digital invitation design and distribution',
        'Guest list management',
        'RSVP and registration management',
        'Digital ticketing and QR verification',
        'Guest check-in and attendance tracking',
      ],
    },
    {
      icon: 'layout-template',
      title: 'Event websites & digital platforms',
      body: 'Give your event a home online that guests, speakers and sponsors can rely on.',
      items: [
        'Custom event websites and landing pages',
        'Online registration portals',
        'Event information pages',
        'Speaker, sponsor and exhibitor profiles',
        'Digital event directories and resources',
      ],
    },
    {
      icon: 'server',
      title: 'Event technology & technical support',
      body: 'The technology in the room, set up, tested and looked after on the day.',
      items: [
        'On-site IT support',
        'Presentation and display technology',
        'Connectivity and network support',
        'Digital signage and information displays',
        'Technical coordination and troubleshooting',
      ],
    },
    {
      icon: 'message-circle',
      title: 'Digital media & event communication',
      body: 'Keep your audience informed before, during and after the event.',
      items: [
        'Event social media management',
        'Digital event announcements',
        'Email and WhatsApp communication',
        'Live digital updates and coverage',
        'Post-event digital content',
      ],
    },
    {
      icon: 'sparkles',
      title: 'Event automation & digital workflows',
      body: 'Let the repetitive admin run itself, so your team can focus on your guests.',
      items: [
        'Automated registration confirmations',
        'Automated guest reminders',
        'Ticket and registration workflows',
        'Guest communication automation',
        'Attendance reporting and analytics',
      ],
    },
    {
      icon: 'mic',
      title: 'Digital event experiences',
      body: 'Turn an audience into participants.',
      items: [
        'Interactive audience experiences',
        'Digital feedback and surveys',
        'Live polls and engagement tools',
        'Digital presentations and resources',
        'Post-event engagement platforms',
      ],
    },
  ] as EventsPillar[],

  bashLead: 'Bash is TELDEV\'s ticketing partner. Your event page, tickets, QR check-in and live sales dashboard run on Bash, and our team sets it up and runs it for you.',
  bashBody: 'Bash provides the platform. TELDEV builds your event on it, manages your guest list and runs check-in at the door, so the only thing your guests notice is how smoothly they got in.',

  audienceLead: 'Whatever the occasion, we look after the technology behind it.',
  audience: [
    { icon: 'building', title: 'Corporate events', body: 'Conferences, business meetings, networking events and company celebrations.' },
    { icon: 'gift', title: 'Private events', body: 'Exclusive gatherings, celebrations, private parties and special occasions.' },
    { icon: 'users', title: 'Social events', body: 'Concerts, parties, entertainment events and community gatherings.' },
    { icon: 'compass', title: 'Educational events', body: 'Seminars, workshops, student programmes and academic conferences.' },
    { icon: 'sparkles', title: 'Brand events', body: 'Product launches, brand activations, exhibitions and promotional experiences.' },
  ] satisfies { icon: IconName; title: string; body: string }[],

  steps: [
    { title: 'Tell us about your event', body: 'The date, the venue, the guests and what you need. One conversation is enough to start.' },
    { title: 'We plan the technology', body: 'We put together what your event needs, from invitations to the setup in the room, and send you a quote.' },
    { title: 'We build and test', body: 'Your event page, tickets, website and communications go live, and the on-site technology is prepared and tested.' },
    { title: 'We run it on the day', body: 'Our team handles check-in and the technology on site, then sends you the attendance and engagement figures afterwards.' },
  ],

  faq: [
    {
      q: 'Do you plan the whole event?',
      a: 'We handle the technology and digital side of your event, end to end. If you already have an event planner, we work alongside them.',
    },
    {
      q: 'Can we use TELDEV Events for only part of our event?',
      a: 'Yes. Some organisers only need invitations and check-in; others want the website, the screens and the live coverage too. Tell us what you need and we will quote for that.',
    },
    {
      q: 'Do you provide equipment and an on-site team?',
      a: 'Yes. Tell us what your event needs and we will arrange it, set it up, test it before your guests arrive and run it with you on the day.',
    },
    {
      q: 'Do we have to use Bash for ticketing?',
      a: 'Events we manage run on Bash, our ticketing partner, because it lets us handle tickets, check-in and reporting in one place. If you already sell tickets elsewhere, tell us and we will work out the best way to bring your guests in.',
    },
    {
      q: 'How far ahead should we book?',
      a: 'As early as you can. An event page and tickets can go live within days, but on-site technology needs more preparation. Once we know your date and venue, we will tell you exactly how much time we need.',
    },
    {
      q: 'How much does it cost?',
      a: 'It depends on the size of the event and what you need from us. Tell us about it and we will send you a quote.',
    },
  ],
};
