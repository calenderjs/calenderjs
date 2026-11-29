#!/usr/bin/env node
/**
 * Bump every publishable package to a given version, commit, tag, and push.
 *
 * Usage: node scripts/bump-release.mjs <version>
 *   e.g. node scripts/bump-release.mjs 0.3.2
 *
 * Finds every package under packages/* that has a "publishConfig" field,
 * writes the given version into each one, commits, tags v<version>, and
 * pushes the commit + tag. Pushing the tag is what triggers
 * .github/workflows/release.yml to publish to npm.
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { findPublishablePackages } from "./lib/publishable-packages.mjs";

const version = process.argv[2];
if (!version || !/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version)) {
  console.error("Usage: node scripts/bump-release.mjs <version>  (e.g. 0.3.2)");
  process.exit(1);
}

function run(cmd, args) {
  console.log(`$ ${cmd} ${args.join(" ")}`);
  execFileSync(cmd, args, { stdio: "inherit" });
}

const rootDir = join(import.meta.dirname, "..");
const packages = findPublishablePackages(rootDir);
if (packages.length === 0) {
  console.error("No publishable packages found (none have publishConfig).");
  process.exit(1);
}

const status = execFileSync("git", ["status", "--porcelain"], {
  cwd: rootDir,
  encoding: "utf8",
});
if (status.trim() !== "") {
  console.error(
    "Working tree has uncommitted changes. Commit or stash them before releasing, so the release commit only contains the version bump.",
  );
  process.exit(1);
}

console.log(`Bumping ${packages.length} package(s) to ${version}:`);
for (const { dir, pkgPath, pkg } of packages) {
  console.log(`  - ${pkg.name} (${dir})`);
  pkg.version = version;
  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");
}

const changedFiles = packages.map((p) => p.pkgPath);
run("git", ["add", ...changedFiles]);
run("git", ["commit", "-m", `chore(release): bump published packages to ${version}`]);
run("git", ["tag", `v${version}`]);
run("git", ["push", "origin", "HEAD"]);
run("git", ["push", "origin", `v${version}`]);

console.log(
  `\nDone. Pushed commit + tag v${version} — the Release workflow will pick up the tag and publish to npm.`,
);
