import type { IconName } from '@/lib/icons';

export interface PartnerLogo {
  name: string;
  /** Logo for light backgrounds, under /public. */
  logo: string;
  /** Logo for dark backgrounds; falls back to `logo`. */
  logoDark?: string;
  /** Intrinsic width/height ratio of the logo file. */
  ratio: number;
  href?: string;
  /** Height in logo strips; round crests need more than the default 32px to stay legible. */
  stripHeight?: number;
}

/**
 * NAMS Western Region: the Nigerian Association of Microbiology Students, Western Region.
 * NAMS WR announced TELDEV Technologies as an official partner of its 7th Regional Convention
 * ("The UNILAG Experience '26", University of Lagos, 24-27 September 2026) on 26 August 2026,
 * and listed TELDEV among the convention's sponsors. Facts and logo from
 * instagram.com/namswrgram, September 2026.
 */
export const NAMS_WR = {
  name: 'NAMS Western Region',
  fullName: 'Nigerian Association of Microbiology Students, Western Region',
  url: 'https://www.instagram.com/namswrgram/',
  logo: {
    name: 'NAMS Western Region',
    logo: '/partners/nams-west-region.webp',
    ratio: 496 / 512,
    href: 'https://www.instagram.com/namswrgram/',
    stripHeight: 56,
  } satisfies PartnerLogo,
  convention: {
    title: '7th NAMS Western Region Convention',
    dates: '24–27 September 2026',
    venue: 'University of Lagos',
    theme:
      'The Microbial Frontier: Exploring Emerging Technologies and Career Pathways in Modern Microbiology',
    /** NAMS WR's post announcing TELDEV as an official partner (26 August 2026). */
    announcement: 'https://www.instagram.com/namswrgram/p/DcfyBLzttT_/',
  },
};

/**
 * Bash (usebash.io): TELDEV's events and ticketing partner. Facts from usebash.io and
 * usebash.io/pricing, checked 26 November 2026 (cities and the fees line were updated then: Bash now
 * lists Nigerian cities only, and advertises no Bash fees for an organiser's first six months).
 */
export const BASH = {
  name: 'Bash',
  url: 'https://www.usebash.io',
  instagram: 'https://www.instagram.com/usebashapp/',
  logo: {
    name: 'Bash',
    logo: '/partners/bash-logo.svg',
    logoDark: '/partners/bash-logo-white.svg',
    ratio: 3328 / 1171,
    href: 'https://www.usebash.io',
  } satisfies PartnerLogo,
  cities: ['Lagos', 'Abuja', 'Port Harcourt', 'Ibadan', 'Kano', 'Benin City', 'Enugu', 'Ilorin'],
  features: [
    {
      icon: 'layout-template',
      title: 'An event page in minutes',
      body: 'Add the details and ticket types, publish, and share one link. It looks right on any phone.',
    },
    {
      icon: 'qr-code',
      title: 'QR tickets, scanned with any phone',
      body: 'Every ticket is emailed the moment checkout completes. One scan at the door and guests are in.',
    },
    {
      icon: 'wallet',
      title: 'Paid automatically',
      body: 'Ticket revenue lands in the organiser’s account, with a live dashboard of sales and check-ins.',
    },
    {
      icon: 'gift',
      title: 'No Bash fees to start',
      body: 'New organisers pay no Bash monthly, ticket or setup fees for their first six months. Payment processor fees still apply to paid tickets.',
    },
  ] satisfies { icon: IconName; title: string; body: string }[],
};
