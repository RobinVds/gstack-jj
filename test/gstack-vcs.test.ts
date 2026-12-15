/**
 * The jj adapter of the gstack-jj fork (bin/gstack-vcs, lib/jj.ts, docs/JJ.md):
 * which bookmark a change ships on, which branch it targets, what `push`
 * creates or moves on the remote, and the git view of a secondary workspace.
 * Every case runs real jj against a local bare remote.
 */
import { afterEach, describe, expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { currentBranch, jjUpdateFromBase, syncJjGitView } from '../lib/jj';

const ROOT = path.resolve(import.meta.dir, '..');
const VCS = path.join(ROOT, 'bin', 'gstack-vcs');
const HAS_JJ = spawnSync('jj', ['--version']).status === 0;
const dirs: string[] = [];
const tmp = (prefix: string) => { const d = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), prefix))); dirs.push(d); return d; };
afterEach(() => { while (dirs.length) fs.rmSync(dirs.pop()!, { recursive: true, force: true }); });

const ME = 'me@example.com';
function env(extra: Record<string, string> = {}): NodeJS.ProcessEnv {
  return {
    ...process.env, JJ_USER: 'Me', JJ_EMAIL: ME, JJ_CONFIG: '/dev/null',
    GSTACK_JJ_BOOKMARK_PREFIX: 'me', GSTACK_STATE_ROOT: tmp('vcs-state-'), GIT_CONFIG_GLOBAL: '/dev/null', ...extra,
  };
}

function run(cmd: string, args: string[], cwd: string, e: NodeJS.ProcessEnv = env()) {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout: 60_000, env: e });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} failed: ${r.stderr}`);
  return r.stdout.trim();
}
const jj = (cwd: string, ...args: string[]) => run('jj', ['--quiet', ...args], cwd);
const vcs = (cwd: string, ...args: string[]) => run(VCS, args, cwd);

/** A jj repo whose `main` is pushed to a bare origin. */
function repo(): { dir: string; remote: string } {
  const remote = tmp('vcs-remote-');
  run('git', ['init', '-q', '--bare', '-b', 'main', remote], remote);
  const dir = tmp('vcs-repo-');
  jj(dir, 'git', 'init');
  jj(dir, 'git', 'remote', 'add', 'origin', remote);
  fs.writeFileSync(path.join(dir, 'base.txt'), 'base\n');
  jj(dir, 'commit', '-m', 'base');
  jj(dir, 'bookmark', 'create', 'main', '-r', '@-');
  jj(dir, 'git', 'push', '-b', 'main', '--allow-new');
  return { dir, remote };
}
const remoteHeads = (remote: string) => run('git', ['--git-dir', remote, 'for-each-ref', '--format=%(refname:short)', 'refs/heads'], remote).split('\n').sort();
const change = (dir: string, rev: string) => run('jj', ['log', '-r', rev, '--no-graph', '-T', 'change_id.short(12)'], dir);

describe.skipIf(!HAS_JJ)('gstack-vcs', () => {
  test('on trunk the branch is named after @, the change the work goes into, and nothing ships yet', () => {
    const { dir } = repo();
    const wc = change(dir, '@');                      // empty @ on main: planning before the first edit
    expect(vcs(dir, 'branch')).toBe(`me/${wc}`);
    expect(vcs(dir, 'branch', '--existing')).toBe('');
    expect(vcs(dir, 'base')).toBe('main');
    expect(spawnSync(VCS, ['push'], { cwd: dir, env: env() }).status).not.toBe(0);
    expect(spawnSync(VCS, ['ensure-bookmark'], { cwd: dir, env: env() }).status).not.toBe(0);
    fs.writeFileSync(path.join(dir, 'a.txt'), 'a\n');  // the first edit: same change, same branch
    expect(vcs(dir, 'branch')).toBe(`me/${wc}`);
    jj(dir, 'edit', '--ignore-immutable', 'main');    // @ is trunk itself: no branch
    expect(vcs(dir, 'branch')).toBe('');
  });

  test('a first push creates <prefix>/<change-id> at the tip, whether the work is in @ or committed', () => {
    const { dir, remote } = repo();
    fs.writeFileSync(path.join(dir, 'a.txt'), 'a\n');
    jj(dir, 'describe', '-m', 'add a');
    const id = change(dir, '@');
    expect(vcs(dir, 'branch')).toBe(`me/${id}`);
    expect(vcs(dir, 'branch', '--existing')).toBe('');
    expect(vcs(dir, 'push')).toContain(`PUSHED: me/${id}`);
    expect(remoteHeads(remote)).toEqual(['main', `me/${id}`]);
    jj(dir, 'new');                                   // @ empty: the tip is now @-
    expect(vcs(dir, 'branch')).toBe(`me/${id}`);
    expect(vcs(dir, 'tip')).toBe(run('jj', ['log', '-r', '@-', '--no-graph', '-T', 'commit_id'], dir));
  });

  test('commits on top of your own bookmark extend it, and push moves it', () => {
    const { dir, remote } = repo();
    fs.writeFileSync(path.join(dir, 'a.txt'), 'a\n');
    jj(dir, 'commit', '-m', 'add a');
    const name = vcs(dir, 'ensure-bookmark');
    vcs(dir, 'push');
    fs.writeFileSync(path.join(dir, 'b.txt'), 'b\n');
    jj(dir, 'commit', '-m', 'chore: bump version');
    expect(vcs(dir, 'branch')).toBe(name);
    expect(vcs(dir, 'base')).toBe('main');
    vcs(dir, 'push');
    expect(run('git', ['--git-dir', remote, 'log', '-1', '--format=%s', name], remote)).toBe('chore: bump version');
  });

  test("work on a teammate's bookmark gets its own bookmark and targets theirs (a stack)", () => {
    const { dir } = repo();
    const them = env({ JJ_EMAIL: 'them@example.com', JJ_USER: 'Them' });
    fs.writeFileSync(path.join(dir, 't.txt'), 't\n');
    run('jj', ['--quiet', 'describe', '--reset-author', '-m', 'their work'], dir, them);
    jj(dir, 'new');
    run('jj', ['--quiet', 'bookmark', 'create', 'them/feature', '-r', '@-'], dir, them);
    run('jj', ['--quiet', 'git', 'push', '-b', 'them/feature', '--allow-new'], dir, them);
    fs.writeFileSync(path.join(dir, 'm.txt'), 'm\n');
    jj(dir, 'describe', '-m', 'my follow-up');
    expect(vcs(dir, 'branch')).toBe(`me/${change(dir, '@')}`);
    expect(vcs(dir, 'base')).toBe('them/feature');
  });

  test('a bookmark you put on the tip starts a stacked PR on your lower one', () => {
    const { dir } = repo();
    fs.writeFileSync(path.join(dir, 'a.txt'), 'a\n');
    jj(dir, 'commit', '-m', 'first');
    const first = vcs(dir, 'ensure-bookmark');
    vcs(dir, 'push');
    fs.writeFileSync(path.join(dir, 'b.txt'), 'b\n');
    jj(dir, 'commit', '-m', 'second');
    jj(dir, 'bookmark', 'create', 'me/second', '-r', '@-');
    expect(vcs(dir, 'branch')).toBe('me/second');
    expect(vcs(dir, 'base')).toBe(first);
    expect(vcs(dir, 'fork-point', first)).toBe(run('jj', ['log', '-r', first, '--no-graph', '-T', 'commit_id'], dir));
  });

  test('a secondary workspace gets a git view at its own @- that git and the helpers can read', () => {
    const { dir } = repo();
    fs.writeFileSync(path.join(dir, 'a.txt'), 'a\n');
    jj(dir, 'commit', '-m', 'first');
    const ws = path.join(tmp('vcs-ws-'), 'ws');
    jj(dir, 'workspace', 'add', '--name', 'ws', ws);
    expect(fs.existsSync(path.join(ws, '.git'))).toBe(false);
    vcs(ws, 'sync');
    expect(fs.readFileSync(path.join(ws, '.git'), 'utf8').trim()).toBe('gitdir: .jj/gstack-git');
    expect(run('git', ['rev-parse', 'HEAD'], ws)).toBe(run('jj', ['log', '-r', '@-', '--no-graph', '-T', 'commit_id'], ws));
    expect(run('git', ['status', '--porcelain'], ws)).toBe('');
    expect(run('git', ['rev-parse', '--show-toplevel'], ws)).toBe(ws);
    // New work in the workspace shows as uncommitted, exactly as in a colocated checkout.
    fs.writeFileSync(path.join(ws, 'w.txt'), 'w\n');
    expect(run('git', ['status', '--porcelain'], ws)).toBe('?? w.txt');
    // After a jj commit the view follows on the next sync.
    jj(ws, 'commit', '-m', 'ws work');
    syncJjGitView(ws);
    expect(run('git', ['log', '-1', '--format=%s'], ws)).toBe('ws work');
    expect(run('git', ['status', '--porcelain'], ws)).toBe('');
    // jj never snapshots the .git file or the view.
    expect(run('jj', ['diff', '-r', '@-', '--name-only'], ws)).toBe('w.txt');
  });

  test('outside jj, check refuses with the init hint while branch and currentBranch give the git branch', () => {
    const dir = tmp('vcs-git-');
    run('git', ['init', '-q', '-b', 'feature/x'], dir);
    const r = spawnSync(VCS, ['check'], { cwd: dir, encoding: 'utf8', env: env() });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('jj git init --colocate');
    expect(vcs(dir, 'branch')).toBe('feature/x');                // templates read the name through gstack-vcs
    expect(currentBranch(dir, 'feature/x\n')).toBe('feature/x');
    expect(currentBranch(dir, '')).toBe('');
  });

  test('repo parses owner/repo from ssh and https remotes', () => {
    const { dir } = repo();
    jj(dir, 'git', 'remote', 'set-url', 'origin', 'git@github.com:acme/widgets.git');
    expect(vcs(dir, 'repo')).toBe('acme/widgets');
    jj(dir, 'git', 'remote', 'set-url', 'origin', 'https://github.com/acme/widgets');
    expect(vcs(dir, 'repo')).toBe('acme/widgets');
  });
});


/** Push a commit to origin's main from a separate git clone (a teammate landing work). */
function landOnMain(remote: string, file: string, text: string) {
  const c = tmp('vcs-clone-');
  run('git', ['clone', '-q', remote, c], c);
  fs.writeFileSync(path.join(c, file), text);
  run('git', ['add', file], c);
  run('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-qm', `land ${file}`], c);
  run('git', ['push', '-q', 'origin', 'HEAD:main'], c);
}

describe.skipIf(!HAS_JJ)('jjUpdateFromBase (the /gstack-ship preflight under jj)', () => {
  // jjUpdateFromBase runs jj in this process's environment.
  const saved = { ...process.env };
  afterEach(() => { for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k]; Object.assign(process.env, saved); });
  const useEnv = () => Object.assign(process.env, env());

  test('up to date, then rebased onto the new base, then a conflict stops with the conflicted change', () => {
    useEnv();
    const { dir, remote } = repo();
    fs.writeFileSync(path.join(dir, 'base.txt'), 'mine\n');
    jj(dir, 'describe', '-m', 'my change');
    const mine = change(dir, '@');

    expect(jjUpdateFromBase(dir, 'main')).toEqual({ ok: true, line: 'MERGE: up to date', conflicts: [] });

    landOnMain(remote, 'other.txt', 'other\n');
    const clean = jjUpdateFromBase(dir, 'main');
    expect(clean.ok).toBe(true);
    expect(clean.line).toMatch(/^MERGE: rebased onto main@origin at [0-9a-f]{12}$/);
    expect(run('jj', ['log', '-r', 'main@origin & ::@', '--no-graph', '-T', 'commit_id'], dir)).not.toBe('');
    expect(change(dir, '@')).toBe(mine);                      // the same change, moved
    expect(fs.readFileSync(path.join(dir, 'other.txt'), 'utf8')).toBe('other\n');

    landOnMain(remote, 'base.txt', 'theirs\n');
    const conflict = jjUpdateFromBase(dir, 'main');
    expect(conflict.ok).toBe(false);
    expect(conflict.conflicts).toEqual([mine]);
  });

  test('a base missing on origin fails the fetch and changes nothing', () => {
    useEnv();
    const { dir } = repo();
    jj(dir, 'describe', '-m', 'my change');
    const before = run('jj', ['log', '-r', '@', '--no-graph', '-T', 'commit_id'], dir);
    const r = jjUpdateFromBase(dir, 'no-such-base');
    expect(r.ok).toBe(false);
    expect(run('jj', ['log', '-r', '@', '--no-graph', '-T', 'commit_id'], dir)).toBe(before);
  });
});
