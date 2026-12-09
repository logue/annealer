import { existsSync, readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';

/** `name` or `@scope/name`, without path tricks. */
const PACKAGE_NAME = /^(?:@[^./\\@][^/\\@]*\/)?[^./\\@][^/\\@]*$/u;

/**
 * A `resolvePlugin` for `format` that reads `node_modules/<name>/annealer.yaml`
 * from `base` or the nearest parent directory that has it, like the native
 * `anyl`. A package named by another package's profile is looked up from that
 * package's directory first. Keep in sync with `packages/unplugin/src/plugins.ts`.
 */
export const pluginResolver = (base: string) => {
  /** Real directory of each package loaded, by name. */
  const directories: Map<string, string> = new Map();
  return (name: string, from?: string): string | undefined => {
    if (!PACKAGE_NAME.test(name)) {
      return undefined;
    }
    let directory = (from === undefined ? undefined : directories.get(from)) ?? realpathSync(base);
    for (;;) {
      const file = path.join(directory, 'node_modules', name, 'annealer.yaml');
      if (existsSync(file)) {
        directories.set(name, path.dirname(realpathSync(file)));
        return readFileSync(file, 'utf8');
      }
      const parent = path.dirname(directory);
      if (parent === directory) {
        return undefined;
      }
      directory = parent;
    }
  };
};
