import type { ServiceSlug } from './services';

/**
 * The longer half of each service page: who it suits, what's included, common questions
 * and related blog posts. Prices, hours, response times and payment terms are not repeated
 * here; answers link to /support-plans, /sla and /faq so there is one place to change them.
 * Answers may use [text](/path) links (rendered by InlineLinks, stripped for FAQ schema).
 */
export interface ServiceExtras {
  forWho: string[];
  included: string[];
  faqs: { q: string; a: string }[];
  /** Blog post slugs, most relevant first. */
  posts: string[];
}

export const SERVICE_EXTRAS: Record<ServiceSlug, ServiceExtras> = {
  'helpdesk-support': {
    forWho: [
      'Small businesses and offices with no IT person on staff',
      'Teams whose one "techy" colleague has become the unofficial helpdesk',
      'Organisations that need someone to call when a laptop, printer, email or login stops working',
      'Founders and professionals who want their own devices and accounts looked after',
    ],
    included: [
      'Remote fixes for slow computers, software problems, connectivity and sign-in issues',
      'Business email on your own domain, set up on phones, tablets and computers',
      'Setting up new laptops and staff accounts, and closing them when someone leaves',
      'On-site visits in Lagos when a problem needs hands on the equipment',
      'Plain-language explanations of each fix, so the same problem does not keep coming back',
      'Optional monthly or quarterly support plans with agreed response times',
    ],
    faqs: [
      {
        q: 'Can you support us remotely, or do you need to visit?',
        a: 'Most problems are fixed remotely, wherever you are. If something needs hands on the equipment, we visit; on-site visits currently cover Lagos only.',
      },
      {
        q: 'Do we need a support plan, or can we pay per problem?',
        a: 'Either works. A one-off fix is quoted on its own. If you need help every month, a [support plan](/support-plans) gives you a fixed fee and agreed response times, which usually works out simpler and cheaper.',
      },
      {
        q: 'How fast do you respond?',
        a: 'Critical issues are answered within 15 minutes, at any hour. Other response times depend on how urgent the problem is and are set out in our [service level agreement](/sla).',
      },
      {
        q: 'Can you set up email on our own domain?',
        a: 'Yes. We set up professional email on your domain (for example you@yourcompany.com), move your old mail across where possible, and get it working on every device your team uses.',
      },
    ],
    posts: ['a-simple-backup-plan-for-a-small-office', 'five-signs-your-business-is-ready-for-microsoft-365'],
  },
  'network-infrastructure': {
    forWho: [
      'Offices with Wi-Fi that drops, slows down or does not reach every room',
      'Businesses moving into a new office or adding a floor',
      'Teams sharing files, printers or a server across the office',
      'Organisations that want to know their network is secure, not just working',
    ],
    included: [
      'A walk-through of your current setup and a plain report of what needs fixing',
      'Network design around how your team actually works',
      'Supply, installation and setup of routers, switches, access points and servers',
      'Firewalls, access controls and separate guest Wi-Fi',
      'Monitoring that catches slowdowns and unusual activity early',
      'Ongoing maintenance and updates, on call or on a support plan',
    ],
    faqs: [
      {
        q: 'Can you supply the equipment as well as install it?',
        a: 'Yes. We source routers, switches, access points, servers and cabling, set them up and support them afterwards. Each item is quoted separately, and hardware is paid for before we order it.',
      },
      {
        q: 'Our Wi-Fi keeps dropping. Where do we start?',
        a: 'With a site visit in Lagos. We check where your signal is weak, what is competing for bandwidth and how the network is set up, then tell you plainly what to fix first. Often it is placement and settings, not new equipment.',
      },
      {
        q: 'How do you keep our network secure?',
        a: 'Firewalls, strong separation between staff and guest access, regular updates, named accounts instead of shared passwords, and monitoring for unusual activity. We explain what we set up so it is not a black box.',
      },
      {
        q: 'Do you work outside Lagos?',
        a: 'Installation and site visits currently cover Lagos only. Planning, remote monitoring and remote support work anywhere.',
      },
    ],
    posts: ['a-simple-backup-plan-for-a-small-office', 'nigeria-and-the-technology-it-already-has'],
  },
  'website-development': {
    forWho: [
      'Businesses that need a first website, or one that finally works on phones',
      'Instagram-first businesses ready for a site that takes enquiries and bookings',
      'Teams running work through spreadsheets and WhatsApp that need a simple internal tool',
      'Organisations whose current site is slow, out of date or hard to update',
    ],
    included: [
      'Planning the pages, structure and content with you before any design',
      'Design and build for every screen size, phones first',
      'Contact, enquiry and booking forms that land with the right person',
      'An admin area so your team can update content without a developer',
      'Search basics: page titles, descriptions, sitemap and Google Search Console',
      'Custom web apps and internal tools that cut out manual work',
      'Hosting setup, security updates and ongoing improvements after launch',
    ],
    faqs: [
      {
        q: 'How long does a website take?',
        a: 'It depends on the size of the site and how quickly content is ready. Your quote sets out the timeline and the stages, and we agree it before work starts.',
      },
      {
        q: 'Will we be able to update the site ourselves?',
        a: 'Yes. Sites come with an admin area for the parts you change often, like products, projects, posts and photos, so you are not waiting on a developer for every update.',
      },
      {
        q: 'Who owns the website when it is finished?',
        a: 'You do. Once the project is paid in full, you own everything we built specifically for you. See our [FAQ](/faq) for how this works with tools we built beforehand.',
      },
      {
        q: 'What happens after launch?',
        a: 'For major projects we fix defects in what we delivered free of charge for three months after handover. After that you can keep us on through a [support plan](/support-plans) for updates, security and improvements.',
      },
    ],
    posts: ['building-an-efootball-mobile-cup-tracker-with-ai', 'how-i-used-ai-to-solve-a-shared-meter-billing-problem'],
  },
  'cloud-solutions': {
    forWho: [
      'Businesses still keeping important files on one laptop or one office computer',
      'Teams emailing documents back and forth instead of working on one shared copy',
      'Organisations moving to Microsoft 365, Google Workspace, Azure, Google Cloud or AWS',
      'Anyone who is not sure their backups would actually work if something failed',
    ],
    included: [
      'A review of what you have now and a recommendation that fits your budget',
      'Migration of email, files and systems, planned around your working hours',
      'Microsoft 365 and Google Workspace setup, including accounts, sharing and security settings',
      'Backup and recovery planning, with a test that the backups really restore',
      'Multi-factor sign-in and access controls on every account',
      'Ongoing management, licence tidy-ups and cost checks',
    ],
    faqs: [
      {
        q: 'Microsoft 365 or Google Workspace: which is right for us?',
        a: 'It depends on how your team works and what you already use. If you live in Word and Excel files, Microsoft 365 usually fits better; if you mostly work in the browser, Google Workspace can be simpler. We recommend one after looking at your setup, not before.',
      },
      {
        q: 'Will moving to the cloud interrupt our work?',
        a: 'We plan migrations around your working hours and move things in stages, so email and files keep working while we switch over. You get a clear plan of what moves when.',
      },
      {
        q: 'Is our data safe in the cloud?',
        a: 'Safer than on one laptop, if it is set up properly. We turn on multi-factor sign-in, limit who can see what, and set up backups. We handle data in line with the Nigeria Data Protection Act 2023.',
      },
      {
        q: 'Can you help us cut what we spend on cloud tools?',
        a: 'Yes. Most businesses pay for licences nobody uses or plans bigger than they need. We review what you have and tell you what to keep, change or cancel.',
      },
    ],
    posts: ['five-signs-your-business-is-ready-for-microsoft-365', 'a-simple-backup-plan-for-a-small-office'],
  },
  'it-consulting': {
    forWho: [
      'Owners making a technology decision and wanting an independent second opinion',
      'Growing businesses whose tools no longer fit together',
      'Organisations paying for software and subscriptions they are not sure they need',
      'Teams planning a bigger change, like a new system, office or way of working',
    ],
    included: [
      'A free first 30-minute call to understand what you need',
      'An assessment of your current tools, systems and costs',
      'A written roadmap with priorities, timelines and budget',
      'Advice on connecting your apps and data so they work together',
      'Help choosing suppliers and checking quotes from other vendors',
      'Support carrying the plan out, or handing it to your own team',
    ],
    faqs: [
      {
        q: 'Is the first consultation free?',
        a: 'Yes. The first 30-minute call is free. We use it to understand what you need and whether we are the right fit.',
      },
      {
        q: 'Do we have to use TELDEV to carry out the recommendations?',
        a: 'No. The roadmap is yours. We can carry it out, work alongside your team, or hand it over to another supplier.',
      },
      {
        q: 'Will you sign an NDA?',
        a: 'Yes. We sign NDAs whenever the work needs one or you ask for one.',
      },
      {
        q: 'How is consulting priced?',
        a: 'We review the work involved first, then send a fixed quote. See [how we price our work](/faq) for details.',
      },
    ],
    posts: ['nigeria-and-the-technology-it-already-has', 'five-signs-your-business-is-ready-for-microsoft-365'],
  },
  'ai-automation': {
    forWho: [
      'Teams copying the same information between spreadsheets, apps and WhatsApp',
      'Businesses where approvals, follow-ups or reports eat hours every week',
      'Owners curious about AI who want something practical, not a demo',
      'Organisations that want AI used carefully, with people still in charge of decisions',
    ],
    included: [
      'Mapping the process as it really runs today',
      'Removing and simplifying steps before anything is automated',
      'Automations between the tools you already use, such as forms, spreadsheets, email and messaging',
      'AI assistants and tools where they clearly save time, cost or errors',
      'A clear limit and fallback for every automation, and a person on any decision with consequences',
      'A check of the agreed numbers 30 to 90 days after go-live',
    ],
    faqs: [
      {
        q: 'What can be automated in a small business?',
        a: 'Repetitive, rule-based work: moving data between systems, chasing approvals, sending reminders and follow-ups, producing regular reports, and sorting enquiries. We start with the jobs that take the most hours each week.',
      },
      {
        q: 'Will AI make decisions for us?',
        a: 'Not ones that matter. AI drafts, sorts and suggests; a person stays in any decision that carries real consequences.',
      },
      {
        q: 'What happens to our data when you use AI?',
        a: 'We only use the data an automation needs, and you approve what that is. We use business versions of AI tools that do not train on your data. More in our [FAQ](/faq).',
      },
      {
        q: 'How do we know it worked?',
        a: 'We agree the numbers to improve at the start, like hours saved or errors avoided, and measure them again 30 to 90 days after go-live. If a target was missed, we say so plainly.',
      },
    ],
    posts: ['how-i-used-ai-to-solve-a-shared-meter-billing-problem', 'building-an-efootball-mobile-cup-tracker-with-ai'],
  },
  'ai-training': {
    forWho: [
      'Organisations whose staff already use ChatGPT, Copilot or Gemini without any guidance',
      'HR and learning and development teams planning AI upskilling',
      'Managers who want the productivity gains without data leaks or AI mistakes in client work',
      'Teams new to AI who need a practical, plain-language start',
    ],
    included: [
      'A 30-question pre-assessment for every participant before training starts',
      'Six practical modules with exercises built around real workplace tasks',
      'Responsible use: protecting company data, checking AI output, and knowing when not to use AI',
      'Hands-on practice with prompting, everyday productivity tasks and AI tools',
      'A harder post-assessment at the end to measure each person against their starting point',
      'Results emailed to each participant, and before-and-after results for your organisation',
    ],
    faqs: [
      {
        q: 'Can we try the assessment before booking?',
        a: 'Yes. Anyone can take the [free AI assessment](https://assess.teldev.org/guest): 15 quick questions across the six areas of the programme, with no time limit, and your score in each area at the end. It uses a separate set of questions from the programme itself.',
      },
      {
        q: 'Do our staff need technical skills?',
        a: 'No. The programme is for professionals in any role. If someone can use email and a web browser, they can take part.',
      },
      {
        q: 'How do we know the training worked?',
        a: 'Every participant takes a pre-assessment before the training and a post-assessment after it. The post-assessment questions are harder, so the improvement it shows is a conservative figure.',
      },
      {
        q: 'Which AI tools does it cover?',
        a: 'The skills apply to everyday AI assistants such as ChatGPT, Microsoft Copilot and Google Gemini. The focus is on using them well and safely, not on one product.',
      },
      {
        q: 'How much does it cost?',
        a: 'It depends on the number of participants and how you want it delivered. [Request a quote](/contact?type=hire) and we will reply within one working day.',
      },
    ],
    posts: [],
  },
  'event-technology': {
    forWho: [
      'Conferences, conventions and seminars that need registration and check-in',
      'Weddings, launches and private events sending digital invitations',
      'Organisers juggling separate ticketing, website, screens and Wi-Fi suppliers',
      'Student associations and communities running large events on tight budgets',
    ],
    included: [
      'Digital invitations, guest lists and RSVPs',
      'Registration and QR ticketing on Bash, our ticketing partner',
      'Event websites with programme, speakers and venue details',
      'On-site IT, connectivity, screens and check-in support',
      'Announcements, reminders and social media around the event',
      'Live polls, feedback forms and attendance figures afterwards',
    ],
    faqs: [
      {
        q: 'Can we book only part of the service?',
        a: 'Yes. Pick the whole package or only what you need, for example ticketing and check-in on their own.',
      },
      {
        q: 'How does ticketing work?',
        a: 'Guests register or buy tickets on Bash, our ticketing partner, and get a QR ticket. We set it up for your event and handle check-in on the day.',
      },
      {
        q: 'Do you cover events outside Lagos?',
        a: 'Online parts like invitations, ticketing, websites and communication work anywhere. For on-site support outside Lagos, ask us about your event.',
      },
      {
        q: 'Where can we see more?',
        a: 'See [TELDEV Events](/work/events) for the full offer, and our [partnerships](/partnerships) page for the events and organisations we work with.',
      },
    ],
    posts: [],
  },
};

/** The service a blog post most relates to, for the link at the end of each post. */
export function serviceForPost(postSlug: string): ServiceSlug | undefined {
  const entries = Object.entries(SERVICE_EXTRAS) as [ServiceSlug, ServiceExtras][];
  return entries.find(([, e]) => e.posts[0] === postSlug)?.[0] ?? entries.find(([, e]) => e.posts.includes(postSlug))?.[0];
}
