import { base, g, mailContext, MailError } from '@/lib/admin/mail';

export const dynamic = 'force-dynamic';

// Downloads one attachment. Always served as a download, never rendered, so an HTML or SVG attachment cannot run here.
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  try {
    const { token } = await mailContext();
    const b = await base(q.get('mb') || '');
    const msg = encodeURIComponent(q.get('msg') || ''), att = encodeURIComponent(q.get('att') || '');
    const meta = (await (await g(token, `${b}/messages/${msg}/attachments/${att}?$select=name,size`)).json()) as { name?: string; size?: number };
    if ((meta.size ?? 0) > 25_000_000) return new Response('This attachment is too large to download here. Open it in Outlook.', { status: 413 });
    const file = await g(token, `${b}/messages/${msg}/attachments/${att}/$value`);
    const name = (meta.name || 'attachment').replace(/[^\w.\- ()]/g, '_').slice(0, 150);
    return new Response(file.body, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(meta.name || 'attachment')}`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      },
    });
  } catch (e) {
    return new Response(e instanceof MailError ? e.message : 'Could not download the attachment.', { status: 400 });
  }
}
