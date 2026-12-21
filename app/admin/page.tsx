import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Section } from '@/components/section';
import { isAdmin } from '@/lib/admin/session';
import { logout } from './actions';
import { getAllBlogPosts } from '@/lib/content';
import { authorOptions } from '@/lib/authors';
import { PostEditor } from '@/components/admin/post-editor';

export default async function AdminPage() {
  if (!(await isAdmin())) redirect('/admin/login');

  const posts = getAllBlogPosts();
  const categories = [...new Set(posts.map((p) => p.frontmatter.category))].sort();

  return (
    <Section>
      <div className="ds-row ds-wrap" style={{ justifyContent: 'space-between', gap: '16px' }}>
        <h1 className="h2">New blog post</h1>
        <div className="ds-row ds-wrap" style={{ gap: '8px' }}>
          <Link href="/admin/assessments" className="ds-btn ds-btn--secondary ds-btn--sm">
            AI assessments
          </Link>
          <form action={logout}>
            <button type="submit" className="ds-btn ds-btn--ghost ds-btn--sm">
              Log out
            </button>
          </form>
        </div>
      </div>

      <div className="ds-admin-layout">
        <PostEditor authors={authorOptions()} categories={categories} />
        <aside className="ds-card ds-stack ds-admin-aside" style={{ gap: '12px' }}>
          <h2 className="h6">Published posts</h2>
          <ul className="ds-stack" style={{ gap: '10px', listStyle: 'none', margin: 0, padding: 0 }}>
            {posts.map((p) => (
              <li key={p.slug} className="ds-stack" style={{ gap: '2px' }}>
                <Link href={`/blog/${p.slug}`} className="ds-link small">
                  {p.frontmatter.title}
                </Link>
                <span className="caption text-text-muted">
                  {p.frontmatter.date}
                  {p.frontmatter.draft ? ' · draft' : ''}
                </span>
              </li>
            ))}
          </ul>
          <p className="caption text-text-muted">
            To edit or remove a post, change its file in content/blog on GitHub.
          </p>
        </aside>
      </div>
    </Section>
  );
}
