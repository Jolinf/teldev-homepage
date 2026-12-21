import type { MetadataRoute } from 'next';
import { SERVICES } from '@/content/services';
import { NAMS_WR_CONVENTION } from '@/content/events/nams-wr-convention-2026';
import { TARS } from '@/content/initiatives/tars';
import { SPOTLIGHT } from '@/content/initiatives/spotlight';
import { EVENTS } from '@/content/initiatives/events';
import { getAllBlogPosts, getAllWorkEntries } from '@/lib/content';

const BASE_URL = 'https://www.teldev.org';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    '',
    '/services',
    '/about',
    '/partnerships',
    `/partnerships/${NAMS_WR_CONVENTION.slug}`,
    '/work',
    `/work/${TARS.slug}`,
    `/work/${SPOTLIGHT.slug}`,
    `/work/${EVENTS.slug}`,
    '/blog',
    '/blog/write-for-us',
    '/support-plans',
    '/sla',
    '/faq',
    '/contact',
    '/privacy',
  ];

  const serviceRoutes = SERVICES.map((s) => `/services/${s.slug}`);
  const workRoutes = getAllWorkEntries().map((entry) => `/work/${entry.slug}`);
  const posts = getAllBlogPosts();

  // Only real dates are given. A "last modified" that is just the build time (the same on
  // every page) is ignored by Google, so pages without a known date leave it out.
  const newestPost = posts[0]?.frontmatter.date;
  const pages: MetadataRoute.Sitemap = [...staticRoutes, ...serviceRoutes, ...workRoutes].map((path) => ({
    url: `${BASE_URL}${path}`,
    ...(path === '/blog' && newestPost ? { lastModified: newestPost } : {}),
  }));
  const blogPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: post.frontmatter.date,
  }));

  return [...pages, ...blogPages];
}
