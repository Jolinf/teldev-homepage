
/**
 * Commits files straight to the site's repository; Vercel redeploys on every commit to the
 * branch. GITHUB_TOKEN: a fine-grained token limited to this repository, with
 * "Contents: read and write".
 */

const API = 'https://api.github.com';

function repo() {
  return process.env.GITHUB_REPO || 'Jolinf/teldev-homepage';
}
function branch() {
  return process.env.GITHUB_BRANCH || 'main';
}

async function gh<T>(path: string, init?: RequestInit): Promise<T> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is not set.');
  const res = await fetch(`${API}${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`GitHub ${res.status} on ${path}: ${detail.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}

/** The file's text on the branch, or null if it doesn't exist. */
export async function readRepoFile(path: string): Promise<string | null> {
  try {
    const data = await gh<{ content: string; encoding: string }>(
      `/repos/${repo()}/contents/${encodeURI(path)}?ref=${branch()}`,
    );
    return Buffer.from(data.content, 'base64').toString('utf-8');
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('GitHub 404')) return null;
    throw e;
  }
}

export interface RepoFile {
  path: string;
  /** Text files as a string; binary files as a Buffer. */
  content: string | Buffer;
}

/** Writes every file in one commit on the branch and returns the commit's SHA. */
export async function commitFiles(files: RepoFile[], message: string) {
  const r = repo();
  const ref = await gh<{ object: { sha: string } }>(`/repos/${r}/git/ref/heads/${branch()}`);
  const parent = ref.object.sha;
  const parentCommit = await gh<{ tree: { sha: string } }>(`/repos/${r}/git/commits/${parent}`);

  const tree = [];
  for (const f of files) {
    const buf = typeof f.content === 'string' ? Buffer.from(f.content, 'utf-8') : f.content;
    const blob = await gh<{ sha: string }>(`/repos/${r}/git/blobs`, {
      method: 'POST',
      body: JSON.stringify({ content: buf.toString('base64'), encoding: 'base64' }),
    });
    tree.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
  }

  const newTree = await gh<{ sha: string }>(`/repos/${r}/git/trees`, {
    method: 'POST',
    body: JSON.stringify({ base_tree: parentCommit.tree.sha, tree }),
  });
  const commit = await gh<{ sha: string }>(`/repos/${r}/git/commits`, {
    method: 'POST',
    body: JSON.stringify({ message, tree: newTree.sha, parents: [parent] }),
  });
  await gh(`/repos/${r}/git/refs/heads/${branch()}`, {
    method: 'PATCH',
    body: JSON.stringify({ sha: commit.sha }),
  });
  return commit.sha;
}
