#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { text } from 'node:stream/consumers';

import { Command, InvalidArgumentError, Option } from 'commander';

import { expand } from '@/cli/files';
import { pluginResolver } from '@/cli/plugins';
import { format, languageFromPath, type FormatOptions, type Language } from '@/index';

type CliOptions = {
  write?: boolean;
  check?: boolean;
  profile?: string;
  classOrder?: string;
  stylesheetOrder?: string;
  errorOnUnmatchedPattern: boolean;
  language: Language;
};

const BUILTIN_PROFILES = new Set(['html', 'vue']);
const BUILTIN_CLASS_ORDERS = new Set(['tailwind', 'bootstrap']);
const BUILTIN_STYLESHEET_ORDERS = new Set(['default']);

/** A built-in name as is, otherwise the YAML text of the file at `spec`. */
const load = (spec: string, builtins: Set<string>): string => {
  if (builtins.has(spec)) {
    return spec;
  }
  try {
    return readFileSync(spec, 'utf8');
  } catch (error) {
    throw new InvalidArgumentError(`${spec}: ${(error as Error).message}`);
  }
};

const message = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

/** Returns the exit code: 0 success, 1 `--check` found changes, 2 error. */
const run = async (patterns: string[], options: CliOptions): Promise<number> => {
  const warned: Set<string> = new Set();
  const shared: FormatOptions = {
    profile: options.profile === undefined ? undefined : load(options.profile, BUILTIN_PROFILES),
    classOrder:
      options.classOrder === undefined ? undefined : load(options.classOrder, BUILTIN_CLASS_ORDERS),
    stylesheetOrder:
      options.stylesheetOrder === undefined
        ? undefined
        : load(options.stylesheetOrder, BUILTIN_STYLESHEET_ORDERS),
    // `plugin` packages are found next to the profile file or above it.
    resolvePlugin: pluginResolver(
      options.profile === undefined || BUILTIN_PROFILES.has(options.profile)
        ? '.'
        : path.dirname(options.profile)
    ),
    // The profile is loaded for every file; report each problem once.
    onWarning: message => {
      if (!warned.has(message)) {
        warned.add(message);
        console.error(`warning: ${options.profile ?? ''}: ${message}`);
      }
    }
  };

  if (patterns.length === 0) {
    const input = await text(process.stdin);
    const output = format(input, { ...shared, language: options.language });
    if (!options.check) {
      process.stdout.write(output);
    }
    return options.check && output !== input ? 1 : 0;
  }

  const { files, unmatched } = expand(patterns);
  if (options.errorOnUnmatchedPattern && unmatched.length > 0) {
    for (const pattern of unmatched) {
      console.error(`error: no files matching the pattern were found: ${pattern}`);
    }
    return 2;
  }

  let changed = false;
  let skipped = 0;
  for (const file of files) {
    try {
      const language = languageFromPath(file);
      if (language === undefined) {
        throw new Error('unsupported file type');
      }
      const input = readFileSync(file, 'utf8');
      const output = format(input, { ...shared, language });
      if (output === input) {
        if (!options.write && !options.check) {
          process.stdout.write(output);
        }
        continue;
      }
      changed = true;
      if (options.write) {
        writeFileSync(file, output);
      } else if (options.check) {
        console.log(file);
      } else {
        process.stdout.write(output);
      }
    } catch (error) {
      console.error(`error: ${file}: ${message(error)}`);
      skipped += 1;
    }
  }
  // On stderr: stdout carries the formatted output or the `--check` list.
  console.error(
    `Total: ${String(files.length)}, processed: ${String(files.length - skipped)}, skipped: ${String(skipped)}`
  );
  if (skipped > 0) {
    return 2;
  }
  return options.check && changed ? 1 : 0;
};

const program = new Command()
  .name('anyl')
  .description('Reorder HTML/Vue attributes by semantic meaning.')
  .version(import.meta.env.APP_VERSION)
  .argument(
    '[FILE/DIR/GLOB...]',
    'files, directories or glob patterns to format ("src/**/*.vue"; "!pattern" excludes). ' +
      'Directories and globs skip hidden files, node_modules and what .gitignore/.anylignore list. ' +
      'Reads stdin when omitted.'
  )
  .addOption(new Option('-w, --write', 'overwrite files in place').conflicts('check'))
  .option('-c, --check', 'exit with status 1 if any file would change')
  .option(
    '-p, --profile <profile>',
    'built-in profile name (html, vue) or path to a profile YAML file'
  )
  .option(
    '--class-order <order>',
    'built-in class order name (tailwind, bootstrap) or path to a class order YAML file'
  )
  .option(
    '--stylesheet-order <order>',
    'built-in stylesheet order name (default) or path to a stylesheet order YAML file'
  )
  .option(
    '--no-error-on-unmatched-pattern',
    "don't fail when a file, directory or pattern matches no file"
  )
  .addOption(
    new Option('-l, --language <language>', 'language of stdin input')
      .choices(['html', 'vue', 'css', 'scss', 'sass', 'less'])
      .default('html')
  )
  .action(async (patterns: string[], options: CliOptions) => {
    try {
      process.exitCode = await run(patterns, options);
    } catch (error) {
      console.error(`error: ${message(error)}`);
      process.exitCode = 2;
    }
  });

await program.parseAsync();
