'use client';

import { useMemo, useState, useTransition } from 'react';
import { marked } from 'marked';
import { publishPost, type PublishResult } from '@/app/admin/actions';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { TextLink } from '@/components/ui/text-link';

interface AuthorOption {
  kind: 'team' | 'saved';
  name: string;
  role?: string;
  image?: string;
}

interface Img {
  blob: Blob;
  dataUrl: string;
}

const MAX_TOTAL_BYTES = 3.8 * 1024 * 1024;
const GUEST = 'guest';
const OTHER = '__other__';

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .slice(0, 80)
    .replace(/-$/, '');
}

function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

/** Resizes to fit within max x max (or a centred square crop) and re-encodes as WebP. */
async function compress(source: Blob, max: number, square = false): Promise<Img> {
  const bmp = await createImageBitmap(source);
  let sx = 0;
  let sy = 0;
  let sw = bmp.width;
  let sh = bmp.height;
  if (square) {
    const side = Math.min(sw, sh);
    sx = (sw - side) / 2;
    sy = (sh - side) / 2;
    sw = sh = side;
  }
  const scale = Math.min(1, max / Math.max(sw, sh));
  const w = Math.round(sw * scale);
  const h = Math.round(sh * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot process images.');
  ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, w, h);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Image conversion failed.'))), 'image/webp', 0.82),
  );
  return { blob, dataUrl: await blobToDataUrl(blob) };
}

async function docxToMarkdown(file: File) {
  const [{ default: mammoth }, { default: TurndownService }] = await Promise.all([
    import('mammoth'),
    import('turndown'),
  ]);
  const images: Img[] = [];
  const result = await mammoth.convertToHtml(
    { arrayBuffer: await file.arrayBuffer() },
    {
      // Word's "Title" and "Subtitle" styles otherwise come through as plain paragraphs.
      styleMap: ["p[style-name='Title'] => h1:fresh", "p[style-name='Subtitle'] => p:fresh"],
      convertImage: mammoth.images.imgElement(async (image) => {
        const b64 = await image.read('base64');
        const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
        const img = await compress(new Blob([bytes], { type: image.contentType }), 1600);
        images.push(img);
        return { src: `__INLINE_${images.length - 1}__` };
      }),
    },
  );
  const td = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', emDelimiter: '*' });
  let md = td.turndown(result.value).trim();

  // A leading top-level heading is the title, not part of the body.
  let title = '';
  const first = md.match(/^#{1,2} (.+)\n+/);
  if (first?.[1]) {
    title = first[1].replace(/[*_]/g, '').trim();
    md = md.slice(first[0].length);
  }
  // Sections are `##` on the site (they build the "On this page" list).
  md = md.replace(/^# /gm, '## ');
  const warnings = result.messages.filter((m) => m.type === 'warning').map((m) => m.message);
  return { md, title, images, warnings };
}

export function PostEditor({ authors, categories }: { authors: AuthorOption[]; categories: string[] }) {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState(categories[0] ?? OTHER);
  const [newCategory, setNewCategory] = useState('');
  const [date, setDate] = useState(todayLocal());
  const [body, setBody] = useState('');
  const [inline, setInline] = useState<Img[]>([]);
  const [docName, setDocName] = useState('');
  const [docWarnings, setDocWarnings] = useState<string[]>([]);
  const [cover, setCover] = useState<Img | null>(null);
  const [imageAlt, setImageAlt] = useState('');
  const [author, setAuthor] = useState(authors[0] ? `${authors[0].kind}:${authors[0].name}` : GUEST);
  const [guestName, setGuestName] = useState('');
  const [guestRole, setGuestRole] = useState('');
  const [guestPhoto, setGuestPhoto] = useState<Img | null>(null);
  const [saveGuest, setSaveGuest] = useState(true);
  const [tab, setTab] = useState<'edit' | 'preview'>('preview');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<PublishResult | null>(null);
  const [pending, startTransition] = useTransition();

  const selected = authors.find((a) => `${a.kind}:${a.name}` === author);
  const emDashes = (body.match(/—/g) ?? []).length;

  const previewHtml = useMemo(() => {
    let md = body;
    inline.forEach((img, i) => {
      md = md.split(`__INLINE_${i}__`).join(img.dataUrl);
    });
    return marked.parse(md, { async: false }) as string;
  }, [body, inline]);

  async function onDocx(file: File | undefined) {
    if (!file) return;
    setError('');
    setBusy('Converting the document…');
    try {
      const out = await docxToMarkdown(file);
      setBody(out.md);
      setInline(out.images);
      setDocName(file.name);
      setDocWarnings(out.warnings);
      if (out.title && !title) {
        setTitle(out.title);
        if (!slugTouched) setSlug(slugify(out.title));
      }
      setTab('preview');
    } catch (e) {
      setError(e instanceof Error ? `Could not read that document: ${e.message}` : 'Could not read that document.');
    } finally {
      setBusy('');
    }
  }

  async function onImage(file: File | undefined, kind: 'cover' | 'guest') {
    if (!file) return;
    setError('');
    try {
      if (kind === 'cover') setCover(await compress(file, 1600));
      else setGuestPhoto(await compress(file, 400, true));
    } catch {
      setError('That image could not be read. Use a JPEG, PNG or WebP.');
    }
  }

  function submit() {
    setError('');
    const finalCategory = category === OTHER ? newCategory.trim() : category;
    const isGuest = author === GUEST;
    const authorName = isGuest ? guestName.trim() : (selected?.name ?? '');
    const authorRole = isGuest ? guestRole.trim() : (selected?.role ?? '');
    if (!body) return setError('Upload the post as a .docx first.');
    if (title.trim().length < 3) return setError('Add a title.');
    if (excerpt.trim().length < 20) return setError('Add a summary of at least 20 characters.');
    if (!finalCategory) return setError('Enter a category.');
    if (isGuest && !authorName) return setError("Enter the guest author's name.");
    if (cover && !imageAlt.trim()) return setError('Describe the cover image for people who cannot see it.');

    const fd = new FormData();
    fd.set('title', title);
    fd.set('slug', slug || slugify(title));
    fd.set('excerpt', excerpt);
    fd.set('category', finalCategory);
    fd.set('date', date);
    fd.set('body', body);
    fd.set('imageAlt', imageAlt);
    fd.set('draft', 'false');
    fd.set('featured', 'false');
    fd.set('authorMode', isGuest ? 'guest' : (selected?.kind ?? 'team'));
    fd.set('authorName', authorName);
    fd.set('authorRole', authorRole);
    fd.set('saveGuest', String(isGuest && saveGuest));
    let total = body.length;
    if (cover) {
      fd.set('cover', new File([cover.blob], 'cover.webp', { type: 'image/webp' }));
      total += cover.blob.size;
    }
    inline.forEach((img, i) => {
      if (body.includes(`__INLINE_${i}__`)) {
        fd.set(`inline-${i}`, new File([img.blob], `image-${i}.webp`, { type: 'image/webp' }));
        total += img.blob.size;
      }
    });
    if (isGuest && guestPhoto) {
      fd.set('guestPhoto', new File([guestPhoto.blob], 'author.webp', { type: 'image/webp' }));
      total += guestPhoto.blob.size;
    }
    if (total > MAX_TOTAL_BYTES) {
      return setError('The post and its images are over 3.8 MB together. Use fewer or smaller images in the document.');
    }

    startTransition(async () => {
      const res = await publishPost(fd);
      if (res.ok) setResult(res);
      else setError(res.error ?? 'Publishing failed.');
    });
  }

  if (result?.ok) {
    return (
      <div className="ds-card ds-stack" style={{ gap: '12px' }}>
        <h2 className="h4">Published</h2>
        <p className="body text-text-muted">
          The post is saved to the site. It goes live in about two minutes, once the site rebuilds:{' '}
          <TextLink href={result.url ?? '/blog'} inline>
            {`teldev.org${result.url}`}
          </TextLink>
        </p>
        <div>
          <Button variant="secondary" size="md" onClick={() => window.location.reload()}>
            Write another post
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="ds-stack" style={{ gap: '24px' }}>
      {/* 1. Document */}
      <div className="ds-card ds-stack" style={{ gap: '16px' }}>
        <h2 className="h5">1. The post</h2>
        <div className="ds-field">
          <label htmlFor="docx" className="label">
            Word document (.docx)
          </label>
          <input
            id="docx"
            type="file"
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) => onDocx(e.target.files?.[0])}
            className="ds-control"
          />
          <p className="small text-text-muted">
            Headings, bold, lists, links and pictures carry over. A heading at the very top becomes the title.
          </p>
        </div>
        {busy && <p className="small">{busy}</p>}
        {docName && (
          <p className="small text-text-muted">
            {docName}: {body.split(/\s+/).filter(Boolean).length} words, {inline.length} picture
            {inline.length === 1 ? '' : 's'}.
          </p>
        )}
        {docWarnings.length > 0 && (
          <p className="small text-text-muted">Some Word formatting was dropped: {docWarnings.slice(0, 3).join('; ')}</p>
        )}
        {emDashes > 0 && (
          <p className="small text-text-muted">
            The text has {emDashes} em dash{emDashes === 1 ? '' : 'es'}. House style avoids them; edit them in the Edit tab if
            you want.
          </p>
        )}

        {body && (
          <div className="ds-stack" style={{ gap: '12px' }}>
            <div className="ds-row" style={{ gap: '8px' }} role="tablist">
              <Button variant={tab === 'preview' ? 'primary' : 'ghost'} size="sm" onClick={() => setTab('preview')}>
                Preview
              </Button>
              <Button variant={tab === 'edit' ? 'primary' : 'ghost'} size="sm" onClick={() => setTab('edit')}>
                Edit
              </Button>
            </div>
            {tab === 'preview' ? (
              <div className="ds-admin-preview ds-prose" dangerouslySetInnerHTML={{ __html: previewHtml }} />
            ) : (
              <Textarea
                id="body"
                label="Post text (Markdown)"
                rows={22}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                helper="## starts a section, **bold**, - a list item. Leave __INLINE_n__ picture codes in place."
              />
            )}
          </div>
        )}
      </div>

      {/* 2. Details */}
      <div className="ds-card ds-stack" style={{ gap: '16px' }}>
        <h2 className="h5">2. Details</h2>
        <Input
          id="title"
          label="Title"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
        />
        <Input
          id="slug"
          label="Web address"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(slugify(e.target.value));
          }}
          helper={`teldev.org/blog/${slug || '…'}`}
        />
        <Textarea
          id="excerpt"
          label="Summary"
          required
          rows={3}
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          helper={`Shown under the title and in Google. Aim for 120 to 160 characters (now ${excerpt.length}).`}
        />
        <div className="ds-admin-row">
          <Select
            id="category"
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[...categories.map((c) => ({ value: c, label: c })), { value: OTHER, label: 'New category…' }]}
          />
          <Input id="date" label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        {category === OTHER && (
          <Input id="newCategory" label="New category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
        )}
      </div>

      {/* 3. Cover */}
      <div className="ds-card ds-stack" style={{ gap: '16px' }}>
        <h2 className="h5">3. Cover image</h2>
        <input
          id="cover"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => onImage(e.target.files?.[0], 'cover')}
          className="ds-control"
          aria-label="Cover image"
        />
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover.dataUrl} alt="" className="ds-admin-cover" />
        )}
        <Input
          id="imageAlt"
          label="Describe the image"
          value={imageAlt}
          onChange={(e) => setImageAlt(e.target.value)}
          helper="One sentence for people using screen readers, e.g. “Two colleagues at a laptop in a Lagos office.”"
        />
        <p className="small text-text-muted">Landscape works best (16:9). It is resized automatically. No cover? The post gets the TELDEV logo art.</p>
      </div>

      {/* 4. Author */}
      <div className="ds-card ds-stack" style={{ gap: '16px' }}>
        <h2 className="h5">4. Author</h2>
        <Select
          id="author"
          label="Author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          options={[
            ...authors.map((a) => ({
              value: `${a.kind}:${a.name}`,
              label: `${a.name}${a.role ? `, ${a.role}` : ''}${a.kind === 'saved' ? ' (guest)' : ''}`,
            })),
            { value: GUEST, label: 'Guest author…' },
          ]}
        />
        {author === GUEST && (
          <div className="ds-stack" style={{ gap: '16px' }}>
            <div className="ds-admin-row">
              <Input id="guestName" label="Name" required value={guestName} onChange={(e) => setGuestName(e.target.value)} />
              <Input
                id="guestRole"
                label="Role or company"
                value={guestRole}
                onChange={(e) => setGuestRole(e.target.value)}
                helper="Optional, e.g. “Founder, Acme Ltd”"
              />
            </div>
            <div className="ds-field">
              <label htmlFor="guestPhoto" className="label">
                Photo
              </label>
              <input
                id="guestPhoto"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => onImage(e.target.files?.[0], 'guest')}
                className="ds-control"
              />
              <p className="small text-text-muted">Cropped to a square automatically.</p>
            </div>
            {guestPhoto && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={guestPhoto.dataUrl} alt="" className="ds-admin-avatar" />
            )}
            <Checkbox checked={saveGuest} onChange={(e) => setSaveGuest(e.target.checked)}>
              Save this author so they appear in the list next time
            </Checkbox>
          </div>
        )}
      </div>

      {error && (
        <p className="body ds-error-text" role="alert">
          {error}
        </p>
      )}
      <div>
        <Button variant="primary" size="lg" loading={pending} onClick={submit} disabled={pending || !!busy}>
          {pending ? 'Publishing…' : 'Publish post'}
        </Button>
      </div>
    </div>
  );
}
