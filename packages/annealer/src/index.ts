import { FormatOptions } from '@/types/FormatOptions';
import { Language } from '@/types/Language';
import initWasm, {
  builtinClassOrder as builtinClassOrderWasm,
  builtinProfile as builtinProfileWasm,
  builtinStylesheetOrder as builtinStylesheetOrderWasm,
  format as formatWasm,
  initSync
} from '@/wasm/annealer.js';
import { wasmBase64 } from '@/wasm/binary';

export { FormatOptions } from '@/types/FormatOptions';
export { Language } from '@/types/Language';
export { Meta } from '@/types/Meta';

/** Built-in profile names. */
export type BuiltinProfile = 'html' | 'vue';

/** Built-in class order names. */
export type BuiltinClassOrder = 'tailwind' | 'bootstrap';

/** Built-in stylesheet order names. */
export type BuiltinStylesheetOrder = 'default';

let ready = false;

const warn = (message: string): void => {
  console.warn(`annealer: ${message}`);
};

const decode = (base64: string): Uint8Array<ArrayBuffer> => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.codePointAt(index) ?? 0;
  }
  return bytes;
};

const ensureReady = (): void => {
  if (!ready) {
    initSync({ module: decode(wasmBase64) });
    ready = true;
  }
};

/**
 * Compiles the WebAssembly core ahead of the first `format` call without
 * blocking. Optional: `format` compiles it synchronously when needed.
 */
export const init = async (): Promise<void> => {
  if (!ready) {
    await initWasm({ module_or_path: decode(wasmBase64) });
    ready = true;
  }
};

/**
 * Reorders attributes (HTML, Vue) or declarations (CSS, SCSS, Sass, Less)
 * by semantic meaning, and optionally the classes of static `class`
 * attributes (`classOrder`).
 *
 * @throws {Error} when the input or the profile is invalid.
 */
export const format = (input: string, options: FormatOptions = {}): string => {
  ensureReady();
  return formatWasm(
    input,
    options.language ?? FormatOptions.language,
    options.profile,
    options.classOrder,
    options.stylesheetOrder,
    options.resolvePlugin,
    options.onWarning ?? warn
  );
};

/** Infers the language from a file name or path. */
export const languageFromPath = (path: string): Language | undefined => {
  const extension = /\.([^./\\]+)$/u.exec(path)?.[1]?.toLowerCase();
  return extension === undefined ? undefined : Language[extension];
};

/** The YAML text of a built-in profile, as a starting point for a custom one. */
export const builtinProfile = (name: BuiltinProfile): string => {
  ensureReady();
  const yaml = builtinProfileWasm(name);
  if (yaml === undefined) {
    throw new Error(`unknown built-in profile \`${name}\``);
  }
  return yaml;
};

/**
 * The YAML text of a built-in class order, as a starting point for a custom
 * one.
 */
export const builtinClassOrder = (name: BuiltinClassOrder): string => {
  ensureReady();
  const yaml = builtinClassOrderWasm(name);
  if (yaml === undefined) {
    throw new Error(`unknown built-in class order \`${name}\``);
  }
  return yaml;
};

/**
 * The YAML text of a built-in stylesheet order, as a starting point for a
 * custom one.
 */
export const builtinStylesheetOrder = (name: BuiltinStylesheetOrder): string => {
  ensureReady();
  const yaml = builtinStylesheetOrderWasm(name);
  if (yaml === undefined) {
    throw new Error(`unknown built-in stylesheet order \`${name}\``);
  }
  return yaml;
};
