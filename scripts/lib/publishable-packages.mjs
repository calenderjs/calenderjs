import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Finds every package under packages/* that has a "publishConfig" field.
 * Returns [{ dir: "packages/<name>", pkgPath, pkg }], sorted by dir name.
 */
export function findPublishablePackages(rootDir) {
  const root = join(rootDir, "packages");
  const dirs = readdirSync(root).filter((name) =>
    statSync(join(root, name)).isDirectory(),
  );

  const publishable = [];
  for (const name of dirs.sort()) {
    const pkgPath = join(root, name, "package.json");
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
      if (pkg.publishConfig) {
        publishable.push({ dir: join("packages", name), pkgPath, pkg });
      }
    } catch {
      // no package.json or invalid JSON — not a package, skip
    }
  }
  return publishable;
}
