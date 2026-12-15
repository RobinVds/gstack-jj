# gstack-jj: gstack on Jujutsu

This fork of [gstack](https://github.com/garrytan/gstack) runs on
[Jujutsu (jj)](https://jj-vcs.github.io/jj/) repositories instead of plain git.
Every skill that commits, pushes or opens a PR expects a jj repository, colocated
(`jj git init --colocate` / `jj git clone --colocate`) or a secondary workspace
(`jj workspace add`). In a repo without jj, the preamble prints `JJ: missing` and
the skills stop before their first commit, push or PR.

Tested with jj 0.34.

## The model in one paragraph

jj stores its commits in a git repository. Skills therefore **read** history with
git as before (`git diff`, `git log`, `git show`, `merge-base`), and **write** only
with jj. HEAD is `@-` (jj's colocated convention), so what is in the working-copy
commit `@` shows up in git as uncommitted changes, just like a dirty git checkout.
The branch is a bookmark, and `bin/gstack-vcs` answers the questions git used to
answer.

| git | gstack-jj |
|---|---|
| `git add` + `git commit -m M [paths]` | `jj commit -m M [paths]` |
| amend / fixup | `jj squash` |
| `git fetch` + `git merge origin/<base>` | `jj git fetch --branch <base>` + `jj rebase -b @ -d <base>@origin` |
| `git push -u origin <branch>` | `gstack-vcs push <branch>` |
| `git branch --show-current` | `gstack-vcs branch` |
| base branch (PR base, `origin/HEAD`) | `gstack-vcs base` |
| `git stash` | not needed: `jj new` / other heads (`jj log -r 'heads(mine())'`) |
| undo | `jj undo`, `jj op restore` |

## Which bookmark a change ships on

`gstack-vcs branch` resolves, in order:

1. a bookmark on the **tip** (`@` when it has changes or a description, else `@-`);
2. the nearest bookmark **of yours** (`mine()`) between trunk and the tip, so
   commits made on top of your branch, such as `/gstack-ship`'s release commit and
   review fixes, extend it the way git commits extend a branch;
3. otherwise a new name, `<prefix>/<change-id>` (12 chars). The prefix is
   `$GSTACK_JJ_BOOKMARK_PREFIX`, else your GitHub login (from gh's `hosts.yml`,
   else `gh api user`; cached in `~/.gstack/jj-bookmark-prefix`, lowercased), else
   the local part of jj's `user.email`.

With nothing of yours above trunk yet (an empty, undescribed `@` on `main`, as
when you plan before the first edit), the name is `<prefix>/<change-id of @>`:
the change your edits will go into. Plan reviews, test plans and the review log
are recorded under that name, so `/gstack-ship` finds them once you edit or
`jj describe` that same change. Plan in the change you will build in: a
`jj new` after planning starts a different branch, and the plan's reviews stay
with the old name. `push` and `ensure-bookmark` still refuse while the change is
empty.

A teammate's bookmark below the tip is never "yours": work on top of it gets its
own bookmark, and `gstack-vcs base` targets theirs (a stacked PR). To stack a new
PR on **your own** pushed change, put a bookmark on the tip first
(`jj bookmark create <name> -r @-`); otherwise `/gstack-ship` adds the new commits
to the PR below.

`/gstack-ship`'s preflight runs `gstack-vcs ensure-bookmark`, so the name is fixed
for the whole run. `gstack-vcs push` moves the bookmark to the tip and pushes it
(`jj git push --named` for a new one).

`gstack-vcs base` resolves to the open PR's base for the bookmark, else the
nearest bookmark below that is pushed to origin (a stack), else the trunk
bookmark.

## Secondary workspaces

`jj workspace add` creates a directory without `.git`, so git, gh and every helper
that reads git would fail there. `gstack-vcs sync` writes a `.git` **file**
(`gitdir: .jj/gstack-git`) and a small git dir under `.jj/gstack-git` that shares
objects and refs with the backing repository (`commondir`) and has its own HEAD
(this workspace's `@-`) and index. jj never snapshots `.git` or `.jj`. The view
is refreshed by every gstack bin on start (`lib/jj-sync.ts`, or one line in the
bash bins), cheaply: it compares jj's operation heads with the last sync.

Treat the view as read-only. A `git commit` there would land in the shadow HEAD,
which jj never sees. Use jj.

## Cost

`gstack-vcs branch` is one `jj log` query (about 50 ms). `gstack-skill-start`
asks once and hands the answer to the helpers it runs (`GSTACK_JJ_BRANCH`, valid
for the workspace named in `GSTACK_JJ_BRANCH_ROOT`), and `gstack-vcs sync` uses
shell builtins only when the view is current. A skill start takes about 0.2 s
longer than upstream gstack's. `gstack-vcs` runs under macOS's bash 3.2.

## What changed in the code

- `bin/gstack-vcs`: the jj adapter (`check`, `root`, `tip`, `branch`, `base`,
  `fork-point`, `repo`, `ensure-bookmark`, `push`, `sync`). Tests:
  `test/gstack-vcs.test.ts`.
- `lib/jj.ts`: `jjRoot`, `syncJjGitView`, `jjBranch`, `currentBranch` (git's
  answer, else the bookmark), `jjRun`, `vcs`, `jjUpdateFromBase`.
- Every TS bin imports `lib/jj-sync` first, and every bash bin that calls git runs
  `gstack-vcs sync`.
- Helpers that read the branch from git fall back to the bookmark
  (`currentBranch`).
- Writes on `/gstack-ship`'s path use jj: the preflight fetches with
  `jj git fetch` and rebases instead of merging (`jjUpdateFromBase`);
  `gstack-ship-release` commits release metadata with `jj commit <paths>` and
  pushes with `gstack-vcs push`; `gstack-post pr-create` passes the bookmark as
  `--head`. Each keeps its git code path for plain git repos, which gstack's own
  test fixtures use.
- Prompts: a `Version control (jj)` preamble section (full and lean) maps git
  writes to jj. Base detection uses `gstack-vcs base`. The core-pack templates
  (office-hours, autoplan, plan-ceo-review, plan-eng-review, review, qa, ship,
  careful) name jj for their writes and `gstack-vcs branch` for the branch.
- `/careful` also warns on `jj git push` to main/master, `--all`, `--deleted`,
  `jj op abandon` and `jj util gc`.

## Known limits

- `jj git push` runs no git hooks, so gstack's optional pre-push credential hook
  never fires under jj. `/gstack-ship` says so and relies on the Step 16 secret
  scan.
- Skills outside the core pack (design, iOS, release, ops, ...) still name git
  writes in their steps. The preamble's translation table covers them, but they
  are not reviewed line by line.
- Some rarely used helpers still write through git: the merge queue
  (`gstack-ship-queue land`), `release-stamp`/`restamp` (stamp-at-merge policies),
  and `regen`. They run against plain git refs and are not part of the default
  `/gstack-ship` flow.
- Claude Code's `isolation: "worktree"` (which `/plan-eng-review` suggests for
  parallel lanes) creates **git** worktrees. jj does not track them; prefer
  `jj workspace add` for parallel work, and gstack's helpers then see it through
  the git view above.
