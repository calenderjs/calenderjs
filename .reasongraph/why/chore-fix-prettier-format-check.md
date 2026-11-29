# Why: chore-fix-prettier-format-check

<!-- reasongraph:v1 generated 2026-11-29 — review before sharing; edit freely, edits are preserved -->

## Intent
Restore the repository’s Prettier check so the release workflow can proceed.

## Decisions

### Reformat the 17 source files reported by Prettier
Status: discussed
Touches: `packages/`, `skills/`

The scoped check reported 17 formatting failures in source files. Formatting those files made `pnpm format:check` pass; the transcript does not establish a more specific rationale for reformatting.

### Exclude tool-owned state from formatting changes
Status: discussed
Touches: `.prettierignore`, `.issuegraph/`, `.reasongraph/`, `.impeccable/`

Tool-owned state was identified as unsafe to include in a blanket Prettier write, so the formatting command was scoped to reported source files. No `.prettierignore` change was made.

### Publish the formatting change for review
Status: discussed
Touches: `packages/`, `skills/`

The formatting commit was pushed on a feature branch and submitted for review. CI was still running at the end of the transcript.

Risk: The transcript shows conflicting repository state: formatting was reported as passing with no working-tree diff, but a separate formatting commit was later found and pushed. Review should verify the PR diff contains only intended changes.
