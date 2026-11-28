// Sets one release version on everything that is published: the npm packages
// in `packages/*` (private ones are skipped) and the Rust crates in `crates/*`,
// then refreshes the workspace entries in Cargo.lock and regenerates
// CHANGELOG.md with auto-changelog (expected to be installed globally).
//
// Usage: pnpm run release:version <version>

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const version = process.argv[2];

// SemVer 2.0.0, optionally with pre-release and build metadata.
const SEMVER = /^\d+\.\d+\.\d+(?:-[\da-z-]+(?:\.[\da-z-]+)*)?(?:\+[\da-z-]+(?:\.[\da-z-]+)*)?$/iu;
if (version === undefined || !SEMVER.test(version)) {
  console.error('usage: pnpm run release:version <version>   (e.g. 0.3.0, 1.0.0-beta.1)');
  process.exit(1);
}

/** Subdirectories of `directory` (relative to the root) that contain `file`. */
const members = (directory, file) =>
  readdirSync(`${root}${directory}`, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && existsSync(`${root}${directory}/${entry.name}/${file}`))
    .map(entry => `${directory}/${entry.name}/${file}`);

for (const path of members('packages', 'package.json')) {
  const manifest = JSON.parse(readFileSync(`${root}${path}`, 'utf8'));
  if (manifest.private === true) {
    continue;
  }
  const previous = manifest.version;
  manifest.version = version;
  writeFileSync(`${root}${path}`, `${JSON.stringify(manifest, undefined, 2)}\n`);
  console.log(`${path}: ${previous} -> ${version}`);
}

for (const path of members('crates', 'Cargo.toml')) {
  const toml = readFileSync(`${root}${path}`, 'utf8');
  // The first `version` key of the [package] table.
  const pattern = /(\[package\][^[]*?\nversion\s*=\s*")([^"]*)(")/u;
  const previous = pattern.exec(toml)?.[2];
  if (previous === undefined) {
    throw new Error(`${path}: no version in [package]`);
  }
  writeFileSync(`${root}${path}`, toml.replace(pattern, `$1${version}$3`));
  console.log(`${path}: ${previous} -> ${version}`);
}

// Only the workspace members' own entries; dependencies stay as locked.
execFileSync('cargo', ['update', '--workspace', '--offline'], { cwd: root, stdio: 'inherit' });

// The root package.json has no version, so pass it explicitly instead of `-p`.
try {
  execFileSync('auto-changelog', ['--latest-version', version, '--commit-limit', 'false'], {
    cwd: root,
    stdio: 'inherit'
  });
  console.log(`CHANGELOG.md: ${version}`);
} catch (error) {
  if (error.code !== 'ENOENT') {
    throw error;
  }
  console.warn('auto-changelog not found; CHANGELOG.md was not updated (npm i -g auto-changelog).');
}
