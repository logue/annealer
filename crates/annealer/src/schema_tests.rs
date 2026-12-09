//! Keeps `schema/profile.schema.json` and the Rust profile loader in agreement.

use serde_json::Value;

use crate::class_order::ClassOrder;
use crate::profile::Profile;
use crate::stylesheet_order::StylesheetOrder;

const SCHEMA: &str = include_str!("../schema/profile.schema.json");
const CLASS_ORDER_SCHEMA: &str = include_str!("../schema/class-order.schema.json");
const STYLESHEET_ORDER_SCHEMA: &str = include_str!("../schema/stylesheet-order.schema.json");

fn schema() -> Value {
    serde_json::from_str(SCHEMA).unwrap()
}

/// The profile schema, with the class and stylesheet order schemas it references.
fn validator() -> jsonschema::Validator {
    let class_order: Value = serde_json::from_str(CLASS_ORDER_SCHEMA).unwrap();
    let class_order_id = class_order["$id"].as_str().unwrap().to_owned();
    let stylesheet_order: Value = serde_json::from_str(STYLESHEET_ORDER_SCHEMA).unwrap();
    let stylesheet_order_id = stylesheet_order["$id"].as_str().unwrap().to_owned();
    let registry = jsonschema::Registry::new()
        .add(class_order_id, class_order)
        .unwrap()
        .add(stylesheet_order_id, stylesheet_order)
        .unwrap()
        .prepare()
        .unwrap();
    jsonschema::options()
        .with_registry(&registry)
        .build(&schema())
        .unwrap()
}

fn class_order_validator() -> jsonschema::Validator {
    jsonschema::validator_for(&serde_json::from_str(CLASS_ORDER_SCHEMA).unwrap()).unwrap()
}

fn class_order_schema_accepts(yaml: &str) -> bool {
    let instance: Value = yaml_serde::from_str(yaml).unwrap();
    class_order_validator().is_valid(&instance)
}

fn schema_accepts(yaml: &str) -> bool {
    let instance: Value = yaml_serde::from_str(yaml).unwrap();
    validator().is_valid(&instance)
}

/// A minimal valid profile followed by `extra` top-level YAML.
fn profile_with(extra: &str) -> String {
    format!("schemaVersion: 1\nname: x\ngroups:\n  - name: rest\n    fallback: true\n{extra}")
}

fn profile_with_groups(groups: &str) -> String {
    format!("schemaVersion: 1\nname: x\ngroups:\n  - name: rest\n    fallback: true\n{groups}")
}

#[test]
fn builtin_profiles_match_schema() {
    for yaml in [
        include_str!("../profiles/html.yaml"),
        include_str!("../profiles/vue.yaml"),
    ] {
        let instance: Value = yaml_serde::from_str(yaml).unwrap();
        let errors: Vec<String> = validator()
            .iter_errors(&instance)
            .map(|error| format!("{}: {error}", error.instance_path()))
            .collect();
        assert!(errors.is_empty(), "{errors:#?}");
    }
}

#[test]
fn schema_and_loader_agree() {
    let cases = [
        // (profile, valid)
        (profile_with(""), true),
        (
            profile_with(
                "description: d\nnormalize:\n  directiveShorthand: true\nlayout:\n  oneAttributePerLine: true\n",
            ),
            true,
        ),
        (
            profile_with(
                "stylesheet:\n  order: default\n",
            ),
            true,
        ),
        (
            profile_with_groups("  - name: all\n    match: ['*']\n"),
            true,
        ),
        (profile_with("layout:\n  contentNewline: {}\n"), true),
        (
            profile_with(
                "layout:\n  contentNewline:\n    ignore: [pre, MyComp]\n    allowEmptyLines: true\n",
            ),
            true,
        ),
        (profile_with("layout:\n  contentNewline: true\n"), false),
        (
            profile_with("layout:\n  contentNewline:\n    ignores: [pre]\n"),
            false,
        ),
        (profile_with("stylesheet:\n  styleAttribute: true\n"), true),
        (profile_with("classOrder: tailwind\n"), true),
        (profile_with("classOrder: bootstrap\n"), true),
        (profile_with("classOrder: bulma\n"), false),
        (
            profile_with(
                "classOrder:\n  schemaVersion: 1\n  name: own\n  propertyOrder: [display]\n  rules:\n    - match: [d-*]\n      properties: [display]\n",
            ),
            true,
        ),
        (
            profile_with("classOrder:\n  schemaVersion: 1\n  name: own\n  rules: []\n"),
            false,
        ),
        (
            profile_with("stylesheet:\n  styleAttribute: yes please\n"),
            false,
        ),
        (profile_with("extra: 1\n"), false),
        (profile_with("normalize:\n  shorthand: true\n"), false),
        (
            profile_with(
                "stylesheet:\n  order:\n    schemaVersion: 1\n    name: own\n    groups:\n      - name: rest\n        fallback: true\n",
            ),
            true,
        ),
        (profile_with("stylesheet:\n  order: smacss\n"), false),
        (profile_with("stylesheet:\n  vendorPrefix: start\n"), false),
        (profile_with("stylesheet:\n  declarationOrder: smacss\n"), false),
        (
            profile_with("stylesheet:\n  malva:\n    printWidth: 100\n"),
            false,
        ),
        (profile_with_groups("  - name: a\n"), false),
        (profile_with_groups("  - name: a\n    match: []\n"), false),
        (
            profile_with_groups("  - name: a\n    match: ['*-x']\n"),
            false,
        ),
        (
            profile_with_groups("  - name: a\n    match: [id]\n    sort: random\n"),
            false,
        ),
        (
            profile_with_groups("  - name: ''\n    match: [id]\n"),
            false,
        ),
        (
            "schemaVersion: 2\nname: x\ngroups:\n  - name: a\n    fallback: true\n".to_owned(),
            false,
        ),
        (
            "schemaVersion: 1\nname: x\ngroups:\n  - name: a\n    match: [id]\n".to_owned(),
            false,
        ),
        ("schemaVersion: 1\nname: x\nextends: html\n".to_owned(), true),
        ("schemaVersion: 1\nname: x\nextends: [html, vue]\n".to_owned(), true),
        (
            "schemaVersion: 1\nname: x\nextends: html\ngroups:\n  - name: bs\n    match: [data-bs-*]\n    before: data\n".to_owned(),
            true,
        ),
        (
            "schemaVersion: 1\nname: x\nextends: html\ngroups:\n  - name: events\n    after: class\n".to_owned(),
            true,
        ),
        ("schemaVersion: 1\nname: x\nextends: 1\n".to_owned(), false),
        ("schemaVersion: 1\nname: x\nplugin: 1\n".to_owned(), false),
        (
            "schemaVersion: 1\nname: x\nversion: 2\nextends: vue\n".to_owned(),
            true,
        ),
        (
            "schemaVersion: 1\nname: x\nversion: '1.2'\nextends: vue\n".to_owned(),
            true,
        ),
        (
            "schemaVersion: 1\nname: x\nversion: v1\nextends: vue\n".to_owned(),
            false,
        ),
        ("schemaVersion: 1\nname: x\nplugin: [1]\n".to_owned(), false),
        (
            "schemaVersion: 1\nname: x\nextends: html\ngroups:\n  - name: bs\n    match: [x]\n    before: data\n    after: data\n".to_owned(),
            false,
        ),
        (
            "schemaVersion: 1\nname: x\nextends: html\ngroups:\n  - name: bs\n    match: [x]\n    behind: data\n".to_owned(),
            false,
        ),
    ];
    for (yaml, valid) in cases {
        assert_eq!(schema_accepts(&yaml), valid, "schema disagrees on:\n{yaml}");
        assert_eq!(
            Profile::from_yaml(&yaml).is_ok(),
            valid,
            "loader disagrees on:\n{yaml}"
        );
    }
}

/// Rules JSON Schema draft-07 cannot express; only the loader enforces them.
#[test]
fn loader_is_stricter_where_schema_cannot_be() {
    let two_fallbacks = profile_with_groups("  - name: more\n    fallback: true\n");
    let duplicate_names = profile_with_groups("  - name: rest\n    match: [id]\n");
    // Only the merged profile shows these.
    let unknown_base = "schemaVersion: 1\nname: x\nextends: nope\n".to_owned();
    let unknown_anchor =
        "schemaVersion: 1\nname: x\nextends: html\ngroups:\n  - name: b\n    match: [x]\n    before: nope\n"
            .to_owned();
    // Packages are found only by a resolver that reads `node_modules`.
    let plugin = "schemaVersion: 1\nname: x\nplugin: [vue-codemirror6, vue-vrm]\n".to_owned();
    let plugin_and_patch =
        "schemaVersion: 1\nname: x\nplugin: vue-vrm\ngroups:\n  - name: vrm\n    before: other\n"
            .to_owned();
    for yaml in [
        two_fallbacks,
        duplicate_names,
        unknown_base,
        unknown_anchor,
        plugin,
        plugin_and_patch,
    ] {
        assert!(schema_accepts(&yaml));
        assert!(Profile::from_yaml(&yaml).is_err());
    }
}

#[test]
fn builtin_class_orders_match_schema() {
    for yaml in [
        include_str!("../class-orders/tailwind.yaml"),
        include_str!("../class-orders/bootstrap.yaml"),
    ] {
        let instance: Value = yaml_serde::from_str(yaml).unwrap();
        let errors: Vec<String> = class_order_validator()
            .iter_errors(&instance)
            .map(|error| format!("{}: {error}", error.instance_path()))
            .collect();
        assert!(errors.is_empty(), "{errors:#?}");
    }
}

#[test]
fn class_order_schema_and_loader_agree() {
    let base = "schemaVersion: 1\nname: x\npropertyOrder: [display, margin]\n";
    let cases = [
        ("rules: []\n", true),
        (
            "unknown: end\nremoveDuplicates: true\nimportant: '!'\narbitraryProperties: true\nvariants:\n  separator: ':'\n  order: [sm, [md, lg]]\nvalues:\n  size: [sm, lg]\nrules:\n  - match: [d-*, 'm-{size}', 'm-{number}']\n    properties: [display]\n    count: 2\n",
            true,
        ),
        ("rules: []\nunknown: middle\n", false),
        ("rules: []\nextra: 1\n", false),
        ("rules:\n  - match: []\n    properties: [display]\n", false),
        ("rules:\n  - match: [d-*]\n", false),
        (
            "rules:\n  - match: [d-*]\n    properties: [display]\n    sort: x\n",
            false,
        ),
        ("variants:\n  order: [sm]\nrules: []\n", false),
        ("values:\n  number: ['1']\nrules: []\n", false),
    ];
    for (extra, valid) in cases {
        let yaml = format!("{base}{extra}");
        assert_eq!(
            class_order_schema_accepts(&yaml),
            valid,
            "schema disagrees on:\n{yaml}"
        );
        assert_eq!(
            ClassOrder::from_yaml(&yaml).is_ok(),
            valid,
            "loader disagrees on:\n{yaml}"
        );
    }
    // Draft-07 can't check that rule properties are listed in `propertyOrder`.
    let unlisted = format!("{base}rules:\n  - match: [p-*]\n    properties: [padding]\n");
    assert!(class_order_schema_accepts(&unlisted));
    assert!(ClassOrder::from_yaml(&unlisted).is_err());
}

fn stylesheet_order_validator() -> jsonschema::Validator {
    jsonschema::validator_for(&serde_json::from_str(STYLESHEET_ORDER_SCHEMA).unwrap()).unwrap()
}

#[test]
fn builtin_stylesheet_orders_match_schema() {
    let yaml = include_str!("../stylesheet-orders/default.yaml");
    let instance: Value = yaml_serde::from_str(yaml).unwrap();
    let errors: Vec<String> = stylesheet_order_validator()
        .iter_errors(&instance)
        .map(|error| format!("{}: {error}", error.instance_path()))
        .collect();
    assert!(errors.is_empty(), "{errors:#?}");
}

#[test]
fn stylesheet_order_schema_and_loader_agree() {
    let base = "schemaVersion: 1\nname: x\n";
    let cases = [
        ("groups:\n  - name: rest\n    fallback: true\n", true),
        (
            "vendorPrefix: start\nrunBoundary: non-declaration\ngroups:\n  - name: font\n    match: [font, font-*]\n  - name: rest\n    fallback: true\n",
            true,
        ),
        (
            "groups:\n  - name: rest\n    fallback: true\n    sort: listed\n",
            false,
        ),
        (
            "groups:\n  - name: a\n    match: []\n  - name: rest\n    fallback: true\n",
            false,
        ),
        (
            "groups:\n  - name: a\n    match: ['*-x']\n  - name: rest\n    fallback: true\n",
            false,
        ),
        (
            "vendorPrefix: first\ngroups:\n  - name: rest\n    fallback: true\n",
            false,
        ),
        (
            "declarationOrder: smacss\ngroups:\n  - name: rest\n    fallback: true\n",
            true,
        ),
        (
            "declarationOrder: random\ngroups:\n  - name: rest\n    fallback: true\n",
            false,
        ),
        ("groups: []\n", false),
    ];
    for (rest, valid) in cases {
        let yaml = format!("{base}{rest}");
        let instance: Value = yaml_serde::from_str(&yaml).unwrap();
        assert_eq!(
            stylesheet_order_validator().is_valid(&instance),
            valid,
            "schema: {yaml}"
        );
        assert_eq!(
            StylesheetOrder::from_yaml(&yaml).is_ok(),
            valid,
            "loader: {yaml}"
        );
    }
}
