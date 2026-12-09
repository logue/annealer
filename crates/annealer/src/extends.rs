//! `extends`: a profile built on top of other profiles.
//!
//! Profiles are merged as YAML before validation, so a partial profile (no
//! fallback group, no `groups` at all) is a valid base. `extends` lists the
//! bases in order and each one overrides the ones before it; the extending
//! profile overrides them all:
//!
//! - Mappings (`layout`, `normalize`, `stylesheet`, …) merge key by key.
//! - Scalars, lists and `classOrder` are replaced.
//! - `groups` merge by `name`: a group with a known name updates that group in
//!   place, key by key (its `match` list is replaced, not appended to); a new
//!   group is appended. `before`/`after` (a group name) place the group, new or
//!   existing, next to another one.
//!
//! `plugin` names packages whose `annealer.yaml` is layered on top in the same
//! way, after the `extends` bases and before the profile itself, so the last
//! plugin listed wins over the ones before it. An entry may pin the rule
//! version the package's profile declares (`version`, not the npm version):
//! `vue-codemirror6@1` matches `version: 1`, `1.2` or `1.2.3`. A profile whose
//! version doesn't match is skipped with a warning. Each profile is merged once:
//! a base that two layers share (`extends: vue` in a project and in each of
//! its plugins) is applied where it first appears and skipped after that, so
//! it does not undo what came in between.

use yaml_serde::{Mapping, Value};

use crate::error::ProfileError;

/// Loads the profiles `extends` names.
///
/// `resolve(spec, from)` returns `(id, yaml)` for the profile `spec` refers
/// to, where `from` is the id of the profile that names it (`None` for the
/// profile passed in). The id identifies the profile for cycle detection and
/// is the `from` of the profiles it extends in turn (a file path, so relative
/// paths resolve against the extending file). Returning `None` means no such
/// profile.
pub trait Resolver {
    fn resolve(&mut self, spec: &str, from: Option<&str>) -> Option<(String, String)>;

    /// Loads the profile of the package `name` a `plugin` entry names
    /// (`node_modules/<name>/annealer.yaml`), as [`Resolver::resolve`] does
    /// for `extends`. The default knows no packages.
    fn resolve_plugin(&mut self, name: &str, from: Option<&str>) -> Option<(String, String)> {
        let _ = (name, from);
        None
    }
}

impl<F> Resolver for F
where
    F: FnMut(&str, Option<&str>) -> Option<(String, String)>,
{
    fn resolve(&mut self, spec: &str, from: Option<&str>) -> Option<(String, String)> {
        self(spec, from)
    }
}

/// Built-in profiles only.
pub(crate) struct Builtins;

impl Resolver for Builtins {
    fn resolve(&mut self, spec: &str, _from: Option<&str>) -> Option<(String, String)> {
        builtin(spec)
    }
}

/// `(id, yaml)` of a built-in profile, as a [`Resolver`] returns it.
pub(crate) fn builtin(spec: &str) -> Option<(String, String)> {
    crate::profile::builtin_yaml(spec).map(|yaml| (format!("builtin:{spec}"), yaml.to_owned()))
}

const EXTENDS: &str = "extends";
const PLUGIN: &str = "plugin";
/// The rule version of a profile itself; never inherited.
const VERSION: &str = "version";
const GROUPS: &str = "groups";
const CLASS_ORDER: &str = "classOrder";
const BEFORE: &str = "before";
const AFTER: &str = "after";

/// Parses `yaml` and merges in everything it extends.
///
/// The `extends` chain is flattened depth first into a list of layers (each
/// profile after the profiles it extends), and the layers are merged in order
/// onto one profile. So a mixin's `before`/`after` can name a group of any
/// profile listed before it, not only of the profiles it extends itself.
///
/// Also returns the warnings of the merge (plugins skipped for their version).
pub(crate) fn resolve(
    yaml: &str,
    resolver: &mut dyn Resolver,
) -> Result<(Value, Vec<String>), ProfileError> {
    let value: Value = yaml_serde::from_str(yaml)?;
    let Value::Mapping(own) = value else {
        // Not a profile; let validation report it.
        return Ok((value, Vec::new()));
    };
    let mut merged = Mapping::new();
    let mut state = State {
        resolver,
        stack: Vec::new(),
        applied: Vec::new(),
        warnings: Vec::new(),
    };
    apply(own, None, &mut state, &mut merged)?;
    Ok((Value::Mapping(merged), state.warnings))
}

/// Splits a `plugin` entry into the package name and the version pin:
/// `vue-codemirror6@1` → (`vue-codemirror6`, `Some("1")`). A leading `@` is
/// the scope of the name (`@scope/kit@2`).
fn split_pin(spec: &str) -> Result<(&str, Option<&str>), ProfileError> {
    let Some(at) = spec.rfind('@').filter(|&at| at > 0) else {
        return Ok((spec, None));
    };
    let (name, pin) = (&spec[..at], &spec[at + 1..]);
    if !is_version(pin) {
        return Err(ProfileError::Plugin(format!(
            "`{spec}`: the version after `@` must be numbers separated by dots, like `1` or `1.2`"
        )));
    }
    Ok((name, Some(pin)))
}

/// `1`, `1.2`, `1.2.3`, …
fn is_version(version: &str) -> bool {
    version
        .split('.')
        .all(|part| !part.is_empty() && part.bytes().all(|byte| byte.is_ascii_digit()))
}

/// Whether `version` starts with the components of `pin`: `1` matches `1`,
/// `1.2` and `1.2.3`; `1.2` matches `1.2` and `1.2.3`.
fn matches_pin(version: &str, pin: &str) -> bool {
    let mut version = version.split('.');
    pin.split('.').all(|part| {
        version
            .next()
            .is_some_and(|own| own.trim_start_matches('0') == part.trim_start_matches('0'))
    })
}

/// The `version` a profile declares: an integer or a string like `1.2`.
fn declared_version(profile: &Mapping) -> Result<Option<String>, ProfileError> {
    let version = match profile.get(VERSION) {
        None => return Ok(None),
        Some(Value::Number(number)) if number.is_u64() => number.to_string(),
        Some(Value::String(version)) if is_version(version) => version.clone(),
        Some(other) => {
            let text = yaml_serde::to_string(other).unwrap_or_default();
            return Err(ProfileError::Version(text.trim().to_owned()));
        }
    };
    Ok(Some(version))
}

/// Where a layer comes from.
#[derive(Clone, Copy)]
enum Kind {
    Extends,
    Plugin,
}

struct State<'a> {
    resolver: &'a mut dyn Resolver,
    /// Ids of the profiles being merged, for cycle detection.
    stack: Vec<String>,
    /// Ids of the profiles already merged.
    applied: Vec<String>,
    warnings: Vec<String>,
}

/// The strings of `extends` or `plugin`: one string or a list of them.
fn specs(value: Option<Value>, key: &str) -> Result<Vec<String>, ProfileError> {
    let error = |message: String| match key {
        PLUGIN => ProfileError::Plugin(message),
        _ => ProfileError::Extends(message),
    };
    match value {
        None => Ok(Vec::new()),
        Some(Value::String(spec)) => Ok(vec![spec]),
        Some(Value::Sequence(specs)) => specs
            .into_iter()
            .map(|spec| match spec {
                Value::String(spec) => Ok(spec),
                _ => Err(error(format!("`{key}` entries must be strings"))),
            })
            .collect(),
        Some(_) => Err(error(format!(
            "`{key}` must be a string or a list of strings"
        ))),
    }
}

/// Merges the profiles `own` extends, then its plugins, then `own`, onto
/// `merged`.
fn apply(
    mut own: Mapping,
    id: Option<&str>,
    state: &mut State<'_>,
    merged: &mut Mapping,
) -> Result<(), ProfileError> {
    if let Some(version) = own.get("schemaVersion").and_then(Value::as_u64)
        && version != 1
    {
        return Err(ProfileError::SchemaVersion(
            u32::try_from(version).unwrap_or(u32::MAX),
        ));
    }
    declared_version(&own)?;
    own.remove(VERSION);
    let bases = specs(own.remove(EXTENDS), EXTENDS)?;
    let plugins = specs(own.remove(PLUGIN), PLUGIN)?;
    let layers = bases
        .into_iter()
        .map(|spec| (Kind::Extends, spec))
        .chain(plugins.into_iter().map(|name| (Kind::Plugin, name)));
    for (kind, spec) in layers {
        layer(kind, &spec, id, state, merged)?;
    }
    merge(merged, own)
}

/// Merges the profile an `extends` or `plugin` entry of profile `id` names.
fn layer(
    kind: Kind,
    spec: &str,
    id: Option<&str>,
    state: &mut State<'_>,
    merged: &mut Mapping,
) -> Result<(), ProfileError> {
    let (name, pin) = match kind {
        Kind::Extends => (spec, None),
        Kind::Plugin => split_pin(spec)?,
    };
    let (base_id, base_yaml) = match kind {
        Kind::Extends => state
            .resolver
            .resolve(spec, id)
            .ok_or_else(|| ProfileError::UnknownProfile(spec.to_owned()))?,
        Kind::Plugin => state
            .resolver
            .resolve_plugin(name, id)
            .ok_or_else(|| ProfileError::UnknownPlugin(name.to_owned()))?,
    };
    if state.stack.contains(&base_id) || id == Some(base_id.as_str()) {
        return Err(ProfileError::Extends(format!("`{spec}` extends itself")));
    }
    if state.applied.contains(&base_id) {
        return Ok(());
    }
    let label = match kind {
        Kind::Extends => format!("`{spec}`"),
        Kind::Plugin => format!("plugin `{spec}`"),
    };
    let in_base = |error: ProfileError| match error {
        ProfileError::Extends(message) => ProfileError::Extends(format!("in {label}: {message}")),
        error => ProfileError::Extends(format!("in {label}: {error}")),
    };
    let base = match yaml_serde::from_str(&base_yaml).map_err(|error| in_base(error.into()))? {
        Value::Mapping(base) => base,
        _ => return Err(in_base(ProfileError::Extends("not a mapping".to_owned()))),
    };
    if let Some(pin) = pin {
        let version = declared_version(&base).map_err(in_base)?;
        if !version
            .as_deref()
            .is_some_and(|version| matches_pin(version, pin))
        {
            let found = version.map_or_else(
                || "declares no `version`".to_owned(),
                |version| format!("has version `{version}`"),
            );
            state.warnings.push(format!(
                "plugin `{spec}` skipped: the profile of `{name}` {found}"
            ));
            return Ok(());
        }
    }
    state.stack.push(base_id.clone());
    apply(base, Some(&base_id), state, merged).map_err(in_base)?;
    state.stack.pop();
    state.applied.push(base_id);
    Ok(())
}

/// Merges `over` into `base`; `over` wins.
fn merge(base: &mut Mapping, over: Mapping) -> Result<(), ProfileError> {
    for (key, value) in over {
        let name = key.as_str().unwrap_or_default();
        if name == GROUPS {
            let Value::Sequence(groups) = value else {
                base.insert(key, value);
                continue;
            };
            let existing = match base.get_mut(GROUPS) {
                Some(Value::Sequence(existing)) => existing,
                _ => {
                    base.insert(key.clone(), Value::Sequence(Vec::new()));
                    match base.get_mut(GROUPS) {
                        Some(Value::Sequence(existing)) => existing,
                        _ => unreachable!(),
                    }
                }
            };
            merge_groups(existing, groups)?;
            continue;
        }
        match (base.get_mut(&key), value) {
            (Some(Value::Mapping(base)), Value::Mapping(over)) if name != CLASS_ORDER => {
                merge(base, over)?;
            }
            (_, value) => {
                base.insert(key, value);
            }
        }
    }
    Ok(())
}

fn group_name(group: &Value) -> Option<&str> {
    group.get("name").and_then(Value::as_str)
}

fn merge_groups(base: &mut Vec<Value>, over: Vec<Value>) -> Result<(), ProfileError> {
    // Names `over` itself declares: only inherited groups merge by name, so a
    // name repeated within one profile stays a duplicate for validation.
    let mut own = Vec::new();
    for group in over {
        let Value::Mapping(mut group) = group else {
            base.push(group);
            continue;
        };
        if let Some(name) = group.get("name").and_then(Value::as_str) {
            if own.iter().any(|own| own == name) {
                group.remove(BEFORE);
                group.remove(AFTER);
                base.push(Value::Mapping(group));
                continue;
            }
            own.push(name.to_owned());
        }
        let anchor = match (group.remove(BEFORE), group.remove(AFTER)) {
            (Some(_), Some(_)) => {
                return Err(ProfileError::Extends(format!(
                    "group `{}` sets both `before` and `after`",
                    group
                        .get("name")
                        .and_then(Value::as_str)
                        .unwrap_or_default()
                )));
            }
            (Some(anchor), None) => Some((anchor, false)),
            (None, Some(anchor)) => Some((anchor, true)),
            (None, None) => None,
        };
        let name = group.get("name").and_then(Value::as_str).map(str::to_owned);
        let position = name
            .as_deref()
            .and_then(|name| base.iter().position(|g| group_name(g) == Some(name)));
        let merged = match position {
            Some(index) => {
                let Value::Mapping(mut existing) = base.remove(index) else {
                    unreachable!("groups with a name are mappings")
                };
                for (key, value) in group {
                    existing.insert(key, value);
                }
                if anchor.is_none() {
                    base.insert(index, Value::Mapping(existing));
                    continue;
                }
                existing
            }
            None => group,
        };
        let index = match anchor {
            None => base.len(),
            Some((anchor, after)) => {
                let anchor_name = anchor.as_str().unwrap_or_default();
                let index = base
                    .iter()
                    .position(|g| group_name(g) == Some(anchor_name))
                    .ok_or_else(|| {
                        ProfileError::Extends(format!(
                            "group `{}` is placed next to unknown group `{anchor_name}`",
                            name.as_deref().unwrap_or_default()
                        ))
                    })?;
                index + usize::from(after)
            }
        };
        base.insert(index, Value::Mapping(merged));
    }
    Ok(())
}
