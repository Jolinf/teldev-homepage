import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/lib/icons';
import { logout } from '@/app/admin/actions';
import { can, ROLE_LABELS, type Permission } from '@/lib/admin/roles';
import type { AdminUser } from '@/lib/admin/session';

export type AdminTab = 'overview' | 'inbox' | 'blog' | 'training' | 'analytics' | 'users' | 'activity' | 'profile';

const TABS: { id: AdminTab; label: string; href: string; icon: IconName; needs?: Permission; sso?: boolean }[] = [
  { id: 'overview', label: 'Overview', href: '/admin', icon: 'layout-dashboard' },
  { id: 'inbox', label: 'Inbox', href: '/admin/inbox', icon: 'inbox', sso: true },
  { id: 'blog', label: 'Blog', href: '/admin/blog', icon: 'file-text', needs: 'blog.write' },
  { id: 'training', label: 'AI training', href: '/admin/assessments', icon: 'graduation-cap', needs: 'training.read' },
  { id: 'analytics', label: 'Analytics', href: '/admin/analytics', icon: 'bar-chart', needs: 'analytics.read' },
  { id: 'users', label: 'Admins', href: '/admin/users', icon: 'users', needs: 'admins.manage', sso: true },
  { id: 'activity', label: 'Activity log', href: '/admin/activity', icon: 'scroll-text', needs: 'audit.read', sso: true },
  { id: 'profile', label: 'Profile', href: '/admin/profile', icon: 'user-circle', sso: true },
];

export function initials(name: string, email: string) {
  const parts = (name || email).replace(/@.*/, '').split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?';
}

export function AdminShell({ admin, active, children }: { admin: AdminUser; active: AdminTab; children: React.ReactNode }) {
  const sso = Boolean(admin.sessionHash);
  return (
    <div className="ds-admin-shell">
      <nav className="ds-admin-nav" aria-label="Admin">
        <div className="ds-admin-nav__me">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small data: URL from Microsoft 365 */}
          {admin.photo ? <img src={admin.photo} alt="" /> : <span className="ds-admin-initials">{initials(admin.name, admin.email)}</span>}
          <div style={{ minWidth: 0 }}>
            <p className="small" style={{ margin: 0, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis' }}>{admin.name || admin.email}</p>
            <p className="caption text-text-muted" style={{ margin: 0 }}>{ROLE_LABELS[admin.role].name}{sso ? '' : ' · setup mode'}</p>
          </div>
        </div>
        <div className="ds-admin-nav__links">
          {TABS.filter((t) => (!t.needs || can(admin.role, t.needs)) && (!t.sso || sso)).map((t) => (
            <Link key={t.id} href={t.href} className="ds-admin-nav__link" aria-current={t.id === active ? 'page' : undefined}>
              <Icon name={t.icon} size={18} /> {t.label}
            </Link>
          ))}
          <form action={logout}>
            <button type="submit" className="ds-admin-nav__link" style={{ background: 'none', border: 0, width: '100%', cursor: 'pointer' }}>
              <Icon name="log-out" size={18} /> Sign out
            </button>
          </form>
        </div>
      </nav>
      <div className="ds-admin-main">{children}</div>
    </div>
  );
}
