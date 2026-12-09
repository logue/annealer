import { describe, expect, rs, test } from 'rstack/test';

import {
  builtinClassOrder,
  builtinProfile,
  builtinStylesheetOrder,
  format,
  init,
  languageFromPath
} from '@/index';

describe('format', () => {
  test('orders HTML attributes by default', () => {
    expect(format('<a title="Home" href="/" id="home">Home</a>')).toBe(
      '<a id="home" title="Home" href="/">Home</a>'
    );
  });

  test('uses the Vue profile for Vue input', () => {
    expect(
      format('<template>\n<div @click="c" v-if="x" id="i"></div>\n</template>\n', {
        language: 'vue'
      })
    ).toBe('<template>\n<div v-if="x" id="i" @click="c" />\n</template>\n');
  });

  test('orders stylesheet declarations', () => {
    expect(format('a { color: red; display: block; }\n', { language: 'css' })).toBe(
      'a { display: block; color: red; }\n'
    );
  });

  test('accepts a profile as YAML text', () => {
    const profile = [
      'schemaVersion: 1',
      'name: custom',
      'groups:',
      '  - name: rest',
      '    fallback: true',
      '    sort: alphabetical'
    ].join('\n');
    expect(format('<a id="i" title="t" href="/">', { profile })).toBe(
      '<a href="/" id="i" title="t">'
    );
  });

  test('throws on invalid input and profiles', () => {
    expect(() => format('<a title="t')).toThrow(/unterminated/u);
    expect(() => format('<a>', { profile: 'schemaVersion: 2' })).toThrow(/schemaVersion/u);
  });

  test('orders classes with a class order', () => {
    const input = '<p class="p-3 m-4 lg:p-4 flex card">';
    expect(format(input)).toBe(input);
    expect(format(input, { classOrder: 'tailwind' })).toBe('<p class="card m-4 flex p-3 lg:p-4">');
    expect(() => format(input, { classOrder: 'name: x' })).toThrow(/class order|schemaVersion/u);
  });

  describe('plugin profiles', () => {
    /** Two packages that each put one attribute first; both extend `vue`. */
    const packages: Record<string, string> = {
      first:
        'schemaVersion: 1\nname: first\nextends: vue\ngroups:\n  - name: pinned\n    match: [basic]\n    after: global\n',
      second:
        'schemaVersion: 1\nname: second\nextends: vue\ngroups:\n  - name: pinned\n    match: [tab]\n'
    };
    const input = '<template>\n<code-mirror basic tab />\n</template>\n';
    const run = (plugins: string): string =>
      format(input, {
        language: 'vue',
        profile: `schemaVersion: 1\nname: app\nextends: vue\nplugin: [${plugins}]\n`,
        resolvePlugin: name => packages[name]
      });

    test('applies the profiles of the packages listed, the last one winning', () => {
      expect(run('first')).toContain('<code-mirror basic tab />');
      expect(run('first, second')).toContain('<code-mirror tab basic />');
      expect(run('second, first')).toContain('<code-mirror basic tab />');
    });

    test('tells resolvePlugin which package names a package', () => {
      const calls: [string, string | undefined][] = [];
      const profile = 'schemaVersion: 1\nname: app\nplugin: kit\n';
      format(input, {
        language: 'vue',
        profile,
        resolvePlugin: (name, from) => {
          calls.push([name, from]);
          return name === 'kit' ? 'schemaVersion: 1\nplugin: first\n' : packages[name];
        }
      });
      expect(calls).toEqual([
        ['kit', undefined],
        ['first', 'kit']
      ]);
    });

    test('throws for a package without a profile', () => {
      expect(() => run('missing')).toThrow(/plugin `missing` not found/u);
      const profile = 'schemaVersion: 1\nname: app\nextends: vue\nplugin: first\n';
      expect(() => format(input, { language: 'vue', profile })).toThrow(/plugin `first`/u);
    });

    describe('version pins', () => {
      const versioned: Record<string, string> = {
        first: `${packages.first}version: '1.2'\n`
      };
      const pinned = (entry: string, onWarning?: (message: string) => void): string =>
        format(input, {
          language: 'vue',
          profile: `schemaVersion: 1\nname: app\nextends: vue\nplugin: ['${entry}']\n`,
          resolvePlugin: name => versioned[name],
          onWarning
        });

      test('applies a package whose rule version matches the pin', () => {
        const onWarning = rs.fn();
        for (const entry of ['first', 'first@1', 'first@1.2']) {
          expect(pinned(entry, onWarning)).toContain('<code-mirror basic tab />');
        }
        expect(onWarning).not.toHaveBeenCalled();
      });

      test('skips a package of another rule version with a warning', () => {
        const messages: string[] = [];
        // Without `first`, `tab` and `basic` keep their order in the fallback group.
        const output = format('<template>\n<code-mirror tab basic />\n</template>\n', {
          language: 'vue',
          profile: "schemaVersion: 1\nname: app\nextends: vue\nplugin: ['first@2']\n",
          resolvePlugin: name => versioned[name],
          onWarning: message => {
            messages.push(message);
          }
        });
        expect(output).toContain('<code-mirror tab basic />');
        expect(messages).toEqual([
          'plugin `first@2` skipped: the profile of `first` has version `1.2`'
        ]);
      });

      test('warns on the console by default', () => {
        const warn = rs.spyOn(console, 'warn').mockImplementation(rs.fn());
        try {
          pinned('first@2');
          expect(warn).toHaveBeenCalledWith(expect.stringContaining('`first@2` skipped'));
        } finally {
          warn.mockRestore();
        }
      });

      test('throws for a malformed pin', () => {
        expect(() => pinned('first@v1')).toThrow(/invalid `plugin`/u);
      });
    });
  });

  test('init can be awaited before formatting', async () => {
    await init();
    expect(format('<br>')).toBe('<br />');
  });
});

describe('helpers', () => {
  test('languageFromPath', () => {
    expect(languageFromPath('src/App.vue')).toBe('vue');
    expect(languageFromPath('style.SCSS')).toBe('scss');
    expect(languageFromPath('README.md')).toBeUndefined();
    expect(languageFromPath('Makefile')).toBeUndefined();
  });

  test('builtinProfile returns YAML', () => {
    expect(builtinProfile('vue')).toMatch(/^schemaVersion: 1$/mu);
  });

  test('builtinStylesheetOrder returns YAML', () => {
    expect(builtinStylesheetOrder('default')).toMatch(/^name: default$/mu);
  });

  test('stylesheetOrder overrides the stylesheet order', () => {
    const order =
      'schemaVersion: 1\nname: own\ngroups:\n  - name: color\n    match: [color]\n  - name: rest\n    fallback: true\n';
    expect(format('a{display:block;color:red}', { language: 'css', stylesheetOrder: order })).toBe(
      'a{color:red;display:block}'
    );
  });

  test('builtinClassOrder returns YAML', () => {
    expect(builtinClassOrder('tailwind')).toMatch(/^name: tailwind$/mu);
  });
});
