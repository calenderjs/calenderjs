# Why: docs-agents-md-branch-workflow-rule

<!-- reasongraph:v1 generated 2026-11-29 — review before sharing; edit freely, edits are preserved -->

## Intent

Review and repair the release flow by updating its CLI dependency and documenting the repository’s agent branch workflow.

## Decisions

### Update the release CLI dependency to 0.1.15

Status: discussed
Touches: `package.json`, `pnpm-lock.yaml`

The lockfile resolved version 0.1.0 even though the dependency range allowed newer 0.1.x releases. Version 0.1.15 provides the JSON output and plan command expected by the release workflow.

### Document the CLI version-reporting mismatch

Status: discussed
Touches: `/Users/albert.li/.claude/skills/qingniao-release/SKILL.md`

The installed package metadata and lockfile confirmed version 0.1.15, while the CLI’s version command reported 0.1.0. The skill records this mismatch so the command output is not mistaken for a failed dependency update.

### Allow a named actor to bypass the main branch ruleset

Status: discussed
Touches: `GitHub repository ruleset Protect main`

The release CLI pushes its release commit and tag directly to the main branch, while the ruleset requires pull requests and status checks. The ruleset was changed to allow the configured actor to bypass it; other write actors remain subject to the existing requirements.

Risk: The configured actor’s credentials can bypass the branch protections for direct pushes.

### Require feature branches and pull requests for agent changes

Status: directed
Touches: `AGENTS.md`

The repository instructions now codify feature branch to pull request to main as the standard workflow for agent changes, with direct release pushes as the named exception. This makes the workflow explicit for future sessions.

### Retry isolated E2E failures on documentation-only changes

Status: discussed
Touches: `AGENTS.md`

The agent retried the E2E job after 167 of 168 tests passed and the change was limited to documentation. The isolated failure matched a prior retry-cleared failure pattern; the retry result is not included here.

Considered/rejected: Blocking the documentation change on the first isolated E2E failure was deferred while the failed job was rerun.
Risk: Retries can hide intermittent E2E instability if they replace investigation of recurring failures.
Reviewer attention: Confirm the rerun result and investigate repeated isolated E2E failures separately.
