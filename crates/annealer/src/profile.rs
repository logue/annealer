//! YAML-defined attribute ordering profiles.

use std::collections::HashSet;

use serde::Deserialize;

use crate::class_order::ClassOrder;
use crate::error::ProfileError;
use crate::extends::{self, Builtins, Resolver};
use crate::stylesheet_order::StylesheetOrder;

const SCHEMA_VERSION: u32 = 1;

const HTML_PROFILE: &str = include_str!("../profiles/html.yaml");
const VUE_PROFILE: &str = include_str!("../profiles/vue.yaml");

/// The YAML source of a built-in profile.
pub(crate) fn builtin_yaml(name: &str) -> Option<&'static str> {
    match name {
        "html" => Some(HTML_PROFILE),
        "vue" => Some(VUE_PROFILE),
        _ => None,
    }
}

/// How attributes that fall into the same group are ordered relative to each other.
#[derive(Clone, Copy, Debug, Default, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum GroupSort {
    /// Keep the order in which the attributes appear in the source.
    #[default]
    Source,
    /// Sort by normalized attribute name.
    Alphabetical,
    /// Follow the order of the group's `match` patterns.
    Listed,
}

/// Attribute name rewrites applied before classification.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Normalize {
    /// `v-bind:foo` → `:foo`, `v-on:click` → `@click`.
    #[serde(default)]
    pub directive_shorthand: bool,
    /// camelCase → kebab-case for attributes of component tags.
    #[serde(default)]
    pub hyphenate_component_props: bool,
}

/// Start-tag layout rules.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Layout {
    /// Put the closing bracket of a multiline start tag on its own line.
    #[serde(default)]
    pub closing_bracket_newline: bool,
    /// In a start tag whose attributes span several lines, put each attribute on its own line.
    #[serde(default)]
    pub one_attribute_per_line: bool,
    /// Self-closing style per element kind.
    #[serde(default)]
    pub self_closing: SelfClosingRules,
    /// Line breaks around the content of multiline elements. Off when absent.
    #[serde(default)]
    pub content_newline: Option<ContentNewline>,
}

/// Puts the content of a multiline element on lines of its own, like
/// `vue/multiline-html-element-content-newline`.
///
/// An element is multiline when its end tag starts on a later line than its
/// start tag. Elements without content are left alone.
#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ContentNewline {
    /// Elements left alone, together with everything inside them. Element
    /// names match case-insensitively; component names match exactly.
    #[serde(default = "default_content_newline_ignore")]
    pub ignore: Vec<String>,
    /// Keep empty lines before and after the content instead of collapsing
    /// them to a single line break.
    #[serde(default)]
    pub allow_empty_lines: bool,
}

/// `vue/multiline-html-element-content-newline`'s default `ignores`: `pre`,
/// `textarea`, and inline elements, where added whitespace can be visible.
pub(crate) const CONTENT_NEWLINE_IGNORE: &[&str] = &[
    "pre", "textarea", "a", "abbr", "audio", "b", "bdi", "bdo", "canvas", "cite", "code", "data",
    "del", "dfn", "em", "i", "iframe", "ins", "kbd", "label", "map", "mark", "noscript", "object",
    "output", "picture", "q", "ruby", "s", "samp", "small", "span", "strong", "sub", "sup", "svg",
    "time", "u", "var", "video",
];

fn default_content_newline_ignore() -> Vec<String> {
    CONTENT_NEWLINE_IGNORE
        .iter()
        .map(|&name| name.to_owned())
        .collect()
}

/// Whether an element is written self-closing (`<br />`, `<MyComp />`).
#[derive(Clone, Copy, Debug, Default, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum SelfClosing {
    /// Always self-close (`<br />`); empty elements lose their end tag.
    Always,
    /// Never self-close (`<br>`, `<MyComp></MyComp>`).
    Never,
    /// Keep whatever the source uses.
    #[default]
    Preserve,
}

/// Self-closing style per element kind, mirroring `vue/html-self-closing`.
#[derive(Clone, Debug, Default, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct SelfClosingRules {
    /// Void elements (`br`, `img`, `input`, …).
    #[serde(default)]
    pub void: SelfClosing,
    /// Empty non-void HTML/SVG elements. Vue templates only: in plain HTML,
    /// `<div />` is an unclosed start tag.
    #[serde(default)]
    pub normal: SelfClosing,
    /// Empty components. Vue templates only.
    #[serde(default)]
    pub component: SelfClosing,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct RawProfile {
    schema_version: u32,
    name: String,
    #[serde(default)]
    description: Option<String>,
    #[serde(default)]
    normalize: Normalize,
    #[serde(default)]
    layout: Layout,
    groups: Vec<RawGroup>,
    #[serde(default)]
    stylesheet: Option<RawStylesheet>,
    /// A built-in class order name, or an inline class order profile.
    #[serde(default)]
    class_order: Option<yaml_serde::Value>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct RawStylesheet {
    /// A built-in stylesheet order name, or an inline stylesheet order.
    #[serde(default)]
    order: Option<yaml_serde::Value>,
    #[serde(default)]
    style_attribute: bool,
}

/// How a profile treats `<style>` blocks and `style` attributes.
#[derive(Clone, Debug)]
pub(crate) struct ProfileStylesheet {
    pub order: StylesheetOrder,
    /// Also order the declarations of static `style` attributes.
    pub style_attribute: bool,
}

impl RawStylesheet {
    fn resolve(self) -> Result<ProfileStylesheet, ProfileError> {
        let order = match self.order {
            None => StylesheetOrder::builtin("default").expect("built-in stylesheet order exists"),
            Some(yaml_serde::Value::String(name)) => {
                StylesheetOrder::builtin(&name).ok_or(ProfileError::UnknownStylesheetOrder(name))?
            }
            Some(inline) => StylesheetOrder::from_yaml(&yaml_serde::to_string(&inline)?)?,
        };
        Ok(ProfileStylesheet {
            order,
            style_attribute: self.style_attribute,
        })
    }
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct RawGroup {
    name: String,
    #[serde(default, rename = "match")]
    patterns: Vec<String>,
    #[serde(default)]
    sort: GroupSort,
    #[serde(default)]
    fallback: bool,
    #[serde(default, rename = "spreadSafe")]
    spread_safe: bool,
}

#[derive(Clone, Debug)]
enum Pattern {
    Exact(String),
    Prefix(String),
}

impl Pattern {
    /// Returns the match specificity: exact matches beat any prefix, longer prefixes beat shorter ones.
    fn specificity(&self, key: &str) -> Option<usize> {
        match self {
            Self::Exact(name) => (name == key).then_some(usize::MAX),
            Self::Prefix(prefix) => key.starts_with(prefix.as_str()).then_some(prefix.len()),
        }
    }
}

#[derive(Clone, Debug)]
struct Group {
    name: String,
    patterns: Vec<Pattern>,
    sort: GroupSort,
    /// Moving these attributes across a `v-bind="object"` spread cannot change behavior.
    spread_safe: bool,
}

/// Result of classifying one attribute key.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) struct Classification {
    /// Position of the group in the profile.
    pub group: usize,
    /// Index of the matching pattern inside the group (used by [`GroupSort::Listed`]).
    pub pattern: usize,
}

/// A validated attribute ordering profile.
#[derive(Clone, Debug)]
pub struct Profile {
    name: String,
    description: Option<String>,
    groups: Vec<Group>,
    fallback: usize,
    pub(crate) normalize: Normalize,
    pub(crate) layout: Layout,
    pub(crate) stylesheet: Option<ProfileStylesheet>,
    pub(crate) class_order: Option<ClassOrder>,
    warnings: Vec<String>,
}

impl Profile {
    /// Parses and validates a profile from YAML. `extends` may only name
    /// built-in profiles; see [`Profile::from_yaml_with`] for others.
    pub fn from_yaml(yaml: &str) -> Result<Self, ProfileError> {
        Self::from_yaml_with(yaml, &mut Builtins)
    }

    /// Parses and validates a profile from YAML, loading the profiles its
    /// `extends` names with `resolver`. Later entries of `extends` override
    /// earlier ones, and the profile itself overrides them all.
    pub fn from_yaml_with(yaml: &str, resolver: &mut dyn Resolver) -> Result<Self, ProfileError> {
        let (merged, warnings) = extends::resolve(yaml, resolver)?;
        let raw: RawProfile = yaml_serde::from_value(merged)?;
        if raw.schema_version != SCHEMA_VERSION {
            return Err(ProfileError::SchemaVersion(raw.schema_version));
        }

        let fallbacks: Vec<usize> = raw
            .groups
            .iter()
            .enumerate()
            .filter_map(|(i, group)| group.fallback.then_some(i))
            .collect();
        let [fallback] = fallbacks[..] else {
            return Err(ProfileError::Fallback(fallbacks.len()));
        };

        if raw.name.is_empty() || raw.groups.iter().any(|group| group.name.is_empty()) {
            return Err(ProfileError::EmptyName);
        }

        let mut seen = HashSet::new();
        let mut groups = Vec::with_capacity(raw.groups.len());
        for group in raw.groups {
            if !seen.insert(group.name.clone()) {
                return Err(ProfileError::DuplicateGroup(group.name));
            }
            if group.patterns.is_empty() && !group.fallback {
                return Err(ProfileError::EmptyGroup(group.name));
            }
            let patterns = group
                .patterns
                .iter()
                .map(|pattern| compile_pattern(&group.name, pattern))
                .collect::<Result<_, _>>()?;
            groups.push(Group {
                name: group.name,
                patterns,
                sort: group.sort,
                spread_safe: group.spread_safe,
            });
        }

        Ok(Self {
            name: raw.name,
            description: raw.description,
            groups,
            fallback,
            normalize: raw.normalize,
            layout: raw.layout,
            stylesheet: raw.stylesheet.map(RawStylesheet::resolve).transpose()?,
            class_order: raw.class_order.map(class_order_of).transpose()?,
            warnings,
        })
    }

    /// Returns a built-in profile by name (`html` or `vue`).
    pub fn builtin(name: &str) -> Option<Self> {
        let yaml = builtin_yaml(name)?;
        Some(Self::from_yaml(yaml).expect("built-in profiles are valid"))
    }

    /// The YAML source of a built-in profile (`html` or `vue`).
    pub fn builtin_yaml(name: &str) -> Option<&'static str> {
        builtin_yaml(name)
    }

    /// The built-in plain HTML profile.
    pub fn html() -> Self {
        Self::builtin("html").expect("html profile exists")
    }

    /// The built-in Vue profile (superset of `vue/attributes-order`).
    pub fn vue() -> Self {
        Self::builtin("vue").expect("vue profile exists")
    }

    pub fn name(&self) -> &str {
        &self.name
    }

    /// Problems found while loading that did not stop it, such as a `plugin`
    /// entry skipped because its version pin doesn't match.
    pub fn warnings(&self) -> &[String] {
        &self.warnings
    }

    pub fn description(&self) -> Option<&str> {
        self.description.as_deref()
    }

    /// Group names in priority order.
    pub fn group_names(&self) -> impl Iterator<Item = &str> {
        self.groups.iter().map(|group| group.name.as_str())
    }

    pub(crate) fn group_sort(&self, group: usize) -> GroupSort {
        self.groups[group].sort
    }

    pub(crate) fn group_spread_safe(&self, group: usize) -> bool {
        self.groups[group].spread_safe
    }

    /// Classifies a normalized, lowercased attribute key.
    pub(crate) fn classify(&self, key: &str) -> Classification {
        let mut best: Option<(usize, Classification)> = None;
        for (group_index, group) in self.groups.iter().enumerate() {
            for (pattern_index, pattern) in group.patterns.iter().enumerate() {
                let Some(score) = pattern.specificity(key) else {
                    continue;
                };
                if best.is_none_or(|(best_score, _)| score > best_score) {
                    best = Some((
                        score,
                        Classification {
                            group: group_index,
                            pattern: pattern_index,
                        },
                    ));
                }
            }
        }
        best.map_or(
            Classification {
                group: self.fallback,
                pattern: 0,
            },
            |(_, classification)| classification,
        )
    }
}

/// Resolves `classOrder`: a built-in name or an inline class order profile.
fn class_order_of(value: yaml_serde::Value) -> Result<ClassOrder, ProfileError> {
    match value {
        yaml_serde::Value::String(name) => {
            ClassOrder::builtin(&name).ok_or(ProfileError::UnknownClassOrder(name))
        }
        inline => ClassOrder::from_yaml(&yaml_serde::to_string(&inline)?),
    }
}

fn compile_pattern(group: &str, pattern: &str) -> Result<Pattern, ProfileError> {
    let pattern = pattern.to_ascii_lowercase();
    match pattern.find('*') {
        None => Ok(Pattern::Exact(pattern)),
        Some(i) if i == pattern.len() - 1 => Ok(Pattern::Prefix(pattern[..i].to_owned())),
        Some(_) => Err(ProfileError::Pattern {
            group: group.to_owned(),
            pattern,
        }),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn group_of(profile: &Profile, key: &str) -> String {
        let group = profile.classify(key).group;
        profile.group_names().nth(group).unwrap().to_owned()
    }

    #[test]
    fn builtin_profiles_are_valid() {
        assert_eq!(Profile::html().name(), "html");
        assert_eq!(Profile::vue().name(), "vue");
    }

    #[test]
    fn exact_patterns_beat_prefixes() {
        let vue = Profile::vue();
        assert_eq!(group_of(&vue, "v-if"), "conditionals");
        assert_eq!(group_of(&vue, "v-on:click"), "events");
        assert_eq!(group_of(&vue, "v-model:title"), "two-way-binding");
        assert_eq!(group_of(&vue, "v-focus"), "other-directives");
        assert_eq!(group_of(&vue, "aria-expanded"), "aria-state");
        assert_eq!(group_of(&vue, "aria-controls"), "aria-property");
        assert_eq!(group_of(&vue, "disabled"), "other");
    }

    #[test]
    fn rejects_unknown_keys() {
        let yaml = "schemaVersion: 1\nname: x\ngroups:\n  - name: a\n    fallback: true\n    sortt: source\n";
        assert!(matches!(
            Profile::from_yaml(yaml),
            Err(ProfileError::Yaml(_))
        ));
    }

    #[test]
    fn resolves_stylesheet_order() {
        let base = "schemaVersion: 1\nname: x\ngroups:\n  - name: a\n    fallback: true\n";
        let named = format!("{base}stylesheet:\n  order: default\n  styleAttribute: true\n");
        let stylesheet = Profile::from_yaml(&named).unwrap().stylesheet.unwrap();
        assert_eq!(stylesheet.order.name(), "default");
        assert!(stylesheet.style_attribute);

        let omitted = format!("{base}stylesheet: {{}}\n");
        let stylesheet = Profile::from_yaml(&omitted).unwrap().stylesheet.unwrap();
        assert_eq!(stylesheet.order.name(), "default");

        let inline = format!(
            "{base}stylesheet:\n  order:\n    schemaVersion: 1\n    name: mine\n    groups:\n      - name: rest\n        fallback: true\n"
        );
        let stylesheet = Profile::from_yaml(&inline).unwrap().stylesheet.unwrap();
        assert_eq!(stylesheet.order.name(), "mine");

        let unknown = format!("{base}stylesheet:\n  order: nope\n");
        assert!(matches!(
            Profile::from_yaml(&unknown),
            Err(ProfileError::UnknownStylesheetOrder(_))
        ));
    }

    #[test]
    fn rejects_formatting_options() {
        // Formatting is left to a formatter; malva's options are not accepted.
        let yaml = "schemaVersion: 1\nname: x\ngroups:\n  - name: a\n    fallback: true\nstylesheet:\n  malva:\n    quotes: prefer-single\n";
        assert!(matches!(
            Profile::from_yaml(yaml),
            Err(ProfileError::Yaml(_))
        ));
    }

    #[test]
    fn rejects_bad_schema_and_structure() {
        let wrong_version = "schemaVersion: 2\nname: x\ngroups:\n  - name: a\n    fallback: true\n";
        assert!(matches!(
            Profile::from_yaml(wrong_version),
            Err(ProfileError::SchemaVersion(2))
        ));

        let no_fallback = "schemaVersion: 1\nname: x\ngroups:\n  - name: a\n    match: [id]\n";
        assert!(matches!(
            Profile::from_yaml(no_fallback),
            Err(ProfileError::Fallback(0))
        ));

        let bad_glob = "schemaVersion: 1\nname: x\ngroups:\n  - name: a\n    fallback: true\n  - name: b\n    match: ['*-x']\n";
        assert!(matches!(
            Profile::from_yaml(bad_glob),
            Err(ProfileError::Pattern { .. })
        ));
    }

    fn names(profile: &Profile) -> Vec<&str> {
        profile.group_names().collect()
    }

    #[test]
    fn extends_a_builtin_profile() {
        let yaml = concat!(
            "schemaVersion: 1\nname: bootstrap\nextends: html\n",
            "groups:\n",
            "  - name: bootstrap\n    match: [data-bs-toggle, data-bs-target, data-bs-*]\n",
            "    sort: listed\n    before: data\n",
        );
        let profile = Profile::from_yaml(yaml).unwrap();
        assert_eq!(profile.name(), "bootstrap");
        let groups = names(&profile);
        let data = groups.iter().position(|g| *g == "data").unwrap();
        assert_eq!(groups[data - 1], "bootstrap");
        assert_eq!(group_of(&profile, "data-bs-target"), "bootstrap");
        assert_eq!(group_of(&profile, "data-id"), "data");
        // Everything else is inherited.
        assert_eq!(group_of(&profile, "aria-label"), "aria-name");
        assert!(profile.layout.one_attribute_per_line);
        assert!(profile.stylesheet.is_some());
    }

    #[test]
    fn later_profiles_win() {
        let mut resolver = |spec: &str, _: Option<&str>| {
            let yaml = match spec {
                "a" => {
                    "schemaVersion: 1\nlayout:\n  oneAttributePerLine: true\n  closingBracketNewline: true\n"
                }
                "b" => "schemaVersion: 1\nlayout:\n  oneAttributePerLine: false\n",
                _ => return crate::extends::builtin(spec),
            };
            Some((spec.to_owned(), yaml.to_owned()))
        };
        let yaml = "schemaVersion: 1\nname: x\nextends: [html, a, b]\n";
        let profile = Profile::from_yaml_with(yaml, &mut resolver).unwrap();
        // `b` overrides `a`; mappings merge key by key.
        assert!(!profile.layout.one_attribute_per_line);
        assert!(profile.layout.closing_bracket_newline);

        let yaml = "schemaVersion: 1\nname: x\nextends: [html, b, a]\n";
        let profile = Profile::from_yaml_with(yaml, &mut resolver).unwrap();
        assert!(profile.layout.one_attribute_per_line);
    }

    #[test]
    fn updates_and_moves_inherited_groups() {
        let yaml = concat!(
            "schemaVersion: 1\nname: x\nextends: html\n",
            "groups:\n",
            "  - name: dimensions\n    match: [width, height, size]\n",
            "  - name: events\n    after: class\n",
        );
        let profile = Profile::from_yaml(yaml).unwrap();
        // Updated in place: `match` is replaced, the position kept.
        let groups = names(&profile);
        let dimensions = groups.iter().position(|g| *g == "dimensions").unwrap();
        assert_eq!(groups[dimensions - 1], "key-value");
        assert_eq!(group_of(&profile, "size"), "dimensions");
        assert_eq!(&names(&profile)[..3], ["global", "class", "events"]);
        assert_eq!(group_of(&profile, "onclick"), "events");
    }

    #[test]
    fn a_mixin_places_groups_among_earlier_profiles() {
        // `bs` doesn't extend `html`, yet places its group before `html`'s `data`.
        let mut resolver = |spec: &str, _: Option<&str>| {
            match spec {
            "bs" => Some((
                spec.to_owned(),
                "schemaVersion: 1\ngroups:\n  - name: bootstrap\n    match: [data-bs-*]\n    before: data\n"
                    .to_owned(),
            )),
            _ => crate::extends::builtin(spec),
        }
        };
        let yaml = "schemaVersion: 1\nname: x\nextends: [html, bs]\n";
        let profile = Profile::from_yaml_with(yaml, &mut resolver).unwrap();
        let groups = names(&profile);
        let data = groups.iter().position(|g| *g == "data").unwrap();
        assert_eq!(groups[data - 1], "bootstrap");
    }

    #[test]
    fn a_base_may_be_partial() {
        let mut resolver = |spec: &str, _: Option<&str>| {
            (spec == "layout").then(|| {
                (
                    spec.to_owned(),
                    "schemaVersion: 1\nlayout:\n  oneAttributePerLine: true\n".to_owned(),
                )
            })
        };
        let yaml = "schemaVersion: 1\nname: x\nextends: layout\ngroups:\n  - name: a\n    fallback: true\n";
        let profile = Profile::from_yaml_with(yaml, &mut resolver).unwrap();
        assert!(profile.layout.one_attribute_per_line);
    }

    #[test]
    fn rejects_bad_extends() {
        let unknown = "schemaVersion: 1\nname: x\nextends: nope\n";
        assert!(matches!(
            Profile::from_yaml(unknown),
            Err(ProfileError::UnknownProfile(name)) if name == "nope"
        ));

        let anchor = "schemaVersion: 1\nname: x\nextends: html\ngroups:\n  - name: b\n    match: [x]\n    before: nope\n";
        assert!(matches!(
            Profile::from_yaml(anchor),
            Err(ProfileError::Extends(_))
        ));

        let both = "schemaVersion: 1\nname: x\nextends: html\ngroups:\n  - name: b\n    match: [x]\n    before: data\n    after: data\n";
        assert!(matches!(
            Profile::from_yaml(both),
            Err(ProfileError::Extends(_))
        ));

        let mut cycle = |spec: &str, _: Option<&str>| {
            let other = if spec == "a" { "b" } else { "a" };
            Some((
                spec.to_owned(),
                format!("schemaVersion: 1\nextends: {other}\n"),
            ))
        };
        let yaml = "schemaVersion: 1\nname: x\nextends: a\n";
        assert!(matches!(
            Profile::from_yaml_with(yaml, &mut cycle),
            Err(ProfileError::Extends(_))
        ));

        // A base with two fallback groups after merging is still invalid.
        let two = "schemaVersion: 1\nname: x\nextends: html\ngroups:\n  - name: rest\n    fallback: true\n";
        assert!(matches!(
            Profile::from_yaml(two),
            Err(ProfileError::Fallback(2))
        ));
    }

    /// Packages for `plugin`, plus the built-in profiles for `extends`.
    struct Packages(&'static [(&'static str, &'static str)]);

    impl Resolver for Packages {
        fn resolve(&mut self, spec: &str, _from: Option<&str>) -> Option<(String, String)> {
            crate::extends::builtin(spec)
        }

        fn resolve_plugin(&mut self, name: &str, _from: Option<&str>) -> Option<(String, String)> {
            let (_, yaml) = self.0.iter().find(|(package, _)| *package == name)?;
            Some((format!("plugin:{name}"), (*yaml).to_owned()))
        }
    }

    const WIDGETS: &[(&str, &str)] = &[
        (
            "widget-a",
            "schemaVersion: 1\nname: widget-a\nextends: vue\nlayout:\n  oneAttributePerLine: false\ngroups:\n  - name: widget\n    match: [only-a, shared]\n    before: other\n",
        ),
        (
            "widget-b",
            "schemaVersion: 1\nname: widget-b\nextends: vue\ngroups:\n  - name: widget\n    match: [only-b, shared]\n    before: other\n  - name: dimensions\n    match: [width, height, size]\n",
        ),
    ];

    #[test]
    fn later_plugins_win() {
        let yaml = "schemaVersion: 1\nname: app\nextends: vue\nplugin: [widget-a, widget-b]\n";
        let profile = Profile::from_yaml_with(yaml, &mut Packages(WIDGETS)).unwrap();
        assert_eq!(profile.name(), "app");
        // `widget-b` replaces the `match` of the `widget` group `widget-a` added.
        assert_eq!(group_of(&profile, "only-b"), "widget");
        assert_eq!(group_of(&profile, "only-a"), "other");
        let groups = names(&profile);
        let other = groups.iter().position(|g| *g == "other").unwrap();
        assert_eq!(groups[other - 1], "widget");
        // Mappings still merge key by key, and `vue` is not applied again.
        assert!(!profile.layout.one_attribute_per_line);
        assert!(profile.layout.closing_bracket_newline);

        let yaml = "schemaVersion: 1\nname: app\nextends: vue\nplugin: [widget-b, widget-a]\n";
        let profile = Profile::from_yaml_with(yaml, &mut Packages(WIDGETS)).unwrap();
        assert_eq!(group_of(&profile, "only-a"), "widget");
        assert_eq!(group_of(&profile, "only-b"), "other");
        // `vue`, which `widget-a` extends, doesn't undo what `widget-b` changed.
        assert_eq!(group_of(&profile, "size"), "dimensions");
    }

    #[test]
    fn a_profile_overrides_its_plugins() {
        // Without `extends`, the plugins provide the whole profile.
        let yaml = concat!(
            "schemaVersion: 1\nname: app\nplugin: widget-a\n",
            "layout:\n  oneAttributePerLine: true\n",
            "groups:\n  - name: widget\n    match: [mine]\n",
        );
        let profile = Profile::from_yaml_with(yaml, &mut Packages(WIDGETS)).unwrap();
        assert!(profile.layout.one_attribute_per_line);
        assert_eq!(group_of(&profile, "mine"), "widget");
        assert_eq!(group_of(&profile, "shared"), "other");
        assert_eq!(group_of(&profile, "v-if"), "conditionals");
    }

    #[test]
    fn a_plugin_may_name_plugins() {
        let mut from_seen = Vec::new();
        let mut resolver = PluginLog(&mut from_seen);
        let yaml = "schemaVersion: 1\nname: app\nplugin: kit\n";
        let profile = Profile::from_yaml_with(yaml, &mut resolver).unwrap();
        assert_eq!(group_of(&profile, "only-a"), "widget");
        assert_eq!(
            from_seen,
            [
                ("kit".to_owned(), None),
                ("widget-a".to_owned(), Some("plugin:kit".to_owned()))
            ]
        );
    }

    /// Records which profile names each plugin.
    struct PluginLog<'a>(&'a mut Vec<(String, Option<String>)>);

    impl Resolver for PluginLog<'_> {
        fn resolve(&mut self, spec: &str, _from: Option<&str>) -> Option<(String, String)> {
            crate::extends::builtin(spec)
        }

        fn resolve_plugin(&mut self, name: &str, from: Option<&str>) -> Option<(String, String)> {
            self.0.push((name.to_owned(), from.map(str::to_owned)));
            if name == "kit" {
                return Some((
                    "plugin:kit".to_owned(),
                    "schemaVersion: 1\nplugin: widget-a\n".to_owned(),
                ));
            }
            Packages(WIDGETS).resolve_plugin(name, from)
        }
    }

    #[test]
    fn rejects_bad_plugins() {
        let unknown = "schemaVersion: 1\nname: x\nextends: vue\nplugin: nope\n";
        assert!(matches!(
            Profile::from_yaml_with(unknown, &mut Packages(WIDGETS)),
            Err(ProfileError::UnknownPlugin(name)) if name == "nope"
        ));
        // Without a resolver that knows packages, no plugin is found.
        let known = "schemaVersion: 1\nname: x\nextends: vue\nplugin: widget-a\n";
        assert!(matches!(
            Profile::from_yaml(known),
            Err(ProfileError::UnknownPlugin(_))
        ));
        let not_a_string = "schemaVersion: 1\nname: x\nextends: vue\nplugin: [1]\n";
        assert!(matches!(
            Profile::from_yaml_with(not_a_string, &mut Packages(WIDGETS)),
            Err(ProfileError::Plugin(_))
        ));
    }

    const VERSIONED: &[(&str, &str)] = &[
        (
            "kit",
            "schemaVersion: 1\nname: kit\nversion: '1.2'\ngroups:\n  - name: kit\n    match: [kit-prop]\n    after: global\n",
        ),
        (
            "@scope/kit",
            "schemaVersion: 1\nname: scoped\nversion: 2\ngroups:\n  - name: kit\n    match: [scoped-prop]\n    after: global\n",
        ),
        (
            "plain",
            "schemaVersion: 1\nname: plain\ngroups:\n  - name: kit\n    match: [plain-prop]\n    after: global\n",
        ),
    ];

    /// Loads `vue` plus `plugin: [<entry>]`; returns the group of `prop` and the warnings.
    fn with_plugin(entry: &str, prop: &str) -> (String, Vec<String>) {
        let yaml = format!("schemaVersion: 1\nname: app\nextends: vue\nplugin: ['{entry}']\n");
        let profile = Profile::from_yaml_with(&yaml, &mut Packages(VERSIONED)).unwrap();
        (
            group_of(&profile, prop).to_owned(),
            profile.warnings().to_vec(),
        )
    }

    #[test]
    fn a_version_pin_matches_by_leading_components() {
        for entry in ["kit", "kit@1", "kit@1.2", "kit@01"] {
            assert_eq!(
                with_plugin(entry, "kit-prop"),
                ("kit".to_owned(), vec![]),
                "{entry}"
            );
        }
        assert_eq!(with_plugin("@scope/kit@2", "scoped-prop").0, "kit");
        assert_eq!(with_plugin("@scope/kit", "scoped-prop").0, "kit");
    }

    #[test]
    fn a_profile_whose_version_does_not_match_is_skipped_with_a_warning() {
        for (entry, found) in [
            ("kit@2", "has version `1.2`"),
            ("kit@1.3", "has version `1.2`"),
            ("kit@1.2.0", "has version `1.2`"),
            ("@scope/kit@1", "has version `2`"),
            ("plain@1", "declares no `version`"),
        ] {
            let prop = if entry.starts_with('@') {
                "scoped-prop"
            } else {
                "kit-prop"
            };
            let prop = if entry.starts_with("plain") {
                "plain-prop"
            } else {
                prop
            };
            let (group, warnings) = with_plugin(entry, prop);
            assert_eq!(group, "other", "{entry}");
            assert_eq!(warnings.len(), 1, "{entry}");
            assert!(
                warnings[0].contains(&format!("plugin `{entry}` skipped")),
                "{warnings:?}"
            );
            assert!(warnings[0].contains(found), "{warnings:?}");
        }
    }

    #[test]
    fn rejects_bad_versions() {
        for entry in ["kit@", "kit@v1", "kit@1.", "kit@^1"] {
            let yaml = format!("schemaVersion: 1\nname: app\nextends: vue\nplugin: ['{entry}']\n");
            assert!(
                matches!(
                    Profile::from_yaml_with(&yaml, &mut Packages(VERSIONED)),
                    Err(ProfileError::Plugin(_))
                ),
                "{entry}"
            );
        }
        let own = "schemaVersion: 1\nname: app\nversion: v1\nextends: vue\n";
        assert!(matches!(
            Profile::from_yaml(own),
            Err(ProfileError::Version(version)) if version == "v1"
        ));
        // The version is the profile's own: it is accepted and not inherited.
        let own = "schemaVersion: 1\nname: app\nversion: 3\nplugin: ['kit@1']\nextends: vue\n";
        assert!(Profile::from_yaml_with(own, &mut Packages(VERSIONED)).is_ok());
    }
}
