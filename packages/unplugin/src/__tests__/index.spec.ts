import { afterEach, beforeEach, describe, expect, it, rs } from 'rstack/test';

import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { createFilter, type FilterPattern } from '@rollup/pluginutils';

import { unpluginFactory } from '../core';

import type { Options as AnnealerPluginOptions } from '../types/Options';
import type { UnpluginBuildContext, UnpluginContext, UnpluginContextMeta } from 'unplugin';

const UNSORTED = '<a href="/" id="home" class="link">Home</a>\n';

type TransformHook = {
  filter: { id: { include: FilterPattern; exclude: FilterPattern } };
  handler: (
    this: Partial<UnpluginBuildContext & UnpluginContext>,
    code: string,
    id: string
  ) => Promise<void>;
};

/**
 * Runs the plugin's `transform` hook as a bundler would (the id filter
 * first, then the handler) and collects its warnings.
 */
const transform = async (
  code: string,
  id: string,
  options: AnnealerPluginOptions = {}
): Promise<string[]> => {
  const plugin = unpluginFactory(options, { framework: 'vite' } as UnpluginContextMeta);
  const hook = plugin.transform as unknown as TransformHook;
  if (!createFilter(hook.filter.id.include, hook.filter.id.exclude)(id)) {
    return [];
  }
  const warnings: string[] = [];
  const context = {
    warn: (message: unknown) => {
      warnings.push(String(message));
    }
  };
  await hook.handler.call(context, code, id);
  return warnings;
};

describe('unplugin-annealer', () => {
  let directory: string;

  beforeEach(async () => {
    directory = await mkdtemp(path.join(tmpdir(), 'annealer-vite-'));
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it('warns about a file that is not ordered', async () => {
    const warnings = await transform(UNSORTED, path.join(directory, 'App.vue'));
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('App.vue');
  });

  it('stays quiet for an ordered file', async () => {
    const file = path.join(directory, 'App.vue');
    await transform(UNSORTED, file, { fix: true });
    const sorted = await readFile(file, 'utf8');
    expect(await transform(sorted, file)).toEqual([]);
  });

  it('writes the ordered source back with `fix`', async () => {
    const file = path.join(directory, 'App.vue');
    await writeFile(file, UNSORTED);
    const warnings = await transform(UNSORTED, file, { fix: true });
    expect(warnings).toEqual([]);
    const written = await readFile(file, 'utf8');
    expect(written).not.toBe(UNSORTED);
    expect(written.indexOf('id=')).toBeLessThan(written.indexOf('href='));
  });

  it('never writes for an id with a query (Vue sub-requests)', async () => {
    const file = path.join(directory, 'App.vue');
    await writeFile(file, UNSORTED);
    const warnings = await transform(
      '.a { color: red; display: block; }',
      `${file}?vue&type=style&index=0&lang.css`,
      {
        fix: true
      }
    );
    expect(warnings).toEqual([]);
    expect(await readFile(file, 'utf8')).toBe(UNSORTED);
  });

  it('ignores unsupported files, excluded files and virtual modules', async () => {
    expect(await transform(UNSORTED, path.join(directory, 'main.ts'))).toEqual([]);
    expect(await transform(UNSORTED, path.join(directory, 'node_modules/x/App.vue'))).toEqual([]);
    expect(await transform(UNSORTED, '\0virtual:App.vue')).toEqual([]);
  });

  it('warns instead of failing on input it cannot format', async () => {
    const file = path.join(directory, 'Broken.vue');
    await writeFile(file, '<div class="a"');
    const warnings = await transform('<div class="a"', file, { fix: true });
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatch(/^skipped .*unterminated/u);
    expect(await readFile(file, 'utf8')).toBe('<div class="a"');
  });

  it('prints the file counts once per build', async () => {
    const info = rs.spyOn(console, 'info').mockImplementation(rs.fn());
    try {
      const plugin = unpluginFactory({}, { framework: 'vite' } as UnpluginContextMeta);
      const { handler } = plugin.transform as unknown as TransformHook;
      const buildEnd = plugin.buildEnd as unknown as () => void;
      const context = { warn: rs.fn() };
      await handler.call(context, UNSORTED, path.join(directory, 'App.vue'));
      await handler.call(context, UNSORTED, path.join(directory, 'App.vue'));
      await handler.call(context, '<p>x</p>\n', path.join(directory, 'index.html'));
      await handler.call(context, '<div class="a"', path.join(directory, 'Broken.vue'));
      buildEnd();
      buildEnd();
      expect(info).toHaveBeenCalledTimes(1);
      expect(info.mock.calls[0]?.[0]).toContain('Total: 3, processed: 2, skipped: 1');
    } finally {
      info.mockRestore();
    }
  });

  describe('formatOptions and overrides', () => {
    const CLASSES = '<div class="p-px grow"></div>\n';

    it('passes formatOptions to every file', async () => {
      const options = { formatOptions: { classOrder: 'tailwind' } };
      expect(await transform(CLASSES, path.join(directory, 'App.vue'), options)).toHaveLength(1);
      expect(await transform(CLASSES, path.join(directory, 'index.html'))).toEqual([]);
    });

    it('applies an override only to the files it matches', async () => {
      const options: AnnealerPluginOptions = {
        overrides: [{ files: /\.vue$/u, formatOptions: { classOrder: 'tailwind' } }]
      };
      expect(await transform(CLASSES, path.join(directory, 'App.vue'), options)).toHaveLength(1);
      expect(await transform(CLASSES, path.join(directory, 'index.html'), options)).toEqual([]);
    });

    it('lets the last matching override win', async () => {
      const options: AnnealerPluginOptions = {
        formatOptions: { classOrder: 'tailwind' },
        overrides: [
          { files: /\.vue$/u, formatOptions: { classOrder: 'bootstrap' } },
          { files: /legacy\//u, exclude: /keep\//u, formatOptions: { classOrder: 'tailwind' } }
        ]
      };
      // bootstrap ranks neither class, so their order stays.
      expect(await transform(CLASSES, path.join(directory, 'App.vue'), options)).toEqual([]);
      expect(
        await transform(CLASSES, path.join(directory, 'legacy/App.vue'), options)
      ).toHaveLength(1);
      expect(
        await transform(CLASSES, path.join(directory, 'legacy/keep/App.vue'), options)
      ).toEqual([]);
    });

    it('treats another extension as a language set by an override', async () => {
      const options: AnnealerPluginOptions = {
        overrides: [{ files: /\.tpl$/u, formatOptions: { language: 'html' } }]
      };
      expect(await transform(UNSORTED, path.join(directory, 'page.tpl'), options)).toHaveLength(1);
      expect(await transform(UNSORTED, path.join(directory, 'page.txt'), options)).toEqual([]);
    });
  });

  describe('plugin profiles', () => {
    const INPUT = '<template>\n  <code-mirror basic tab />\n</template>\n';
    const PROFILE = 'schemaVersion: 1\nname: app\nextends: vue\nplugin: widget\n';

    beforeEach(async () => {
      await mkdir(path.join(directory, 'node_modules/widget'), { recursive: true });
      await writeFile(
        path.join(directory, 'node_modules/widget/annealer.yaml'),
        'schemaVersion: 1\nname: widget\ngroups:\n  - name: widget\n    match: [tab]\n    after: global\n'
      );
    });

    /** Runs a Vite build rooted at `directory`, formatting `file` with `fix`. */
    const build = async (file: string, options: AnnealerPluginOptions): Promise<string[]> => {
      const plugin = unpluginFactory({ fix: true, ...options }, {
        framework: 'vite'
      } as UnpluginContextMeta);
      const vite = plugin.vite as { configResolved: (config: object) => void };
      vite.configResolved({ command: 'build', root: directory });
      const { handler } = plugin.transform as unknown as TransformHook;
      const warnings: string[] = [];
      await handler.call(
        {
          warn: (message: unknown) => {
            warnings.push(String(message));
          }
        },
        INPUT,
        file
      );
      return warnings;
    };

    it('reads the packages a profile names from node_modules under the root', async () => {
      const file = path.join(directory, 'src/App.vue');
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, INPUT);
      expect(await build(file, { formatOptions: { profile: PROFILE } })).toEqual([]);
      expect(await readFile(file, 'utf8')).toContain('<code-mirror tab basic />');
    });

    it('uses resolvePlugin when given', async () => {
      const file = path.join(directory, 'App.vue');
      await writeFile(file, INPUT);
      const warnings = await build(file, {
        formatOptions: {
          profile: PROFILE,
          resolvePlugin: name => new Map<string, string>().get(name)
        }
      });
      expect(warnings).toHaveLength(1);
      expect(warnings[0]).toContain('plugin `widget` not found');
    });

    it('prints a version mismatch once and keeps formatting', async () => {
      const warn = rs.spyOn(console, 'warn').mockImplementation(rs.fn());
      try {
        const plugin = unpluginFactory(
          { formatOptions: { profile: PROFILE.replace('plugin: widget', 'plugin: widget@2') } },
          { framework: 'vite' } as UnpluginContextMeta
        );
        const vite = plugin.vite as { configResolved: (config: object) => void };
        vite.configResolved({ command: 'build', root: directory });
        const { handler } = plugin.transform as unknown as TransformHook;
        const context = { warn: rs.fn() };
        await handler.call(context, INPUT, path.join(directory, 'A.vue'));
        await handler.call(context, INPUT, path.join(directory, 'B.vue'));
        expect(warn).toHaveBeenCalledTimes(1);
        expect(warn.mock.calls[0]?.[0]).toContain(
          'plugin `widget@2` skipped: the profile of `widget` declares no `version`'
        );
        // Formatting goes on without the package: `basic tab` is already in order.
        expect(context.warn).not.toHaveBeenCalled();
      } finally {
        warn.mockRestore();
      }
    });
  });
});
