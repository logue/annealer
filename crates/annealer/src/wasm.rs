//! JavaScript bindings, built with `wasm-pack` for the npm package.

use wasm_bindgen::prelude::*;

use crate::{ClassOrder, Config, Language, Profile, Resolver, StylesheetOrder};

/// Built-in profiles for `extends`, and `resolve_plugin` for `plugin`.
struct JsResolver {
    resolve_plugin: Option<js_sys::Function>,
}

impl Resolver for JsResolver {
    fn resolve(&mut self, spec: &str, _from: Option<&str>) -> Option<(String, String)> {
        crate::extends::builtin(spec)
    }

    /// Calls `resolve_plugin(name, from)`, `from` being the package whose
    /// profile names `name` (`undefined` for the profile passed in).
    fn resolve_plugin(&mut self, name: &str, from: Option<&str>) -> Option<(String, String)> {
        let callback = self.resolve_plugin.as_ref()?;
        let from = from
            .and_then(|from| from.strip_prefix("plugin:"))
            .map_or(JsValue::UNDEFINED, JsValue::from_str);
        let yaml = callback
            .call2(&JsValue::NULL, &JsValue::from_str(name), &from)
            .ok()?
            .as_string()?;
        Some((format!("plugin:{name}"), yaml))
    }
}

fn language(name: &str) -> Result<Language, JsError> {
    match name {
        "html" => Ok(Language::Html),
        "vue" => Ok(Language::Vue),
        "css" => Ok(Language::Css),
        "scss" => Ok(Language::Scss),
        "sass" => Ok(Language::Sass),
        "less" => Ok(Language::Less),
        _ => Err(JsError::new(&format!("unknown language `{name}`"))),
    }
}

/// Formats `input`.
///
/// `profile` is a built-in profile name (`html`, `vue`) or a profile's YAML
/// text; when omitted, the built-in profile for `language` is used.
/// `class_order` is a built-in class order name (`tailwind`, `bootstrap`) or a class order
/// YAML text; it overrides the profile's `classOrder`. `stylesheet_order` is a
/// built-in stylesheet order name (`default`) or a stylesheet order YAML text;
/// it overrides the profile's `stylesheet.order`. `resolve_plugin(name, from)`
/// returns the YAML text of the profile of package `name` for the profile's
/// `plugin` entries, or `undefined` when there is none. `on_warning(message)`
/// receives the problems that don't stop formatting, such as a `plugin` entry
/// skipped because its version pin doesn't match.
#[wasm_bindgen]
pub fn format(
    input: &str,
    language: &str,
    profile: Option<String>,
    class_order: Option<String>,
    stylesheet_order: Option<String>,
    resolve_plugin: Option<js_sys::Function>,
    on_warning: Option<js_sys::Function>,
) -> Result<String, JsError> {
    let language = self::language(language)?;
    let config = match profile {
        None => Config::for_language(language),
        Some(spec) => {
            let profile = match Profile::builtin(&spec) {
                Some(profile) => profile,
                None => Profile::from_yaml_with(&spec, &mut JsResolver { resolve_plugin })?,
            };
            if let Some(on_warning) = &on_warning {
                for warning in profile.warnings() {
                    // A throwing callback must not stop formatting.
                    let _ = on_warning.call1(&JsValue::NULL, &JsValue::from_str(warning));
                }
            }
            Config::new(language, profile)
        }
    };
    let config = match class_order {
        None => config,
        Some(spec) => config.with_class_order(Some(match ClassOrder::builtin(&spec) {
            Some(class_order) => class_order,
            None => ClassOrder::from_yaml(&spec)?,
        })),
    };
    let config = match stylesheet_order {
        None => config,
        Some(spec) => config.with_stylesheet_order(Some(match StylesheetOrder::builtin(&spec) {
            Some(order) => order,
            None => StylesheetOrder::from_yaml(&spec)?,
        })),
    };
    Ok(crate::format(input, &config)?)
}

/// The YAML text of a built-in class order, as a starting point for a custom one.
#[wasm_bindgen(js_name = builtinClassOrder)]
pub fn builtin_class_order(name: &str) -> Option<String> {
    crate::class_order::builtin_yaml(name).map(str::to_owned)
}

/// The YAML text of a built-in profile, as a starting point for a custom one.
#[wasm_bindgen(js_name = builtinProfile)]
pub fn builtin_profile(name: &str) -> Option<String> {
    crate::profile::builtin_yaml(name).map(str::to_owned)
}

/// The YAML text of a built-in stylesheet order, as a starting point for a custom one.
#[wasm_bindgen(js_name = builtinStylesheetOrder)]
pub fn builtin_stylesheet_order(name: &str) -> Option<String> {
    crate::stylesheet_order::builtin_yaml(name).map(str::to_owned)
}
