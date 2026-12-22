'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { compileMDX } from 'next-mdx-remote/rsc';
import { allowed, getAdmin, passwordLoginAvailable, passwordMatches, startLegacySession, endSession } from '@/lib/admin/session';
import { audit } from '@/lib/admin/audit';
import { commitFiles, readRepoFile, type RepoFile } from '@/lib/admin/github';
import { escapeForMdx, readTime, slugify, yamlString } from '@/lib/admin/mdx';
import { findTeamMember } from '@/content/team';
import type { SavedAuthor } from '@/lib/authors';

/* ---------- login ---------- */

export interface LoginState {
  error?: string;
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  // Only in setup mode, before Microsoft sign-in is configured.
  if (!passwordLoginAvailable()) return { error: 'Password sign-in is turned off. Use Sign in with Microsoft.' };
  const password = String(formData.get('password') ?? '');
  if (!passwordMatches(password)) {
    // Slows down guessing.
    await new Promise((r) => setTimeout(r, 1500));
    return { error: 'That password is not right.' };
  }
  await startLegacySession();
  redirect('/admin');
}

export async function logout() {
  const admin = await getAdmin();
  if (admin) await audit(admin, 'signout');
  await endSession();
  redirect('/admin/login');
}

/* ---------- publish ---------- */

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

const postSchema = z.object({
  title: z.string().trim().min(3, 'Add a title.').max(140),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'The web address can only use lowercase letters, numbers and dashes.'),
  excerpt: z.string().trim().min(20, 'Add a summary of at least 20 characters.').max(300),
  category: z.string().trim().min(2, 'Pick a category.').max(40),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a date.'),
  body: z.string().trim().min(50, 'The post body is empty. Upload a .docx first.'),
  imageAlt: z.string().trim().max(250).optional().default(''),
  draft: z.boolean(),
  featured: z.boolean(),
  authorMode: z.enum(['team', 'saved', 'guest']),
  authorName: z.string().trim().min(2, 'Pick or enter an author.').max(80),
  authorRole: z.string().trim().max(80).optional().default(''),
  saveGuest: z.boolean(),
});

export interface PublishResult {
  ok: boolean;
  error?: string;
  url?: string;
  draft?: boolean;
}

function imageExt(buf: Buffer): 'webp' | 'jpg' | 'png' | null {
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (buf[0] === 0xff && buf[1] === 0xd8) return 'jpg';
  if (buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') return 'png';
  return null;
}

async function readImage(value: FormDataEntryValue | null, label: string) {
  if (!value || typeof value === 'string' || value.size === 0) return null;
  if (value.size > MAX_IMAGE_BYTES) throw new Error(`${label} is larger than 2 MB.`);
  const buf = Buffer.from(await value.arrayBuffer());
  const ext = imageExt(buf);
  if (!ext) throw new Error(`${label} must be a WebP, JPEG or PNG image.`);
  return { buf, ext };
}

export async function publishPost(formData: FormData): Promise<PublishResult> {
  const check = await allowed('blog.write');
  if ('error' in check) return { ok: false, error: check.error };

  const parsed = postSchema.safeParse({
    title: formData.get('title'),
    slug: formData.get('slug'),
    excerpt: formData.get('excerpt'),
    category: formData.get('category'),
    date: formData.get('date'),
    body: formData.get('body'),
    imageAlt: formData.get('imageAlt') ?? '',
    draft: formData.get('draft') === 'true',
    featured: formData.get('featured') === 'true',
    authorMode: formData.get('authorMode'),
    authorName: formData.get('authorName'),
    authorRole: formData.get('authorRole') ?? '',
    saveGuest: formData.get('saveGuest') === 'true',
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Check the form.' };
  const p = parsed.data;
  const slug = slugify(p.slug) || slugify(p.title);

  try {
    if (slug === 'write-for-us') {
      return { ok: false, error: '/blog/write-for-us is the guest post page. Choose another web address.' };
    }
    if (await readRepoFile(`content/blog/${slug}.mdx`)) {
      return { ok: false, error: `A post at /blog/${slug} already exists. Change the web address.` };
    }

    const files: RepoFile[] = [];
    const stamp = Date.now().toString(36);

    // Cover image
    const cover = await readImage(formData.get('cover'), 'The cover image');
    let coverPath: string | undefined;
    if (cover) {
      coverPath = `/blog/${slug}/cover-${stamp}.${cover.ext}`;
      files.push({ path: `public${coverPath}`, content: cover.buf });
      if (!p.imageAlt) return { ok: false, error: 'Describe the cover image for people who cannot see it.' };
    }

    // Images from inside the Word document, referenced in the body as __INLINE_n__
    let body = p.body;
    for (let i = 0; i < 40; i++) {
      const token = `__INLINE_${i}__`;
      if (!body.includes(token)) continue;
      const img = await readImage(formData.get(`inline-${i}`), `Image ${i + 1} in the document`);
      if (!img) return { ok: false, error: `Image ${i + 1} from the document is missing. Upload the .docx again.` };
      const path = `/blog/${slug}/image-${i + 1}-${stamp}.${img.ext}`;
      files.push({ path: `public${path}`, content: img.buf });
      body = body.split(token).join(path);
    }

    // Author
    let authorImage: string | undefined;
    if (p.authorMode === 'team') {
      if (!findTeamMember(p.authorName)) return { ok: false, error: 'That team member was not found.' };
    } else if (p.authorMode === 'saved') {
      const savedRaw = await readRepoFile('content/authors.json');
      const saved = (savedRaw ? JSON.parse(savedRaw) : []) as SavedAuthor[];
      authorImage = saved.find((a) => a.name === p.authorName)?.image;
    } else {
      const photo = await readImage(formData.get('guestPhoto'), "The author's photo");
      if (photo) {
        authorImage = `/authors/${slugify(p.authorName)}-${stamp}.${photo.ext}`;
        files.push({ path: `public${authorImage}`, content: photo.buf });
      }
      if (p.saveGuest) {
        const savedRaw = await readRepoFile('content/authors.json');
        const saved = (savedRaw ? JSON.parse(savedRaw) : []) as SavedAuthor[];
        const next = saved.filter((a) => a.name !== p.authorName);
        next.push({ name: p.authorName, ...(p.authorRole ? { role: p.authorRole } : {}), ...(authorImage ? { image: authorImage } : {}) });
        next.sort((a, b) => a.name.localeCompare(b.name));
        files.push({ path: 'content/authors.json', content: `${JSON.stringify(next, null, 2)}\n` });
      }
    }

    const safeBody = escapeForMdx(body);

    // Refuse to publish anything that would break the build.
    try {
      await compileMDX({ source: safeBody });
    } catch (e) {
      const msg = e instanceof Error ? e.message.split('\n')[0] : 'unknown error';
      return { ok: false, error: `The post body has formatting the site can't read (${msg}). Check the text around it.` };
    }

    const fm = [
      '---',
      `title: ${yamlString(p.title)}`,
      `excerpt: ${yamlString(p.excerpt)}`,
      `category: ${yamlString(p.category)}`,
      `date: ${yamlString(p.date)}`,
      `readTime: ${yamlString(readTime(safeBody))}`,
      `draft: ${p.draft}`,
      ...(p.featured ? ['featured: true'] : []),
      ...(coverPath ? [`image: ${yamlString(coverPath)}`, `imageAlt: ${yamlString(p.imageAlt)}`] : []),
      `author: ${yamlString(p.authorName)}`,
      ...(p.authorRole ? [`authorRole: ${yamlString(p.authorRole)}`] : []),
      ...(authorImage ? [`authorImage: ${yamlString(authorImage)}`] : []),
      '---',
      '',
    ].join('\n');

    files.push({ path: `content/blog/${slug}.mdx`, content: `${fm}\n${safeBody}\n` });

    await commitFiles(files, `${p.draft ? 'Add draft' : 'Publish'} blog post: ${p.title}`);
    await audit(check.admin, p.draft ? 'blog.draft' : 'blog.publish', `/blog/${slug}`, { title: p.title });
    return { ok: true, url: `/blog/${slug}`, draft: p.draft };
  } catch (e) {
    console.error('[admin] publish failed', e);
    const msg = e instanceof Error ? e.message : '';
    if (/^GitHub (401|403)/.test(msg)) {
      return { ok: false, error: 'GitHub refused the access token. It may have expired or lack "Contents: read and write" on this repository.' };
    }
    if (/^GitHub 404/.test(msg)) {
      return { ok: false, error: 'GitHub could not find the repository or branch. Check GITHUB_REPO and GITHUB_BRANCH.' };
    }
    return { ok: false, error: msg || 'Publishing failed.' };
  }
}
