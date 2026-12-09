import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import ignore, { type Ignore } from 'ignore';

import { languageFromPath } from '@/index';

/** Ignore file read in every searched directory, like `.prettierignore`. */
export const IGNORE_FILE = '.anylignore';

/** The files the arguments name, sorted and without duplicates. */
export type Expanded = {
  files: string[];
  /** Arguments that matched no file. */
  unmatched: string[];
};

type Rule = { base: string; matcher: Ignore };

const isGlob = (argument: string): boolean => /[*?[{]/u.test(argument);

/** `./src/a.vue` → `src/a.vue`, with `/` separators. */
const clean = (file: string): string => path.normalize(file).split(path.sep).join('/');

const stripDot = (pattern: string): string =>
  pattern.startsWith('./') ? pattern.slice(2) : pattern;

const readRules = (directory: string): Rule[] => {
  const rules: Rule[] = [];
  for (const name of ['.gitignore', IGNORE_FILE]) {
    const file = path.join(directory, name);
    if (existsSync(file)) {
      rules.push({
        base: path.resolve(directory),
        matcher: ignore().add(readFileSync(file, 'utf8'))
      });
    }
  }
  return rules;
};

const isIgnored = (rules: Rule[], file: string, directory: boolean): boolean =>
  rules.some(({ base, matcher }) => {
    const relative = path.relative(base, path.resolve(file)).split(path.sep).join('/');
    return relative !== '' && matcher.ignores(directory ? `${relative}/` : relative);
  });

/** Ignore rules of the parent directories of `root`, up to the Git root. */
const ancestorRules = (root: string): Rule[] => {
  const rules: Rule[] = [];
  let directory = path.resolve(root);
  while (!existsSync(path.join(directory, '.git'))) {
    const parent = path.dirname(directory);
    if (parent === directory) {
      break;
    }
    directory = parent;
    rules.unshift(...readRules(directory));
  }
  return rules;
};

/**
 * Supported files under `root` for which `keep` holds. Skips hidden files,
 * `node_modules`, and what `.gitignore` / `.anylignore` list.
 */
const search = (root: string, keep: (file: string) => boolean): string[] => {
  const found: string[] = [];
  const walk = (directory: string, inherited: Rule[]): void => {
    const rules = [...inherited, ...readRules(directory)];
    const entries = readdirSync(directory, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') {
        continue;
      }
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        if (!isIgnored(rules, file, true)) {
          walk(file, rules);
        }
      } else if (entry.isFile() && !isIgnored(rules, file, false)) {
        const cleaned = clean(file);
        if (languageFromPath(cleaned) !== undefined && keep(cleaned)) {
          found.push(cleaned);
        }
      }
    }
  };
  walk(root, ancestorRules(root));
  return found;
};

/** Supported files under the literal directory part of `pattern` that match it. */
const searchGlob = (pattern: string): string[] => {
  const normalized = stripDot(pattern);
  const segments = normalized.split('/');
  const literal = segments.slice(
    0,
    segments.findIndex(segment => isGlob(segment))
  );
  const base = literal.length === 0 ? '.' : literal.join('/');
  if (!existsSync(base) || !statSync(base).isDirectory()) {
    return [];
  }
  return search(base, file => path.matchesGlob(file, normalized));
};

/**
 * Expands file arguments the way Prettier does: files as given, directories
 * searched recursively, glob patterns expanded, and `!pattern` excluding.
 */
export const expand = (arguments_: string[]): Expanded => {
  const excludes = arguments_
    .filter(argument => argument.startsWith('!'))
    .map(argument => stripDot(argument.slice(1)));
  const isExcluded = (file: string) => excludes.some(pattern => path.matchesGlob(file, pattern));

  const files: Set<string> = new Set();
  const unmatched: string[] = [];
  for (const argument of arguments_) {
    if (argument.startsWith('!')) {
      continue;
    }
    let found: string[] = [];
    if (isGlob(argument)) {
      found = searchGlob(argument);
    } else if (existsSync(argument)) {
      found = statSync(argument).isDirectory() ? search(argument, () => true) : [clean(argument)];
    }
    // A pattern whose files are all excluded still matched.
    if (found.length === 0) {
      unmatched.push(argument);
    }
    for (const file of found) {
      if (!isExcluded(file)) {
        files.add(file);
      }
    }
  }
  const sorted = [...files];
  sorted.sort();
  return { files: sorted, unmatched };
};
