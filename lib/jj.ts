/**
 * jj (Jujutsu) support for the gstack-jj fork (docs/JJ.md).
 *
 * gstack's helpers read history through git plumbing. In a jj repository that
 * works because jj stores its commits in git: a colocated workspace has a .git
 * that jj keeps at @- with a detached HEAD, and `gstack-vcs sync` gives every
 * secondary jj workspace (which has no .git) the same view. Two things differ
 * from a git checkout, and this module covers both:
 *
 *  - `syncJjGitView()` refreshes a secondary workspace's git view. Importing
 *    `lib/jj-sync` runs it once when a bin starts; call it again after a jj
 *    command that moves @ (commit, new, rebase) when later git reads need it.
 *  - `jjBranch()` names the branch: HEAD is always detached under jj, so
 *    `git branch --show-current` is empty. The branch is the tip's bookmark, or
 *    the `<prefix>/<change-id>` bookmark `gstack-vcs push` will create.
 *
 * Every function is a no-op outside a jj repository, so git-only callers (and
 * the test fixtures, which are plain git repos) behave exactly as before.
 */
import { spawnSync as nodeSpawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';

const VCS_BIN = path.join(import.meta.dir, '..', 'bin', 'gstack-vcs');

/** The jj workspace root containing `cwd`, or null outside jj. Reads the filesystem only. */
export function jjRoot(cwd: string = process.cwd()): string | null {
  if (process.env.GSTACK_JJ === '0') return null;
  let dir = path.resolve(cwd);
  for (;;) {
    try {
      if (fs.statSync(path.join(dir, '.jj')).isDirectory()) return dir;
    } catch { /* keep walking */ }
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

function opHeadsKey(root: string): string | null {
  try {
    let repo = path.join(root, '.jj', 'repo');
    if (fs.statSync(repo).isFile()) {
      const target = fs.readFileSync(repo, 'utf8').trim();
      repo = path.isAbsolute(target) ? target : path.join(root, '.jj', target);
    }
    return fs.readdirSync(path.join(repo, 'op_heads', 'heads')).sort().join(' ');
  } catch {
    return null;
  }
}

/**
 * Refresh the git view of a secondary jj workspace (no-op in a colocated one
 * and outside jj). Cheap when nothing changed: it compares jj's operation
 * heads with the key `gstack-vcs sync` stored and only then spawns.
 */
export function syncJjGitView(cwd: string = process.cwd()): void {
  const root = jjRoot(cwd);
  if (!root) return;
  try {
    if (fs.statSync(path.join(root, '.git')).isDirectory()) return;
  } catch { /* no .git yet: sync creates it */ }
  const key = opHeadsKey(root);
  try {
    if (key !== null && fs.readFileSync(path.join(root, '.jj', 'gstack-git', 'gstack-key'), 'utf8') === key
      && fs.existsSync(path.join(root, '.git'))) return;
  } catch { /* no key yet */ }
  nodeSpawnSync(VCS_BIN, ['sync'], { cwd: root, stdio: 'ignore', timeout: 30_000 });
}

/**
 * The branch name under jj (see the module comment), or '' outside jj, on
 * trunk, or when jj fails. `existing` limits it to a bookmark already on the tip.
 */
export function jjBranch(cwd: string = process.cwd(), opts: { existing?: boolean } = {}): string {
  if (!jjRoot(cwd)) return '';
  const r = nodeSpawnSync(VCS_BIN, ['branch', ...(opts.existing ? ['--existing'] : [])], {
    cwd, encoding: 'utf8', timeout: 30_000, stdio: ['ignore', 'pipe', 'ignore'],
  });
  return r.status === 0 ? (r.stdout ?? '').trim() : '';
}

/** `git branch --show-current` with the jj fallback: the git answer when HEAD is attached, else jjBranch(). */
export function currentBranch(cwd: string = process.cwd(), gitAnswer?: string | null): string {
  const g = (gitAnswer ?? '').trim();
  if (g && g !== 'HEAD') return g;
  return jjBranch(cwd) || g;
}

export interface JjResult { status: number | null; stdout: string; stderr: string }

/** Run jj in `cwd` (no pager, no color). */
export function jjRun(cwd: string, args: readonly string[], timeout = 300_000): JjResult {
  const r = nodeSpawnSync('jj', ['--no-pager', '--color=never', ...args], { cwd, encoding: 'utf8', timeout });
  return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? (r.error ? String(r.error) : '') };
}

/** Run bin/gstack-vcs in `cwd`. */
export function vcs(cwd: string, args: readonly string[], timeout = 300_000): JjResult {
  const r = nodeSpawnSync(VCS_BIN, [...args], { cwd, encoding: 'utf8', timeout });
  return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
}

/**
 * Bring the branch up to date with origin/<base> the jj way: fetch the base,
 * then rebase the branch onto it (jj's answer to `git merge origin/<base>`).
 * jj records conflicts in the rebased commits instead of stopping, so they are
 * listed in `conflicts`. Refreshes a secondary workspace's git view after.
 */
export function jjUpdateFromBase(cwd: string, base: string): { ok: boolean; line: string; conflicts: string[] } {
  const fetch = jjRun(cwd, ['git', 'fetch', '--remote', 'origin', '--branch', base]);
  if (fetch.status !== 0) return { ok: false, line: `jj git fetch origin ${base} failed: ${fetch.stderr.trim().split('\n')[0]}`, conflicts: [] };
  const dest = `${JSON.stringify(base)}@origin`;
  const behind = jjRun(cwd, ['log', '-r', `${dest} & ::@`, '--no-graph', '-T', 'commit_id']);
  if (behind.status === 0 && behind.stdout.trim()) { syncJjGitView(cwd); return { ok: true, line: 'MERGE: up to date', conflicts: [] }; }
  const rb = jjRun(cwd, ['rebase', '-b', '@', '-d', dest]);
  syncJjGitView(cwd);
  if (rb.status !== 0) return { ok: false, line: `jj rebase onto ${base}@origin failed: ${rb.stderr.trim().split('\n')[0]}`, conflicts: [] };
  const c = jjRun(cwd, ['log', '-r', `(${dest}..@) & conflicts()`, '--no-graph', '-T', 'change_id.short(12) ++ "\\n"']);
  const conflicts = c.stdout.split('\n').filter(Boolean);
  const tip = jjRun(cwd, ['log', '-r', '@', '--no-graph', '-T', 'commit_id.short(12)']).stdout.trim();
  return { ok: !conflicts.length, line: `MERGE: rebased onto ${base}@origin at ${tip}`, conflicts };
}
