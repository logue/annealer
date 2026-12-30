//! Reorders HTML and Vue template attributes by semantic meaning, following a
//! swappable YAML profile, and reorders stylesheet declarations (CSS, SCSS,
//! Sass, Less) by property group, following a stylesheet order profile. Only
//! the order changes; formatting is left to a formatter.
//!
//! annealer is before 1.0: any release can change the output for the same
//! input, the profile format and this API. Pin the exact version
//! (`annealer = "=x.y.z"`) and review the diff when you upgrade.
//!
//! ```
//! use annealer::{Config, Language, format};
//!
//! let config = Config::for_language(Language::Html);
//! let output = format(r#"<a title="Home" href="/" id="home">Home</a>"#, &config).unwrap();
//! assert_eq!(output, r#"<a id="home" title="Home" href="/">Home</a>"#);
//! ```

mod attribute;
mod class_order;
mod directive;
mod error;
mod extends;
mod markup;
mod order;
mod profile;
#[cfg(test)]
mod schema_tests;
mod stylesheet;
mod stylesheet_order;
#[cfg(feature = "wasm")]
mod wasm;

use std::path::Path;

pub use class_order::{ClassOrder, UnknownPosition};
pub use error::{FormatError, ProfileError};
pub use extends::Resolver;
pub use profile::{GroupSort, Profile};
pub use stylesheet_order::{StylesheetOrder, VendorPrefix};

/// Input language.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Language {
    Html,
    Vue,
    Css,
    Scss,
    /// Indented Sass syntax (`.sass`).
    Sass,
    Less,
}

impl Language {
    /// Infers the language from a file extension.
    pub fn from_path(path: &Path) -> Option<Self> {
        let extension = path.extension()?.to_str()?.to_ascii_lowercase();
        match extension.as_str() {
            "html" | "htm" => Some(Self::Html),
            "vue" => Some(Self::Vue),
            "css" => Some(Self::Css),
            "scss" => Some(Self::Scss),
            "sass" => Some(Self::Sass),
            "less" => Some(Self::Less),
            _ => None,
        }
    }

    /// Name of the built-in profile used by default for this language.
    pub fn default_profile(self) -> &'static str {
        match self {
            Self::Vue => "vue",
            Self::Html | Self::Css | Self::Scss | Self::Sass | Self::Less => "html",
        }
    }
}

/// Formatting configuration.
#[derive(Clone, Debug)]
pub struct Config {
    pub language: Language,
    pub profile: Profile,
    /// Order of the classes in static `class` attributes. Overrides the
    /// profile's `classOrder`; when both are absent, classes keep their order.
    pub class_order: Option<ClassOrder>,
    /// Order of stylesheet declarations. Overrides the profile's
    /// `stylesheet.order`; when both are absent, standalone stylesheets use the
    /// built-in `default` order.
    pub stylesheet_order: Option<StylesheetOrder>,
}

impl Config {
    pub fn new(language: Language, profile: Profile) -> Self {
        Self {
            language,
            profile,
            class_order: None,
            stylesheet_order: None,
        }
    }

    /// Sets the class order (e.g. `ClassOrder::builtin("tailwind")` or `ClassOrder::builtin("bootstrap")`).
    #[must_use]
    pub fn with_class_order(mut self, class_order: Option<ClassOrder>) -> Self {
        self.class_order = class_order;
        self
    }

    /// Sets the stylesheet order (e.g. `StylesheetOrder::builtin("default")`).
    #[must_use]
    pub fn with_stylesheet_order(mut self, stylesheet_order: Option<StylesheetOrder>) -> Self {
        self.stylesheet_order = stylesheet_order;
        self
    }

    /// Uses the built-in profile that matches `language`.
    pub fn for_language(language: Language) -> Self {
        let profile =
            Profile::builtin(language.default_profile()).expect("built-in profile exists");
        Self::new(language, profile)
    }
}

/// Formats `input`. Pure function: no file I/O.
pub fn format(input: &str, config: &Config) -> Result<String, FormatError> {
    let profile_order = config
        .profile
        .stylesheet
        .as_ref()
        .map(|stylesheet| &stylesheet.order);
    let stylesheet = |lang| {
        // An explicit order wins, then the profile's `stylesheet.order`. A
        // standalone stylesheet is always ordered: when the profile has no
        // `stylesheet` section, it uses the built-in `default` order.
        let fallback;
        let order = match config.stylesheet_order.as_ref().or(profile_order) {
            Some(order) => order,
            None => {
                fallback = StylesheetOrder::builtin("default").expect("built-in stylesheet order");
                &fallback
            }
        };
        stylesheet::format(input, lang, order).map_err(|message| FormatError::Stylesheet {
            line: 1,
            column: 1,
            message,
        })
    };
    // In markup, `<style>` is only touched when an order is given, explicitly
    // or by the profile's `stylesheet` section. `style` attributes also need
    // the profile's `styleAttribute`.
    let markup_order = config.stylesheet_order.as_ref().or(profile_order);
    let class_order = config
        .class_order
        .as_ref()
        .or(config.profile.class_order.as_ref());
    match config.language {
        Language::Html => {
            markup::Scanner::format(input, &config.profile, class_order, markup_order, false)
        }
        Language::Vue => {
            markup::Scanner::format(input, &config.profile, class_order, markup_order, true)
        }
        Language::Css => stylesheet(stylesheet::StyleLang::Css),
        Language::Scss => stylesheet(stylesheet::StyleLang::Scss),
        Language::Sass => stylesheet(stylesheet::StyleLang::Sass),
        Language::Less => stylesheet(stylesheet::StyleLang::Less),
    }
}
