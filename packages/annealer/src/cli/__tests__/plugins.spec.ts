import { afterEach, beforeEach, describe, expect, it } from 'rstack/test';

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { pluginResolver } from '../plugins';

describe('pluginResolver', () => {
  let root: string;

  const write = (file: string, text: string): void => {
    const target = path.join(root, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, text);
  };

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'anyl-plugins-'));
    write('node_modules/vue-codemirror6/annealer.yaml', 'name: vue-codemirror6\n');
    write('node_modules/@scope/kit/annealer.yaml', 'name: kit\n');
    write('node_modules/@scope/kit/node_modules/inner/annealer.yaml', 'name: inner\n');
    write('node_modules/no-profile/package.json', '{}');
    mkdirSync(path.join(root, 'apps/web'), { recursive: true });
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('reads annealer.yaml of the package, searching parent directories', () => {
    const resolve = pluginResolver(path.join(root, 'apps/web'));
    expect(resolve('vue-codemirror6')).toBe('name: vue-codemirror6\n');
    expect(resolve('@scope/kit')).toBe('name: kit\n');
  });

  it('returns undefined for a package without a profile', () => {
    const resolve = pluginResolver(root);
    expect(resolve('no-profile')).toBeUndefined();
    expect(resolve('missing')).toBeUndefined();
    // Only reachable from the package that depends on it.
    expect(resolve('inner')).toBeUndefined();
  });

  it('looks a package named by another package up from that package', () => {
    const resolve = pluginResolver(root);
    expect(resolve('@scope/kit')).toBe('name: kit\n');
    expect(resolve('inner', '@scope/kit')).toBe('name: inner\n');
  });

  it('rejects names that are not package names', () => {
    const resolve = pluginResolver(path.join(root, 'apps/web'));
    for (const name of ['', '../vue-codemirror6', './x', 'a/b', '@scope', '@/kit', 'x@1.0.0']) {
      expect(resolve(name)).toBeUndefined();
    }
  });
});
