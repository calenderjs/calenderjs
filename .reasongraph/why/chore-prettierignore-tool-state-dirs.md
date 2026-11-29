# Why: chore-prettierignore-tool-state-dirs

<!-- reasongraph:v1 generated 2026-11-29 — review before sharing; edit freely, edits are preserved -->

## Intent
Exclude tool-owned local state files from Prettier checks so formatting validation only covers project files.

## Decisions

### Ignore tool-owned state directories in Prettier
Status: discussed
Touches: `.prettierignore`

The recursive Prettier check scanned ignored local state files and failed on four files. Adding `.reasongraph` and `.impeccable` to the ignore list made `pnpm format:check` pass.

Considered/rejected: Relying on `.gitignore` was ineffective with the configured Prettier invocation.
