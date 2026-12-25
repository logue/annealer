# AGENTS.md

Annealer reorders HTML/Vue attributes and stylesheet declarations by semantic meaning.
The core is written in Rust and compiled to WebAssembly for the npm packages. The
JS side uses Rstack CLI as its toolchain; for CLI and configuration details, follow
`.agents/skills/rstack-cli-docs/SKILL.md`.

**Last updated**: 2026-12-09

## Setup

- **Languages**: Rust (edition 2024) and TypeScript 7
- **Package manager**: pnpm (do not use npm or yarn)
- **Required tools**: a Rust toolchain and `wasm-pack`. Every library or demo build
  compiles the WebAssembly core first.
- **Versions**: each `package.json`, the `catalog` in `pnpm-workspace.yaml`, and
  `crates/annealer/Cargo.toml` are the source of truth.
- **Editor**: VS Code settings and recommended extensions are in `.vscode/`.
- Keep `minimumReleaseAge: 0` in `pnpm-workspace.yaml`. It prevents pnpm from
  auto-injecting `minimumReleaseAgeExclude`, keeping version resolution predictable.

## Project Structure

This repository is a pnpm workspace (`packages/*`, `apps/*`) and a Cargo workspace (`crates/*`).

| Path                | Contents                                                          | Tool    | Output                       |
| ------------------- | ----------------------------------------------------------------- | ------- | ---------------------------- |
| `crates/annealer`   | Rust core and native `anyl` CLI                                   | Cargo   | `target/`                    |
| `packages/annealer` | npm package `annealer`: library (ESM, UMD) and `anyl` CLI         | Rslib   | `packages/annealer/dist/`    |
| `packages/unplugin` | npm package `@annealer/unplugin`: bundler plugins (ESM)           | Rslib   | `packages/unplugin/dist/`    |
| `apps/demo`         | Playground, embedded in the documentation site                    | Rsbuild | `apps/docs/src/public/demo/` |
| `apps/docs`         | Documentation site (`en`, `ja`, `zh`), source in `apps/docs/src/` | Rspress | `docs/`                      |

- Do not edit generated files: the outputs above, `packages/annealer/src/wasm/`
  (from `build:wasm`), and `crates/annealer/class-orders/*.yaml` (from `generate:*`).
- The `anyl` CLI has two implementations: `crates/annealer/src/bin/` and
  `packages/annealer/src/cli.ts`. Keep their behavior in sync.
- Put bundler integrations in `packages/unplugin`. Other integrations are separate
  packages under `packages/`.
- Integration packages do not bundle `annealer`. Declare it in both places, as
  `packages/unplugin/package.json` does:
  - `peerDependencies`: a normal range (`>=0.3`) for the oldest version that works. Do not
    sync it with the current `annealer` version; raise it only when the package needs a
    newer API.
  - `devDependencies`: `workspace:*`, for development and tests in this repository.
- Integration packages are thin wrappers with their own version. Release them only when they
  change, not with every `annealer` release.
- Never use `workspace:` or `catalog:` in `dependencies`, `peerDependencies` or
  `optionalDependencies` of a published package. Releases use `npm publish`, which does not
  replace them (`pnpm publish` does), so users could not install the package. They are fine
  in `devDependencies` and in private packages (`apps/*`).
- `PLAN.md` records the design and its rationale; `PROGRESS.md` records what is done.

### Configuration

- The root `rstack.config.ts` holds only repository-wide `define.lint`, `define.fmt`,
  and `define.staged`. Each package has its own `rstack.config.ts` for building and
  testing; Rstack does not merge it with the root config.
- `tsconfig.rstack.json` holds the shared compiler options. Each package has a
  `tsconfig.json` that only references its use-case configs (`tsconfig.rslib.json`,
  `tsconfig.rstest.json`, …), which extend the shared one directly or indirectly.
- When adding a package, follow the same layout and add a reference to the root
  `tsconfig.json`. Linting finds `tsconfig.*.json` by glob.

## Commands

Run these from the repository root. For a single package, use
`pnpm --filter <name> run <script>`.

- `pnpm run dev` - Build the WebAssembly core and start the demo development server
- `pnpm run dev:docs` - Build the demo and start the documentation server
- `pnpm run build` - Build all packages in `packages/`
- `pnpm run build:wasm` - Build only the WebAssembly core
- `pnpm run build:demo` - Build the demo and the library it depends on
- `pnpm run build:docs` - Build the demo and the documentation site
- `pnpm run preview` - Preview the built demo
- `pnpm run preview:docs` - Preview the built documentation site
- `pnpm run lint` - Lint (with auto-fix) and format the JS side (Rslint + Prettier)
- `pnpm run test` - Build the packages and run all Rstest tests once
- `pnpm run test:watch` - Run the `packages/annealer` tests in watch mode
- `cargo test` - Run the Rust tests (not included in `pnpm run test`)
- `cargo fmt` / `cargo clippy` - Format / lint the Rust code (not included in `pnpm run lint`)
- `pnpm run generate:tailwind` / `generate:bootstrap` - Regenerate the built-in class orders
- `pnpm run release:version <version>` - Set the version of `annealer` (npm package and
  crate) and update `CHANGELOG.md`. Release tag: `vX.Y.Z`
- `pnpm run release:version <version> unplugin` - Set the version of `@annealer/unplugin`
  only. Release tag: `unplugin-vX.Y.Z`
- `pnpm run analyze` - Build `packages/annealer` with Rsdoctor analysis
- `pnpm run clean` - Remove JS build artifacts
- `pnpm run clean:hard` - Remove JS build artifacts and caches

## Code Design

- **Facade pattern**: Keep the public API simple and focused on high-level operations.
  Hide implementation details such as binary parsing, encoding, and version handling.
  Example: [`symbol-art-parser`](https://github.com/logue/symbol-art-parser) exposes only `.sar` ↔ JSON conversions.
- Prioritize external API clarity over internal implementation patterns. The same
  identifier may be used for both a type and a value when it improves ergonomics.
- **`types/`**: Use `.d.ts` for types only (no values), and `.ts` for types paired
  with default values or constants.
- **`interfaces/`**: Use only when multiple inheritance levels are needed or clear
  contract inheritance matters.

## Testing

### TypeScript (Rstest)

- Co-locate tests with the source: `src/cli/files.ts` is tested by
  `src/cli/__tests__/files.spec.ts`.
- Use descriptive test names and group related tests with `describe`.
- Clean up resources after tests (`afterEach`, `afterAll`).
- Follow the same TypeScript rules as non-test code.

### Rust

- Integration tests are in `crates/annealer/tests/`. Input and expected output pairs
  are in `tests/fixtures/` (`card.less` and `card.expected.less`).
- Formatting must be idempotent: formatting the output again must not change it.
- When changing the profile format, update the loader and the JSON Schemas in
  `crates/annealer/schema/` together.

## Documentation

- When updating the documentation site, follow `.agents/skills/rspress-docs-generator/SKILL.md`
  and validate changes with `pnpm run build:docs`.
- When creating or updating pages in `apps/docs/src/`, update `en`, `ja` and `zh`
  together. You MUST keep 1-to-1 Markdown block parity between the languages and
  `llms.txt` compatibility.
- The Playground (`apps/demo/`) is single-language only; do NOT localize it.
- Files in `apps/demo/src/samples/` are sample input, some of it intentionally broken.
  Do not fix or format them.
- In Markdown, wrap names containing `__` in backticks (`__tests__`, `__dirname`)
  so they are not converted to bold.

## Bundle Analysis

Follow `.agents/skills/rsdoctor-analysis/SKILL.md`. Specific to this repository:

- `pnpm run analyze` alone writes only the browser report. To generate
  `rsdoctor-data.json`, run `RSDOCTOR_OUTPUT=json pnpm run analyze`.
- The output goes to `packages/annealer/.rstack/`, which is gitignored. Use
  `rg --hidden --no-ignore --files packages/annealer/.rstack` to locate the data files.
  `rg` (ripgrep) is not installed by `pnpm install`; install it separately.
- The build also creates `packages/annealer/.rsdoctor/`, which is not gitignored.
  Do not commit it.
- Use `rsdoctor-agent` from `@rsdoctor/agent-cli` to fetch data. `rsdoctor` from
  `@rsdoctor/cli` is only the browser viewer.

## Git & PR Rules

- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/),
  e.g. `fix(api): handle 429 rate limit with exponential backoff`.
- PRs should be focused on a single purpose; aim for diffs under ~400 lines.
- Commits and PRs are made in the name of the human you work with (their git configuration). Do not change `user.name` / `user.email`.
- **No mention of AI**: no "Co-Authored-By: Claude/Codex", no "Generated with…", no "AI-assisted" in commits, PRs or comments.
- Minimum **1 approving review** required before merging to `main`.
- **Secrets and personal data**: `git diff origin/main...HEAD` contains no secret, capability URL, credential or personal path.
- **PR description must include**: what changed, how to test, and screenshots if UI is affected.
