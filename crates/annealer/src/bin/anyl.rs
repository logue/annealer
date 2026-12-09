use std::io::{self, Read, Write};
use std::path::Path;
use std::process::ExitCode;

use annealer::{ClassOrder, Config, Language, Profile, Resolver, StylesheetOrder, format};

#[path = "anyl/files.rs"]
mod files;
use clap::{Parser, ValueEnum};

/// Reorder HTML/Vue attributes by semantic meaning.
#[derive(Parser)]
#[command(name = "anyl", version, about)]
struct Cli {
    /// Files, directories or glob patterns to format (`"src/**/*.vue"`;
    /// `"!pattern"` excludes). Directories and globs skip hidden files,
    /// `node_modules` and what `.gitignore`/`.anylignore` list. Reads stdin
    /// when omitted.
    #[arg(value_name = "FILE/DIR/GLOB")]
    files: Vec<String>,

    /// Overwrite files in place.
    #[arg(short, long, conflicts_with = "check")]
    write: bool,

    /// Exit with status 1 if any file would change.
    #[arg(short, long)]
    check: bool,

    /// Built-in profile name (`html`, `vue`) or path to a profile YAML file.
    /// Defaults to the profile matching each file's language.
    #[arg(short, long)]
    profile: Option<String>,

    /// Order the classes of static `class` attributes: a built-in class
    /// order name (`tailwind`, `bootstrap`) or path to a class order YAML file.
    #[arg(long)]
    class_order: Option<String>,

    /// Order of stylesheet declarations (CSS, SCSS, Sass, Less, `<style>`,
    /// `style`): a built-in stylesheet order name (`default`) or path to a
    /// stylesheet order YAML file.
    #[arg(long)]
    stylesheet_order: Option<String>,

    /// Don't fail when a file, directory or pattern matches no file.
    #[arg(long)]
    no_error_on_unmatched_pattern: bool,

    /// Language of stdin input.
    #[arg(short, long, value_enum, default_value = "html")]
    language: LanguageArg,
}

#[derive(Clone, Copy, ValueEnum)]
enum LanguageArg {
    Html,
    Vue,
    Css,
    Scss,
    Sass,
    Less,
}

impl From<LanguageArg> for Language {
    fn from(value: LanguageArg) -> Self {
        match value {
            LanguageArg::Html => Self::Html,
            LanguageArg::Vue => Self::Vue,
            LanguageArg::Css => Self::Css,
            LanguageArg::Scss => Self::Scss,
            LanguageArg::Sass => Self::Sass,
            LanguageArg::Less => Self::Less,
        }
    }
}

fn load_profile(spec: &str) -> Result<Profile, String> {
    if let Some(profile) = Profile::builtin(spec) {
        return Ok(profile);
    }
    let yaml = std::fs::read_to_string(spec).map_err(|error| format!("{spec}: {error}"))?;
    let id = std::fs::canonicalize(spec)
        .map_or_else(|_| spec.to_owned(), |path| path.display().to_string());
    let profile = Profile::from_yaml_with(&yaml, &mut FileResolver { root: id })
        .map_err(|error| format!("{spec}: {error}"))?;
    for warning in profile.warnings() {
        eprintln!("warning: {spec}: {warning}");
    }
    Ok(profile)
}

/// Loads the profiles a profile file names: `extends` as a built-in profile
/// name or a path relative to the naming file, `plugin` as a package found in
/// `node_modules` next to the naming file or in a parent directory.
struct FileResolver {
    /// Id of the profile file passed in.
    root: String,
}

impl FileResolver {
    /// Directory of the profile `from` (the profile passed in when `None`);
    /// the current directory for a built-in profile.
    fn base<'a>(&'a self, from: Option<&'a str>) -> &'a Path {
        let from = from.unwrap_or(&self.root);
        Path::new(from)
            .parent()
            .filter(|_| !from.starts_with("builtin:"))
            .unwrap_or(Path::new("."))
    }
}

/// `(id, yaml)` of the file at `path`, its id being its canonical path.
fn read_profile(path: &Path) -> Option<(String, String)> {
    let path = std::fs::canonicalize(path).ok()?;
    let yaml = std::fs::read_to_string(&path).ok()?;
    Some((path.display().to_string(), yaml))
}

/// `name` or `@scope/name`, without path tricks.
fn is_package_name(name: &str) -> bool {
    let part =
        |part: &str| !part.is_empty() && !part.starts_with('.') && !part.contains(['/', '\\', '@']);
    match name.strip_prefix('@') {
        Some(scoped) => scoped
            .split_once('/')
            .is_some_and(|(scope, rest)| part(scope) && part(rest)),
        None => part(name),
    }
}

impl Resolver for FileResolver {
    fn resolve(&mut self, spec: &str, from: Option<&str>) -> Option<(String, String)> {
        if let Some(yaml) = Profile::builtin_yaml(spec) {
            return Some((format!("builtin:{spec}"), yaml.to_owned()));
        }
        read_profile(&self.base(from).join(spec))
    }

    fn resolve_plugin(&mut self, name: &str, from: Option<&str>) -> Option<(String, String)> {
        if !is_package_name(name) {
            return None;
        }
        let base = std::fs::canonicalize(self.base(from)).ok()?;
        base.ancestors().find_map(|directory| {
            read_profile(
                &directory
                    .join("node_modules")
                    .join(name)
                    .join("annealer.yaml"),
            )
        })
    }
}

fn load_class_order(spec: &str) -> Result<ClassOrder, String> {
    if let Some(class_order) = ClassOrder::builtin(spec) {
        return Ok(class_order);
    }
    let yaml = std::fs::read_to_string(spec).map_err(|error| format!("{spec}: {error}"))?;
    ClassOrder::from_yaml(&yaml).map_err(|error| format!("{spec}: {error}"))
}

fn load_stylesheet_order(spec: &str) -> Result<StylesheetOrder, String> {
    if let Some(order) = StylesheetOrder::builtin(spec) {
        return Ok(order);
    }
    let yaml = std::fs::read_to_string(spec).map_err(|error| format!("{spec}: {error}"))?;
    StylesheetOrder::from_yaml(&yaml).map_err(|error| format!("{spec}: {error}"))
}

/// What every file shares: the `--profile`, `--class-order` and
/// `--stylesheet-order` options.
struct Options {
    profile: Option<Profile>,
    class_order: Option<ClassOrder>,
    stylesheet_order: Option<StylesheetOrder>,
}

fn config_for(language: Language, options: &Options) -> Config {
    let config = match &options.profile {
        Some(profile) => Config::new(language, profile.clone()),
        None => Config::for_language(language),
    };
    let config = match &options.class_order {
        Some(class_order) => config.with_class_order(Some(class_order.clone())),
        None => config,
    };
    match &options.stylesheet_order {
        Some(order) => config.with_stylesheet_order(Some(order.clone())),
        None => config,
    }
}

/// Returns whether the file changed.
fn process_file(path: &Path, cli: &Cli, options: &Options) -> Result<bool, String> {
    let language = Language::from_path(path)
        .ok_or_else(|| format!("{}: unsupported file type", path.display()))?;
    let input =
        std::fs::read_to_string(path).map_err(|error| format!("{}: {error}", path.display()))?;
    let output = format(&input, &config_for(language, options))
        .map_err(|error| format!("{}: {error}", path.display()))?;
    let changed = output != input;

    if cli.write {
        if changed {
            std::fs::write(path, &output)
                .map_err(|error| format!("{}: {error}", path.display()))?;
        }
    } else if cli.check {
        if changed {
            println!("{}", path.display());
        }
    } else {
        io::stdout()
            .write_all(output.as_bytes())
            .map_err(|error| error.to_string())?;
    }
    Ok(changed)
}

fn run(cli: &Cli) -> Result<bool, String> {
    let options = Options {
        profile: cli.profile.as_deref().map(load_profile).transpose()?,
        class_order: cli
            .class_order
            .as_deref()
            .map(load_class_order)
            .transpose()?,
        stylesheet_order: cli
            .stylesheet_order
            .as_deref()
            .map(load_stylesheet_order)
            .transpose()?,
    };

    if cli.files.is_empty() {
        let mut input = String::new();
        io::stdin()
            .read_to_string(&mut input)
            .map_err(|error| error.to_string())?;
        let output = format(&input, &config_for(cli.language.into(), &options))
            .map_err(|error| error.to_string())?;
        if !cli.check {
            io::stdout()
                .write_all(output.as_bytes())
                .map_err(|error| error.to_string())?;
        }
        return Ok(output != input);
    }

    let expanded = files::expand(&cli.files)?;
    if !cli.no_error_on_unmatched_pattern {
        for pattern in &expanded.unmatched {
            eprintln!("error: no files matching the pattern were found: {pattern}");
        }
        if !expanded.unmatched.is_empty() {
            return Err("some patterns matched no file".to_owned());
        }
    }

    let mut any_changed = false;
    let mut skipped = 0usize;
    for path in &expanded.files {
        match process_file(path, cli, &options) {
            Ok(changed) => any_changed |= changed,
            Err(message) => {
                eprintln!("error: {message}");
                skipped += 1;
            }
        }
    }
    // On stderr: stdout carries the formatted output or the `--check` list.
    let total = expanded.files.len();
    eprintln!(
        "Total: {total}, processed: {}, skipped: {skipped}",
        total - skipped
    );
    if skipped > 0 {
        return Err("some files could not be formatted".to_owned());
    }
    Ok(any_changed)
}

fn main() -> ExitCode {
    let cli = Cli::parse();
    match run(&cli) {
        Ok(changed) if cli.check && changed => ExitCode::from(1),
        Ok(_) => ExitCode::SUCCESS,
        Err(message) => {
            eprintln!("error: {message}");
            ExitCode::from(2)
        }
    }
}
