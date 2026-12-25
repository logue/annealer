import { define } from 'rstack';

import { readFileSync } from 'node:fs';
import path from 'node:path';

import { pluginFullerene } from '@c60/rspress';

/** Site metadata comes from the published library package. */
const packageJson = JSON.parse(
  readFileSync(path.join(import.meta.dirname, '../../packages/annealer/package.json'), 'utf-8')
) as {
  name: string;
  description: string;
  author: {
    name: string;
  };
  homepage: string;
};

/**
 * Rspress Config
 * To use this, you will need to install @rspress/core separately.
 *
 * @see {@link https://rstack.rs/guide/cli/doc | Doc Config}
 * @see {@link https://rspress.rs/api/ | Rspress Config}
 */
define.doc({
  // Directory settings
  root: 'src',
  // Output at the repository root: GitHub Pages serves /docs by default.
  outDir: '../../docs',
  // If the package name and repository name are different, correct them as needed.
  base: `/${packageJson.name.slice(packageJson.name.lastIndexOf('/') + 1)}/`,
  route: {
    exclude: ['components/**']
  },
  plugins: [pluginFullerene()],
  themeConfig: {
    socialLinks: [
      {
        icon: 'x',
        mode: 'link',
        content: 'https://x.com/logue256'
      },
      {
        icon: 'github',
        mode: 'link',
        content: packageJson.homepage
      },
      {
        icon: 'npm',
        mode: 'link',
        content: `https://www.npmjs.com/package/${packageJson.name}`
      }
    ],
    footer: {
      message:
        '<p>&copy; 2026 by <a href="https://v.logue.dev">Logue</a>.<br />Licensed under the <a href="https://opensource.org/license/mit">MIT License</a>.</p>'
    }
  },
  builderConfig: {
    // outDir is outside this package, so Rsbuild won't empty it on its own.
    output: { cleanDistPath: true }
  },
  // Site information settings
  title: packageJson.name,
  logo: '/logo.svg',
  logoText: 'annealer',
  description: packageJson.description,
  head: [['meta', { name: 'author', content: packageJson.author.name }]],
  lang: 'en',
  locales: [
    {
      lang: 'en',
      label: 'English',
      title: 'Annealer',
      description: 'Reorders HTML/Vue attributes by semantic meaning.'
    },
    {
      lang: 'ja',
      label: '日本語',
      title: 'Annealer',
      description: 'HTML/Vue の属性を意味に基づいて並べ替えるフォーマッター'
    },
    {
      lang: 'zh',
      label: '简体中文',
      title: 'Annealer',
      description: '按语义对 HTML/Vue 属性进行排序的格式化工具'
    }
  ],
  // generate llms.txt
  llms: true
});
