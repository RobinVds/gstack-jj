import type { TemplateContext } from '../types';

/**
 * Version control under the gstack-jj fork (docs/JJ.md): every repository is a
 * Jujutsu (jj) repository. Reads go through git (jj keeps a git view at @-, and
 * `gstack-vcs sync` gives secondary workspaces one); every write goes through
 * jj. This block is the translation key for the git writes the skills' steps
 * still name, so it stays in every tier.
 */
export function generateVersionControl(ctx: TemplateContext): string {
  const vcs = `${ctx.paths.binDir}/gstack-vcs`;
  return `## Version control (jj)

This fork runs on Jujutsu. \`JJ: ok\` above: read with git as written (\`diff\`, \`log\`, \`show\`, \`merge-base\` see jj's commits; HEAD is \`@-\`), but write only with jj. \`JJ: missing\`: stop before any commit, push or PR and ask the user to run \`jj git init --colocate\`.

| A step says | Run |
|---|---|
| \`git add\` + \`git commit -m M [paths]\` | \`jj commit -m M [paths]\` (no staging; paths limit it) |
| amend / fixup | \`jj squash\` |
| \`git fetch\` + \`git merge origin/<base>\` | \`jj git fetch --branch <base>\` + \`jj rebase -b @ -d <base>@origin\` |
| \`git push\` | \`${vcs} push <branch>\` |
| current branch | \`${vcs} branch\` (base: \`${vcs} base\`) |
| \`gh pr view\`/\`gh pr checks\` with no PR | add the branch: \`gh pr view <branch>\` |

Never run \`git add\`, \`commit\`, \`push\`, \`merge\`, \`rebase\`, \`stash\`, \`checkout\`, \`switch\`, \`reset\` or \`restore\`. Undo a jj mistake with \`jj undo\`.`;
}
