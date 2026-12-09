//! `plugin`: a project profile that layers the profiles packages ship as
//! `node_modules/<package>/annealer.yaml`, run through the `anyl` CLI.
//!
//! `tests/plugin/` holds the project profile (`annealer.yaml`), the package
//! profiles (`packages/<package>/annealer.yaml`, copied into a temporary
//! `node_modules`) and `App.vue` with its expected output. Set
//! `ANNEALER_UPDATE_FIXTURES=1` to rewrite `App.expected.vue`.

use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Output};

fn fixture(name: &str) -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("tests/plugin")
        .join(name)
}

/// A temporary project: `node_modules` with the fixture packages at its
/// root, and the project profile in `web/`, so packages are found in a
/// parent directory of the profile.
struct Project(PathBuf);

impl Project {
    fn new(name: &str) -> Self {
        let root =
            std::env::temp_dir().join(format!("annealer-plugin-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        for entry in fs::read_dir(fixture("packages")).unwrap() {
            let package = entry.unwrap().path();
            let target = root.join("node_modules").join(package.file_name().unwrap());
            fs::create_dir_all(&target).unwrap();
            fs::copy(package.join("annealer.yaml"), target.join("annealer.yaml")).unwrap();
        }
        fs::create_dir_all(root.join("web")).unwrap();
        fs::copy(fixture("App.vue"), root.join("web/App.vue")).unwrap();
        Self(root)
    }

    fn profile(&self, yaml: &str) -> PathBuf {
        let path = self.0.join("web/annealer.yaml");
        fs::write(&path, yaml).unwrap();
        path
    }

    fn anyl(&self, profile: &Path) -> Output {
        Command::new(env!("CARGO_BIN_EXE_anyl"))
            .arg("--profile")
            .arg(profile)
            .arg(self.0.join("web/App.vue"))
            .output()
            .unwrap()
    }
}

impl Drop for Project {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

#[test]
fn applies_the_profiles_of_the_packages_listed() {
    let project = Project::new("listed");
    let profile = project.profile(&fs::read_to_string(fixture("annealer.yaml")).unwrap());
    let output = project.anyl(&profile);
    assert!(
        output.status.success(),
        "{}",
        String::from_utf8_lossy(&output.stderr)
    );
    let formatted = String::from_utf8(output.stdout).unwrap();

    let expected_path = fixture("App.expected.vue");
    if std::env::var_os("ANNEALER_UPDATE_FIXTURES").is_some() {
        fs::write(&expected_path, &formatted).unwrap();
    }
    assert_eq!(formatted, fs::read_to_string(&expected_path).unwrap());

    // Formatting the output again changes nothing.
    fs::write(project.0.join("web/App.vue"), &formatted).unwrap();
    let again = project.anyl(&profile);
    assert_eq!(String::from_utf8(again.stdout).unwrap(), formatted);
}

#[test]
fn the_last_package_listed_wins() {
    let project = Project::new("order");
    // Both packages move the same attribute; the later one decides.
    fs::create_dir_all(project.0.join("node_modules/first")).unwrap();
    fs::write(
        project.0.join("node_modules/first/annealer.yaml"),
        "schemaVersion: 1\nname: first\ngroups:\n  - name: pinned\n    match: [basic]\n    after: global\n",
    )
    .unwrap();
    fs::create_dir_all(project.0.join("node_modules/second")).unwrap();
    fs::write(
        project.0.join("node_modules/second/annealer.yaml"),
        "schemaVersion: 1\nname: second\ngroups:\n  - name: pinned\n    match: [tab]\n",
    )
    .unwrap();
    fs::write(
        project.0.join("web/App.vue"),
        "<template>\n  <code-mirror basic tab />\n</template>\n",
    )
    .unwrap();

    let run = |plugins: &str| {
        let profile = project.profile(&format!(
            "schemaVersion: 1\nname: app\nextends: vue\nplugin: [{plugins}]\n"
        ));
        String::from_utf8(project.anyl(&profile).stdout).unwrap()
    };
    assert!(run("first, second").contains("<code-mirror tab basic />"));
    assert!(run("second, first").contains("<code-mirror basic tab />"));
}

#[test]
fn reports_a_package_without_a_profile() {
    let project = Project::new("missing");
    let profile =
        project.profile("schemaVersion: 1\nname: app\nextends: vue\nplugin: vue-missing\n");
    let output = project.anyl(&profile);
    assert_eq!(output.status.code(), Some(2));
    let stderr = String::from_utf8(output.stderr).unwrap();
    assert!(
        stderr.contains("plugin `vue-missing` not found"),
        "{stderr}"
    );
}

#[test]
fn skips_a_package_whose_rules_have_another_version() {
    let project = Project::new("pin");
    let yaml = fs::read_to_string(fixture("annealer.yaml")).unwrap();
    let pinned = |pin: &str| yaml.replace("vue-vrm@1", &format!("vue-vrm@{pin}"));

    // `vue-vrm` declares `version: 1`.
    let output = project.anyl(&project.profile(&pinned("1")));
    assert!(output.status.success());
    assert!(
        output.stderr.is_empty() || !String::from_utf8_lossy(&output.stderr).contains("warning")
    );

    let output = project.anyl(&project.profile(&pinned("2")));
    assert!(output.status.success(), "a skipped package is not an error");
    let stderr = String::from_utf8(output.stderr).unwrap();
    assert!(
        stderr.contains("warning:")
            && stderr
                .contains("plugin `vue-vrm@2` skipped: the profile of `vue-vrm` has version `1`"),
        "{stderr}"
    );
    // vue-codemirror6 still applies; vue-vrm's groups don't, so its props
    // keep their source order in the fallback group.
    let formatted = String::from_utf8(output.stdout).unwrap();
    let at = |text: &str| formatted.find(text).unwrap();
    assert!(at("v-model=\"code\"") < at("basic"), "{formatted}");
    assert!(at(":camera-euler") < at(":model-data"), "{formatted}");
}
