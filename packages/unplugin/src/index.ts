import { createUnplugin } from 'unplugin';

import type { Options } from '@/types/Options';

import { unpluginFactory } from '@/core';

export type { AnnealerOverride, Options } from '@/types/Options';

/**
 * Checks (or, with `fix`, rewrites) the attribute and declaration order of
 * HTML, Vue and stylesheet sources as the bundler loads them. The code passed
 * on to the rest of the pipeline is never changed.
 *
 * Pick the bundler from the default export (`Annealer.vite(…)`), or import a
 * subpath (`@annealer/unplugin/vite`).
 */
export const unplugin = /* #__PURE__ */ createUnplugin<Options | undefined, false>(unpluginFactory);

export default unplugin;
