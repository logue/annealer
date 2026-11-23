//! Declaration ordering for stylesheets (CSS, SCSS, Sass, Less), driven by a
//! stylesheet order profile (YAML).
//!
//! A stylesheet order is independent of the attribute profiles: standalone
//! stylesheet files use it directly, and the `html` and `vue` profiles refer
//! to it for `<style>` blocks and `style` attributes.
//!
//! Declarations are moved group by group (`border`, `font`, …), in the order
//! the groups are listed. By default they are **not sorted within a group**:
//! they keep their source order, since reordering e.g. `border` and
//! `border-color` can change the result. `declarationOrder` opts in to
//! sorting within groups, in one of malva's orders.

use std::collections::HashSet;

use malva::config::DeclarationOrder;
use serde::Deserialize;

use crate::error::ProfileError;

const SCHEMA_VERSION: u32 = 1;

const DEFAULT: &str = include_str!("../stylesheet-orders/default.yaml");

/// The YAML source of a built-in stylesheet order.
pub(crate) fn builtin_yaml(name: &str) -> Option<&'static str> {
    match name {
        "default" => Some(DEFAULT),
        _ => None,
    }
}

/// Where vendor-prefixed declarations (`-webkit-…`) go.
#[derive(Clone, Copy, Debug, Default, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum VendorPrefix {
    /// In the group of the unprefixed property, in source order.
    #[default]
    Alongside,
    /// Before all other declarations of the same run, in alphabetical order.
    ///
    /// Not at the end: prefixed properties are often aliases of the standard
    /// one, and the later declaration wins. Keeping them first lets the
    /// standard property win, as Autoprefixer's output does.
    Start,
}

/// What ends a run of declarations that are ordered as a unit.
#[derive(Clone, Copy, Debug, Default, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "kebab-case")]
enum RunBoundary {
    /// Other statements and comments.
    NonDeclaration,
    /// Other statements, comments and blank lines.
    #[default]
    NonDeclarationAndEmptyLine,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct RawStylesheetOrder {
    schema_version: u32,
    name: String,
    #[serde(default)]
    description: Option<String>,
    #[serde(default)]
    vendor_prefix: VendorPrefix,
    #[serde(default)]
    run_boundary: RunBoundary,
    /// Sorts within groups; off by default.
    #[serde(default)]
    declaration_order: Option<DeclarationOrder>,
    groups: Vec<RawGroup>,
}

/// Unlike attribute groups there is no per-group `sort`; `declarationOrder`
/// applies to every group.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct RawGroup {
    name: String,
    #[serde(default, rename = "match")]
    patterns: Vec<String>,
    #[serde(default)]
    fallback: bool,
}

#[derive(Clone, Debug)]
enum Pattern {
    Exact(String),
    Prefix(String),
}

impl Pattern {
    fn compile(group: &str, pattern: &str) -> Result<Self, ProfileError> {
        let pattern = pattern.to_ascii_lowercase();
        match pattern.find('*') {
            None => Ok(Self::Exact(pattern)),
            Some(i) if i == pattern.len() - 1 => Ok(Self::Prefix(pattern[..i].to_owned())),
            Some(_) => Err(ProfileError::Pattern {
                group: group.to_owned(),
                pattern,
            }),
        }
    }

    /// Exact matches beat any prefix; longer prefixes beat shorter ones.
    fn specificity(&self, key: &str) -> Option<usize> {
        match self {
            Self::Exact(name) => (name == key).then_some(usize::MAX),
            Self::Prefix(prefix) => key.starts_with(prefix.as_str()).then_some(prefix.len()),
        }
    }
}

/// A validated stylesheet order profile.
#[derive(Clone, Debug)]
pub struct StylesheetOrder {
    name: String,
    description: Option<String>,
    groups: Vec<Vec<Pattern>>,
    fallback: usize,
    pub(crate) vendor_prefix: VendorPrefix,
    /// Whether a blank line also ends a run of ordered declarations.
    pub(crate) split_on_empty_line: bool,
    /// Order within groups; `None` keeps source order.
    pub(crate) declaration_order: Option<DeclarationOrder>,
}

impl StylesheetOrder {
    /// Parses and validates a stylesheet order profile from YAML.
    pub fn from_yaml(yaml: &str) -> Result<Self, ProfileError> {
        let raw: RawStylesheetOrder = yaml_serde::from_str(yaml)?;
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
        if raw.name.is_empty() {
            return Err(ProfileError::EmptyName);
        }
        let mut seen = HashSet::new();
        let mut groups = Vec::with_capacity(raw.groups.len());
        for group in raw.groups {
            if group.name.is_empty() {
                return Err(ProfileError::EmptyName);
            }
            if !seen.insert(group.name.clone()) {
                return Err(ProfileError::DuplicateGroup(group.name));
            }
            if group.patterns.is_empty() && !group.fallback {
                return Err(ProfileError::EmptyGroup(group.name));
            }
            groups.push(
                group
                    .patterns
                    .iter()
                    .map(|pattern| Pattern::compile(&group.name, pattern))
                    .collect::<Result<_, _>>()?,
            );
        }
        Ok(Self {
            name: raw.name,
            description: raw.description,
            groups,
            fallback,
            vendor_prefix: raw.vendor_prefix,
            split_on_empty_line: raw.run_boundary == RunBoundary::NonDeclarationAndEmptyLine,
            declaration_order: raw.declaration_order,
        })
    }

    /// A built-in stylesheet order by name (`default`).
    pub fn builtin(name: &str) -> Option<Self> {
        let yaml = builtin_yaml(name)?;
        Some(Self::from_yaml(yaml).expect("built-in stylesheet orders are valid"))
    }

    /// The YAML source of a built-in stylesheet order (`default`).
    pub fn builtin_yaml(name: &str) -> Option<&'static str> {
        builtin_yaml(name)
    }

    pub fn name(&self) -> &str {
        &self.name
    }

    pub fn description(&self) -> Option<&str> {
        self.description.as_deref()
    }

    /// The group of a property: the most specific match (exact name, then
    /// the longest prefix), or the fallback group. `property` must already
    /// be lowercased, with any vendor prefix removed.
    pub(crate) fn classify(&self, property: &str) -> usize {
        let mut best: Option<(usize, usize)> = None;
        for (group, patterns) in self.groups.iter().enumerate() {
            for pattern in patterns {
                if let Some(specificity) = pattern.specificity(property)
                    && best.is_none_or(|(_, current)| specificity > current)
                {
                    best = Some((group, specificity));
                }
            }
        }
        best.map_or(self.fallback, |(group, _)| group)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn builtin_default_is_valid() {
        let order = StylesheetOrder::builtin("default").unwrap();
        assert_eq!(order.name(), "default");
    }

    #[test]
    fn classifies_by_most_specific_match() {
        let yaml = "schemaVersion: 1\nname: x\ngroups:\n  - name: border\n    match: [border*]\n  - name: radius\n    match: [border-radius]\n  - name: rest\n    fallback: true\n";
        let order = StylesheetOrder::from_yaml(yaml).unwrap();
        assert_eq!(order.classify("border-color"), 0);
        assert_eq!(order.classify("border-radius"), 1);
        assert_eq!(order.classify("color"), 2);
    }

    #[test]
    fn rejects_sort_and_missing_fallback() {
        let sort = "schemaVersion: 1\nname: x\ngroups:\n  - name: a\n    fallback: true\n    sort: alphabetical\n";
        assert!(StylesheetOrder::from_yaml(sort).is_err());
        let no_fallback = "schemaVersion: 1\nname: x\ngroups:\n  - name: a\n    match: [color]\n";
        assert!(matches!(
            StylesheetOrder::from_yaml(no_fallback),
            Err(ProfileError::Fallback(0))
        ));
    }
}
