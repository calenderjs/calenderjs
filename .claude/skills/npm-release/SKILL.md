---
name: npm-release
description: Drives this repo's CI-based npm release (RFC-0055) — bumping all publishable package versions, tagging, and pushing to trigger .github/workflows/release.yml. Use when the user asks to release, publish a new version, cut a release, or bump the published package versions.
---

# npm release (RFC-0055)

This repo's npm publish path is: bump all publishable packages' versions
locally with `scripts/bump-release.mjs`, commit + tag + push, and let
`.github/workflows/release.yml` (triggered by the `v*.*.*` tag) build and
`npm publish` each package on GitHub's runners using the `NPM_TOKEN` repo
secret.

This is separate from `qingniao` (`pnpm release`), which remains the
interactive local-publish path. Neither replaces the other — see RFC-0055
(`.spec/rfc/completed/0055-npm-release-workflow.md` once archived, or
`.spec/rfc/0055-npm-release-workflow.md` while still active) for why.

## The rule: never run the bump-and-tag step without explicit consent

`scripts/bump-release.mjs <version>` commits, tags, and **pushes** — it is a
real, public release action the moment it runs. Treat it exactly like
`qingniao`'s mutating step: only run it on an explicit instruction naming the
version (e.g. "release 0.3.2", "cut v0.3.2"), never inferred from "ship it"
or a passing CI run elsewhere.

## Step 1 — Check what would change (safe, read-only)

```bash
node -e "
import('./scripts/lib/publishable-packages.mjs').then(({findPublishablePackages}) => {
  for (const {pkg, dir} of findPublishablePackages('.')) {
    console.log(pkg.name + '@' + pkg.version, 'at', dir);
  }
});
"
```

Shows every package that would be bumped and its current version. Report
this to the user before asking for the target version if they haven't named
one yet.

## Step 2 — Confirm the working tree is clean

`bump-release.mjs` refuses to run if `git status --porcelain` is non-empty,
so the release commit only contains the version bump. If it's dirty, tell
the user what's uncommitted rather than stashing or committing it yourself.

## Step 3 — Run it, only with explicit consent

```bash
node scripts/bump-release.mjs <version>
```

This, in order:
1. Writes `<version>` into every publishable package's `package.json`.
2. `git add` those files, `git commit`.
3. `git tag v<version>`.
4. `git push origin HEAD` then `git push origin v<version>`.

The tag push triggers the Release workflow on GitHub Actions, which builds
and publishes each package that isn't already at that version on npm
(`npm view <pkg>@<version>` gate, so re-running after a partial failure is
safe — it skips what's already published).

## Step 4 — Watch the workflow, report the result

```bash
gh run list --workflow=release.yml --limit=1
gh run watch <run-id>
```

Report which packages actually published vs. were skipped (already
published) vs. failed. Do not report "released" until you've seen the
workflow's actual terminal status — same discipline as any other CI check
in this repo (AGENTS.md's "禁止把代码已写/已提交报告为已完成").

## Known gap (as of RFC-0055)

`@calenderjs/vue` was never actually published to npm despite earlier RFCs
(0046, 0053) claiming it had landed — confirmed via `npm view @calenderjs/vue`
returning 404. The first real tag push after RFC-0055 lands will publish it
for the first time (not a "skip, already published" case). If it fails,
that's a new problem to diagnose, not a regression.

## Never run this yourself speculatively

Do not run `bump-release.mjs` to "test" it, verify it works, or because a
PR merged. It has no dry-run mode — every invocation is a real release.
