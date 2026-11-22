import { afterEach, beforeEach, describe, expect, it } from 'rstack/test';

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { expand, IGNORE_FILE } from '../files';

describe('expand', () => {
  let root: string;
  let cwd: string;

  beforeEach(() => {
    cwd = process.cwd();
    root = mkdtempSync(path.join(tmpdir(), 'anyl-files-'));
    for (const file of [
      'index.html',
      'src/App.vue',
      'src/style.css',
      'src/main.ts',
      'src/legacy/Old.vue',
      'src/generated/Gen.vue',
      'node_modules/pkg/a.vue',
      '.hidden/b.vue'
    ]) {
      mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      writeFileSync(path.join(root, file), '');
    }
    writeFileSync(path.join(root, '.gitignore'), 'generated/\n');
    process.chdir(root);
  });

  afterEach(() => {
    process.chdir(cwd);
    rmSync(root, { recursive: true, force: true });
  });

  it('searches directories, skipping hidden, node_modules and ignored files', () => {
    expect(expand(['.'])).toEqual({
      files: ['index.html', 'src/App.vue', 'src/legacy/Old.vue', 'src/style.css'],
      unmatched: []
    });
  });

  it('expands globs and exclusions', () => {
    expect(expand(['src/**/*.vue']).files).toEqual(['src/App.vue', 'src/legacy/Old.vue']);
    expect(expand(['src/*.vue']).files).toEqual(['src/App.vue']);
    expect(expand(['src/**/*.{vue,css}', '!src/legacy/**']).files).toEqual([
      'src/App.vue',
      'src/style.css'
    ]);
  });

  it('reports unmatched arguments', () => {
    const { files, unmatched } = expand(['src/**/*.scss', 'missing.html', 'index.html']);
    expect(files).toEqual(['index.html']);
    expect(unmatched).toEqual(['src/**/*.scss', 'missing.html']);
  });

  it('honors .anylignore', () => {
    writeFileSync(path.join(root, IGNORE_FILE), 'legacy/\n');
    expect(expand(['src']).files).toEqual(['src/App.vue', 'src/style.css']);
  });
});
