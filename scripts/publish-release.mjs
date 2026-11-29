#!/usr/bin/env node
/**
 * Publish every publishable package whose current version isn't already on npm.
 *
 * Run from the Release workflow (.github/workflows/release.yml) after a
 * v*.*.* tag is pushed. Each package's version was already set by
 * scripts/bump-release.mjs (run locally before tagging), so this script
 * only needs to publish, skipping versions npm already has.
 */
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { findPublishablePackages } from "./lib/publishable-packages.mjs";

const rootDir = join(import.meta.dirname, "..");
const packages = findPublishablePackages(rootDir);

function alreadyPublished(name, version) {
  try {
    execFileSync("npm", ["view", `${name}@${version}`, "version"], {
      stdio: "pipe",
    });
    return true;
  } catch {
    return false;
  }
}

for (const { dir, pkg } of packages) {
  if (alreadyPublished(pkg.name, pkg.version)) {
    console.log(`Skipping ${pkg.name}@${pkg.version} (already published)`);
    continue;
  }
  console.log(`Publishing ${pkg.name}@${pkg.version}`);
  execFileSync("npm", ["publish", "--access", "public"], {
    cwd: join(rootDir, dir),
    stdio: "inherit",
  });
}
