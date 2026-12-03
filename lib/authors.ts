import saved from '@/content/authors.json';
import { TEAM } from '@/content/team';

/** Guest authors saved from the blog admin. Edited by the admin, not by hand. */
export interface SavedAuthor {
  name: string;
  role?: string;
  image?: string;
}

export const SAVED_AUTHORS = saved as SavedAuthor[];

export function findSavedAuthor(name: string) {
  return SAVED_AUTHORS.find((a) => a.name === name);
}

/** Everyone the admin's author dropdown offers, team first. */
export function authorOptions() {
  return [
    ...TEAM.map((m) => ({ kind: 'team' as const, name: m.name, role: m.role, image: m.image })),
    ...SAVED_AUTHORS.map((a) => ({ kind: 'saved' as const, name: a.name, role: a.role, image: a.image })),
  ];
}
