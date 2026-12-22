import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin/session';
import { getAllBlogPosts } from '@/lib/content';
import { authorOptions } from '@/lib/authors';
import { PostEditor } from '@/components/admin/post-editor';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Blog · Admin', robots: { index: false, follow: false } };

export default async function AdminBlogPage() {
  const admin = await requireAdmin('blog.write');
  const posts = getAllBlogPosts();
  const categories = [...new Set(posts.map((p) => p.frontmatter.category))].sort();

  return (
    <AdminShell admin={admin} active="blog">
      <div className="ds-admin-head"><h1 className="h2">New blog post</h1></div>
      <div className="ds-admin-layout">
        <PostEditor authors={authorOptions()} categories={categories} />
        <aside className="ds-card ds-stack ds-admin-aside" style={{ gap: '12px' }}>
          <h2 className="h6">Published posts</h2>
          <ul className="ds-stack" style={{ gap: '10px', listStyle: 'none', margin: 0, padding: 0 }}>
            {posts.map((p) => (
              <li key={p.slug} className="ds-stack" style={{ gap: '2px' }}>
                <Link href={`/blog/${p.slug}`} className="ds-link small">{p.frontmatter.title}</Link>
                <span className="caption text-text-muted">{p.frontmatter.date}{p.frontmatter.draft ? ' · draft' : ''}</span>
              </li>
            ))}
          </ul>
          <p className="caption text-text-muted">To edit or remove a post, change its file in content/blog on GitHub.</p>
        </aside>
      </div>
    </AdminShell>
  );
}
