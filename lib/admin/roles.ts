/** Admin roles and what each may do. Owners can do everything. */
export const ROLES = ['owner', 'editor', 'trainer', 'viewer'] as const;
export type Role = (typeof ROLES)[number];

export type Permission =
  | 'blog.write'
  | 'training.read'
  | 'training.write'
  | 'analytics.read'
  | 'admins.manage'
  | 'audit.read';

const GRANTS: Record<Role, Permission[]> = {
  owner: ['blog.write', 'training.read', 'training.write', 'analytics.read', 'admins.manage', 'audit.read'],
  editor: ['blog.write', 'analytics.read'],
  trainer: ['training.read', 'training.write', 'analytics.read'],
  viewer: ['training.read', 'analytics.read'],
};

export const ROLE_LABELS: Record<Role, { name: string; summary: string }> = {
  owner: { name: 'Owner', summary: 'Everything, including adding and removing admins and reading the activity log.' },
  editor: { name: 'Editor', summary: 'Writes and publishes blog posts. Can see analytics.' },
  trainer: { name: 'Trainer', summary: 'Runs AI training: companies, staff lists, results and leads. Can see analytics.' },
  viewer: { name: 'Viewer', summary: 'Read only: AI training results and analytics.' },
};

export const isRole = (r: unknown): r is Role => typeof r === 'string' && (ROLES as readonly string[]).includes(r);
export const can = (role: Role, p: Permission) => GRANTS[role].includes(p);

export const PERMISSION_LABELS: Record<Permission, string> = {
  'blog.write': 'Write and publish blog posts',
  'training.read': 'See AI training results and leads',
  'training.write': 'Manage AI training companies, staff and results',
  'analytics.read': 'See site analytics',
  'admins.manage': 'Add and remove admins, change roles',
  'audit.read': 'Read the activity log',
};
