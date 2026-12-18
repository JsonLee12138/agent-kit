import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const CLI_PATH = path.join(REPO_ROOT, "bin", "agent-kit.mjs");
const PKG_VERSION = JSON.parse(readFileSync(path.join(REPO_ROOT, "package.json"), "utf8")).version;

const EXPECTED_SKILLS = readdirSync(path.join(REPO_ROOT, "skills"), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(path.join(REPO_ROOT, "skills", d.name, "SKILL.md")))
  .map((d) => d.name)
  .sort();

const EXPECTED_AGY_RULES = readdirSync(path.join(REPO_ROOT, "rules"))
  .filter((f) => f.endsWith(".md"))
  .sort();

const EXPECTED_CURSOR_RULES = readdirSync(path.join(REPO_ROOT, "rules"))
  .filter((f) => f.endsWith(".mdc"))
  .sort();

function createSandbox() {
  const root = mkdtempSync(path.join(os.tmpdir(), "agent-kit-test-"));
  const home = path.join(root, "home");
  const project = path.join(root, "project");
  mkdirSync(home, { recursive: true });
  mkdirSync(project, { recursive: true });
  return {
    root,
    home,
    project,
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  };
}

function runCli(args, { home, cwd }) {
  return execFileSync(process.execPath, [CLI_PATH, ...args], {
    cwd,
    env: { ...process.env, HOME: home },
    encoding: "utf8",
  });
}

test("--version prints package version and --help prints usage", () => {
  const sb = createSandbox();
  try {
    const versionOut = runCli(["--version"], { home: sb.home, cwd: sb.project }).trim();
    assert.equal(versionOut, PKG_VERSION);

    const helpOut = runCli(["--help"], { home: sb.home, cwd: sb.project });
    assert.match(helpOut, /Usage:/);
    assert.match(helpOut, /agent-kit sync/);
  } finally {
    sb.cleanup();
  }
});

test("AGY global install and uninstall", () => {
  const sb = createSandbox();
  try {
    runCli(["install", "-g", "--target", "agy"], { home: sb.home, cwd: sb.project });

    const pluginDir = path.join(sb.home, ".gemini", "config", "plugins", "agent-kit");
    assert.ok(existsSync(path.join(pluginDir, ".antigravity-plugin", "plugin.json")));
    assert.ok(existsSync(path.join(pluginDir, "assets", "logo.svg")));

    const installedSkills = readdirSync(path.join(pluginDir, "skills")).sort();
    assert.deepEqual(installedSkills, EXPECTED_SKILLS);

    const installedRules = readdirSync(path.join(pluginDir, "rules")).sort();
    assert.deepEqual(installedRules, EXPECTED_AGY_RULES);
    assert.equal(installedRules.some((f) => f.endsWith(".mdc")), false);

    runCli(["uninstall", "-g", "--target", "agy"], { home: sb.home, cwd: sb.project });
    assert.equal(existsSync(pluginDir), false);
  } finally {
    sb.cleanup();
  }
});

test("Cursor global install (real files, no symlinks) and uninstall", () => {
  const sb = createSandbox();
  try {
    runCli(["install", "-g", "--target", "cursor"], { home: sb.home, cwd: sb.project });

    const pluginDir = path.join(sb.home, ".cursor", "plugins", "local", "agent-kit");
    assert.ok(existsSync(path.join(pluginDir, ".cursor-plugin", "plugin.json")));
    assert.ok(existsSync(path.join(pluginDir, "assets", "logo.svg")));
    assert.equal(lstatSync(pluginDir).isSymbolicLink(), false);

    const installedSkills = readdirSync(path.join(pluginDir, "skills")).sort();
    assert.deepEqual(installedSkills, EXPECTED_SKILLS);

    const installedRules = readdirSync(path.join(pluginDir, "rules")).sort();
    assert.deepEqual(installedRules, EXPECTED_CURSOR_RULES);
    assert.equal(installedRules.some((f) => f.endsWith(".md")), false);

    runCli(["uninstall", "-g", "--target", "cursor"], { home: sb.home, cwd: sb.project });
    assert.equal(existsSync(pluginDir), false);
  } finally {
    sb.cleanup();
  }
});

test("AGY project install, sync prunes stale plugin files, uninstall preserves user files", () => {
  const sb = createSandbox();
  try {
    mkdirSync(path.join(sb.project, ".agents", "rules"), { recursive: true });
    mkdirSync(path.join(sb.project, ".agents", "skills", "custom"), { recursive: true });
    writeFileSync(path.join(sb.project, ".agents", "rules", "custom.md"), "# User Rule\n");
    writeFileSync(path.join(sb.project, ".agents", "skills", "custom", "SKILL.md"), "# User Skill\n");

    runCli(["install", "--target", "agy"], { home: sb.home, cwd: sb.project });

    const pluginDir = path.join(sb.project, ".agents", "plugins", "agent-kit");
    assert.ok(existsSync(path.join(pluginDir, ".antigravity-plugin", "plugin.json")));
    assert.deepEqual(readdirSync(path.join(pluginDir, "rules")).sort(), EXPECTED_AGY_RULES);

    // Inject stale file inside plugin dir and ensure sync replaces cleanly
    const staleFile = path.join(pluginDir, "rules", "stale.md");
    writeFileSync(staleFile, "stale\n");
    runCli(["sync", "--cwd", sb.project], { home: sb.home, cwd: sb.root });
    assert.equal(existsSync(staleFile), false);

    // User files untouched
    assert.ok(existsSync(path.join(sb.project, ".agents", "rules", "custom.md")));
    assert.ok(existsSync(path.join(sb.project, ".agents", "skills", "custom", "SKILL.md")));

    runCli(["uninstall", "--target", "agy"], { home: sb.home, cwd: sb.project });
    assert.equal(existsSync(pluginDir), false);
    assert.ok(existsSync(path.join(sb.project, ".agents", "rules", "custom.md")));
    assert.ok(existsSync(path.join(sb.project, ".agents", "skills", "custom", "SKILL.md")));
  } finally {
    sb.cleanup();
  }
});

test("Cursor project install, sync prunes stale managed skills, uninstall preserves user files", () => {
  const sb = createSandbox();
  try {
    mkdirSync(path.join(sb.project, ".cursor", "rules"), { recursive: true });
    mkdirSync(path.join(sb.project, ".cursor", "skills", "my-skill"), { recursive: true });
    writeFileSync(path.join(sb.project, ".cursor", "rules", "custom.mdc"), "# Custom\n");
    writeFileSync(path.join(sb.project, ".cursor", "skills", "my-skill", "SKILL.md"), "# Mine\n");

    runCli(["install", "--target", "cursor"], { home: sb.home, cwd: sb.project });

    const rulesDir = path.join(sb.project, ".cursor", "rules", "agent-kit");
    const manifestPath = path.join(rulesDir, ".manifest.json");
    assert.ok(existsSync(manifestPath));

    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    assert.equal(manifest.version, PKG_VERSION);
    assert.deepEqual(manifest.skills, EXPECTED_SKILLS);

    for (const rule of EXPECTED_CURSOR_RULES) {
      assert.ok(existsSync(path.join(rulesDir, rule)));
    }
    for (const skill of EXPECTED_SKILLS) {
      assert.ok(existsSync(path.join(sb.project, ".cursor", "skills", skill, "SKILL.md")));
    }

    // Simulate a previously managed skill that was removed in a newer release
    mkdirSync(path.join(sb.project, ".cursor", "skills", "old-skill"), { recursive: true });
    writeFileSync(path.join(sb.project, ".cursor", "skills", "old-skill", "SKILL.md"), "# Old\n");
    writeFileSync(
      manifestPath,
      JSON.stringify({ name: "@jsonlee_12138/agent-kit", version: "0.0.1", skills: ["old-skill"] }),
    );

    runCli(["sync"], { home: sb.home, cwd: sb.project });
    assert.equal(existsSync(path.join(sb.project, ".cursor", "skills", "old-skill")), false);
    assert.ok(existsSync(path.join(sb.project, ".cursor", "skills", "my-skill", "SKILL.md")));

    runCli(["uninstall", "--target", "cursor"], { home: sb.home, cwd: sb.project });
    assert.equal(existsSync(rulesDir), false);
    for (const skill of EXPECTED_SKILLS) {
      assert.equal(existsSync(path.join(sb.project, ".cursor", "skills", skill)), false);
    }
    assert.ok(existsSync(path.join(sb.project, ".cursor", "rules", "custom.mdc")));
    assert.ok(existsSync(path.join(sb.project, ".cursor", "skills", "my-skill", "SKILL.md")));
  } finally {
    sb.cleanup();
  }
});

test("sync exits 0 gracefully in clean headless environment (CI-safe)", () => {
  const sb = createSandbox();
  try {
    const out = runCli(["sync"], { home: sb.home, cwd: sb.project });
    assert.match(out, /skipping/i);
    assert.equal(existsSync(path.join(sb.project, ".agents")), false);
    assert.equal(existsSync(path.join(sb.project, ".cursor")), false);
  } finally {
    sb.cleanup();
  }
});

test("auto-detection installs only detected clients", () => {
  const sb = createSandbox();
  try {
    mkdirSync(path.join(sb.home, ".gemini", "config"), { recursive: true });
    runCli(["install", "-g"], { home: sb.home, cwd: sb.project });

    assert.ok(existsSync(path.join(sb.home, ".gemini", "config", "plugins", "agent-kit")));
    assert.equal(existsSync(path.join(sb.home, ".cursor", "plugins", "local", "agent-kit")), false);

    mkdirSync(path.join(sb.home, ".cursor"), { recursive: true });
    runCli(["install", "-g"], { home: sb.home, cwd: sb.project });
    assert.ok(existsSync(path.join(sb.home, ".cursor", "plugins", "local", "agent-kit")));
  } finally {
    sb.cleanup();
  }
});

test("error handling on invalid target and sync -g", () => {
  const sb = createSandbox();
  try {
    assert.throws(
      () => runCli(["install", "--target", "foo"], { home: sb.home, cwd: sb.project }),
      (err) => err.status !== 0 && /Unknown target/.test(err.stderr),
    );
    assert.throws(
      () => runCli(["sync", "-g"], { home: sb.home, cwd: sb.project }),
      (err) => err.status !== 0 && /project-only/.test(err.stderr),
    );
  } finally {
    sb.cleanup();
  }
});
