# Why: feat-rfc-0055-npm-release-workflow

<!-- reasongraph:v1 generated 2026-11-29 — review before sharing; edit freely, edits are preserved -->

## Intent
Add a tag-triggered npm release workflow with tooling to version all publishable packages. Close gaps in open-source governance files and published package metadata.

## Decisions

### Route code-of-conduct reports through the GitHub issue tracker
Status: discussed
Touches: `CODE_OF_CONDUCT.md`

The placeholder contact did not provide a usable reporting route. The file now points to the repository's GitHub issue tracker.

### Record the missing RFC-0052 and RFC-0053 changelog entries
Status: discussed
Touches: `CHANGELOG.md`

The changelog omitted two completed RFCs. Entries were added to keep the release history aligned with shipped changes.

### Add npm registry metadata to every published package
Status: discussed
Touches: `packages/*/package.json`

All 10 published packages lacked license and repository metadata, among other registry links. Each package now declares these fields, including its monorepo directory, so npm can display package licensing and source links.

### Trigger npm publishing from version tag pushes
Status: directed
Touches: `.github/workflows/release.yml`

The release workflow runs only when a `v*.*.*` tag is pushed. This keeps releases explicitly initiated and separates publishing from ordinary merges.

### Bump package versions locally before creating a release tag
Status: directed
Touches: `scripts/bump-release.mjs`

The script updates every package marked with `publishConfig`, then commits and pushes the version change and tag. This puts release versions in the tagged source before CI publishes them.

### Discover publishable packages from package metadata
Status: discussed
Touches: `scripts/lib/publishable-packages.mjs`, `scripts/bump-release.mjs`, `scripts/publish-release.mjs`, `.github/workflows/release.yml`

The workspace includes packages that are not published, so workspace membership alone cannot define the release set. A shared helper selects packages by the presence of `publishConfig`, avoiding duplicate hardcoded package lists in local and CI release paths.

### Publish only package versions absent from npm
Status: discussed
Touches: `scripts/publish-release.mjs`, `.github/workflows/release.yml`

The CI publishing script checks whether each package version already exists and skips existing versions. This makes retries idempotent and avoids republishing versions already present.

### Keep the CI release workflow read-only apart from npm publishing
Status: discussed
Touches: `.github/workflows/release.yml`

Version updates happen before tagging, so CI only needs to check out, build, and publish the tagged package contents. The workflow does not write versions or push branches, and uses read-only repository contents permission.

### Document the release procedure in a project-local skill
Status: directed
Touches: `.claude/skills/npm-release/SKILL.md`, `scripts/bump-release.mjs`

The release tool performs real Git mutations and triggers publishing through its tag. The project-local skill documents the procedure and requires explicit confirmation before running it.

### Keep RFC-0055 approved until a real release is verified
Status: discussed
Touches: `.spec/rfc/0055-npm-release-workflow.md`, `.spec/ROADMAP.md`, `.spec/TASK_TRACKING.md`

Local YAML and script checks do not verify a real tag-triggered publish. The RFC remains Approved until the release flow is exercised with the required npm credential and its CI results are confirmed.

### Record the unpublished Vue package as an unresolved release gap
Status: discussed
Touches: `.spec/rfc/0055-npm-release-workflow.md`

A registry lookup returned 404 for `@calenderjs/vue@0.3.1`, while the other nine discovered package versions were present. The discrepancy was recorded rather than treating prior local build checks as proof of publication.

### Refuse release bumps when the working tree is dirty
Status: agent-initiated — not requested in plan or prompts
Touches: `scripts/bump-release.mjs`

The release script creates a commit and tag. It refuses to proceed with uncommitted changes so unrelated work is not silently included in a release.
