import { carbonDark, carbonLight } from '@c60/codemirror-theme';
import { EditorView } from '@codemirror/view';
import 'vue-codemirror6/wc-auto';

import type { Extension } from '@codemirror/state';
import type { Language } from 'annealer';

type EditorLanguage = Language | 'yaml';

/** Language packages, each loaded the first time it is needed. */
const LANGUAGES: Record<EditorLanguage, () => Promise<Extension>> = {
  vue: async () => {
    const { vue } = await import('@codemirror/lang-vue');
    return vue();
  },
  html: async () => {
    const { html } = await import('@codemirror/lang-html');
    return html();
  },
  css: async () => {
    const { css } = await import('@codemirror/lang-css');
    return css();
  },
  scss: async () => {
    const { sass } = await import('@codemirror/lang-sass');
    return sass();
  },
  sass: async () => {
    const { sass } = await import('@codemirror/lang-sass');
    return sass({ indented: true });
  },
  less: async () => {
    const { less } = await import('@codemirror/lang-less');
    return less();
  },
  yaml: async () => {
    const { yaml } = await import('@codemirror/lang-yaml');
    return yaml();
  }
};

/** The editor lives in a shadow root, so the page sizes it through a variable. */
const layout = EditorView.theme({
  '&': { height: 'var(--editor-height)' },
  '.cm-scroller': { overflow: 'auto' }
});

/** The `<code-mirror>` properties used here; its own types declare them read-only. */
type CodeMirrorElement = HTMLElement & {
  dark: boolean;
  extensions: Extension[];
  modelValue: string;
};

export type Editor = {
  value: string;
  /** Calls `listener` whenever the text changes, by typing or by setting `value`. */
  onInput: (listener: () => void) => void;
  setDark: (dark: boolean) => void;
  /** Never rejects: without its language the editor still works, unhighlighted. */
  setLanguage: (language: EditorLanguage) => Promise<void>;
};

/** Wraps a `<code-mirror>` element with the demo's theme and languages. */
export const createEditor = (host: HTMLElement, label: string): Editor => {
  const element = host as CodeMirrorElement;
  const attributes = EditorView.contentAttributes.of({ 'aria-label': label });
  let dark = false;
  let current: EditorLanguage | undefined;
  let support: Extension = [];

  // The language goes through `extensions` too: the element's `lang` property
  // clashes with the standard `HTMLElement.lang` string.
  const configure = (): void => {
    element.dark = dark;
    element.extensions = [dark ? carbonDark : carbonLight, layout, attributes, support];
  };

  // Typing doesn't update the element's own property. Without this, `value`
  // would be stale and setting the previous text again would do nothing.
  element.addEventListener('update:modelValue', event => {
    [element.modelValue] = (event as CustomEvent<[string]>).detail;
  });
  configure();

  return {
    get value() {
      return element.modelValue;
    },
    set value(text) {
      element.modelValue = text;
    },
    onInput(listener) {
      element.addEventListener('update:modelValue', listener);
    },
    setDark(next) {
      dark = next;
      configure();
    },
    async setLanguage(language) {
      current = language;
      try {
        const loaded = await LANGUAGES[language]();
        // Another language may have been selected while this one loaded.
        if (current === language) {
          support = loaded;
          configure();
        }
      } catch (error) {
        console.error(`Could not load the ${language} highlighting`, error);
      }
    }
  };
};
