#!/usr/bin/env node

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN_NAME = "agent-kit";
const IGNORED_NAMES = new Set([".DS_Store", "__pycache__"]);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, "..");

function readPkgMeta() {
  return JSON.parse(readFileSync(path.join(PKG_ROOT, "package.json"), "utf8"));
}

function printHelp() {
  console.log(`Usage:
  agent-kit install [-g|--global] [-p|--project] [-t|--target <agy|cursor|all>] [--cwd <dir>]
  agent-kit sync [-t|--target <agy|cursor|all>] [--cwd <dir>]
  agent-kit uninstall [-g|--global] [-p|--project] [-t|--target <agy|cursor|all>] [--cwd <dir>]

Options:
  -g, --global          Operate in user global plugin directory
  -p, --project         Operate in current project directory (default)
  -t, --target <value>  Target client: agy (antigravity), cursor, or all (comma-separated allowed)
      --cwd <dir>       Project directory to operate on (default: process.cwd())
  -v, --version         Print package version
  -h, --help            Show this help message`);
}

function parseArgs(argv) {
  const result = {
    command: null,
    global: false,
    project: false,
    targets: [],
    cwd: null,
    help: false,
    version: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === "-h" || arg === "--help") {
      result.help = true;
      continue;
    }
    if (arg === "-v" || arg === "--version") {
      result.version = true;
      continue;
    }
    if (arg === "-g" || arg === "--global") {
      result.global = true;
      continue;
    }
    if (arg === "-p" || arg === "--project") {
      result.project = true;
      continue;
    }
    if (arg === "-t" || arg === "--target" || arg.startsWith("--target=")) {
      const value = arg.startsWith("--target=") ? arg.slice("--target=".length) : argv[++i];
      if (!value || value.startsWith("-")) {
        throw new Error(`Missing value for ${arg}`);
      }
      result.targets.push(value);
      continue;
    }
    if (arg === "--cwd" || arg.startsWith("--cwd=")) {
      const value = arg.startsWith("--cwd=") ? arg.slice("--cwd=".length) : argv[++i];
      if (!value || value.startsWith("-")) {
        throw new Error(`Missing value for ${arg}`);
      }
      result.cwd = value;
      continue;
    }
    if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    }
    if (!result.command) {
      result.command = arg;
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }

  return result;
}

function normalizeTargets(rawTargets) {
  if (rawTargets.length === 0) return null;
  const normalized = new Set();

  for (const chunk of rawTargets) {
    for (const part of chunk.split(",")) {
      const token = part.trim().toLowerCase();
      if (!token) continue;
      if (token === "agy" || token === "antigravity") {
        normalized.add("agy");
      } else if (token === "cursor") {
        normalized.add("cursor");
      } else if (token === "all") {
        normalized.add("agy");
        normalized.add("cursor");
      } else {
        throw new Error(`Unknown target "${part}". Expected: agy, cursor, or all.`);
      }
    }
  }

  if (normalized.size === 0) {
    throw new Error("Target list cannot be empty. Expected: agy, cursor, or all.");
  }
  return [...normalized];
}

function detectHomeTargets(homeDir) {
  const found = [];
  if (existsSync(path.join(homeDir, ".gemini", "config"))) found.push("agy");
  if (existsSync(path.join(homeDir, ".cursor"))) found.push("cursor");
  return found;
}

function detectProjectInstalledTargets(projectDir) {
  const found = [];
  if (existsSync(path.join(projectDir, ".agents", "plugins", PLUGIN_NAME))) found.push("agy");
  if (existsSync(path.join(projectDir, ".cursor", "rules", PLUGIN_NAME))) found.push("cursor");
  return found;
}

function detectProjectWorkspaceTargets(projectDir) {
  const found = [];
  if (existsSync(path.join(projectDir, ".agents"))) found.push("agy");
  if (existsSync(path.join(projectDir, ".cursor"))) found.push("cursor");
  return found;
}

function detectGlobalInstalledTargets(homeDir) {
  const found = [];
  if (existsSync(path.join(homeDir, ".gemini", "config", "plugins", PLUGIN_NAME))) found.push("agy");
  if (existsSync(path.join(homeDir, ".cursor", "plugins", "local", PLUGIN_NAME))) {
    found.push("cursor");
  }
  return found;
}

function copyFiltered(src, dest) {
  cpSync(src, dest, {
    recursive: true,
    dereference: true,
    filter: (entryPath) => !IGNORED_NAMES.has(path.basename(entryPath)),
  });
}

function discoverSources() {
  const skillsDir = path.join(PKG_ROOT, "skills");
  const rulesDir = path.join(PKG_ROOT, "rules");

  const skills = existsSync(skillsDir)
    ? readdirSync(skillsDir, { withFileTypes: true })
        .filter((d) => d.isDirectory() && existsSync(path.join(skillsDir, d.name, "SKILL.md")))
        .map((d) => d.name)
        .sort()
    : [];

  const ruleFiles = existsSync(rulesDir)
    ? readdirSync(rulesDir, { withFileTypes: true }).filter((d) => d.isFile())
    : [];

  const agyRules = ruleFiles
    .filter((d) => d.name.endsWith(".md"))
    .map((d) => d.name)
    .sort();

  const cursorRules = ruleFiles
    .filter((d) => d.name.endsWith(".mdc"))
    .map((d) => d.name)
    .sort();

  return { skills, agyRules, cursorRules };
}

function isSafeSkillName(name) {
  return (
    typeof name === "string" &&
    name.length > 0 &&
    !name.includes("/") &&
    !name.includes("\\") &&
    name !== "." &&
    name !== ".."
  );
}

function readCursorManifestSkills(manifestPath) {
  if (!existsSync(manifestPath)) return [];
  try {
    const parsed = JSON.parse(readFileSync(manifestPath, "utf8"));
    return Array.isArray(parsed?.skills) ? parsed.skills.filter(isSafeSkillName) : [];
  } catch {
    return [];
  }
}

function installBundlePlugin(destDir, manifestDirName, ruleFiles, skills) {
  rmSync(destDir, { recursive: true, force: true });
  mkdirSync(destDir, { recursive: true });

  copyFiltered(path.join(PKG_ROOT, manifestDirName), path.join(destDir, manifestDirName));

  const assetsSrc = path.join(PKG_ROOT, "assets");
  if (existsSync(assetsSrc)) {
    copyFiltered(assetsSrc, path.join(destDir, "assets"));
  }

  const skillsDest = path.join(destDir, "skills");
  mkdirSync(skillsDest, { recursive: true });
  for (const skill of skills) {
    copyFiltered(path.join(PKG_ROOT, "skills", skill), path.join(skillsDest, skill));
  }

  const rulesDest = path.join(destDir, "rules");
  mkdirSync(rulesDest, { recursive: true });
  for (const file of ruleFiles) {
    copyFiltered(path.join(PKG_ROOT, "rules", file), path.join(rulesDest, file));
  }
}

function installCursorProject(projectDir, sources, version) {
  const rulesDest = path.join(projectDir, ".cursor", "rules", PLUGIN_NAME);
  const skillsRoot = path.join(projectDir, ".cursor", "skills");
  const manifestPath = path.join(rulesDest, ".manifest.json");

  const prevSkills = readCursorManifestSkills(manifestPath);

  rmSync(rulesDest, { recursive: true, force: true });
  mkdirSync(rulesDest, { recursive: true });
  for (const file of sources.cursorRules) {
    copyFiltered(path.join(PKG_ROOT, "rules", file), path.join(rulesDest, file));
  }

  const currentSet = new Set(sources.skills);
  for (const stale of prevSkills) {
    if (!currentSet.has(stale)) {
      rmSync(path.join(skillsRoot, stale), { recursive: true, force: true });
    }
  }

  mkdirSync(skillsRoot, { recursive: true });
  for (const skill of sources.skills) {
    const skillDest = path.join(skillsRoot, skill);
    rmSync(skillDest, { recursive: true, force: true });
    copyFiltered(path.join(PKG_ROOT, "skills", skill), skillDest);
  }

  writeFileSync(
    manifestPath,
    JSON.stringify({ name: "@jsonlee_12138/agent-kit", version, skills: sources.skills }, null, 2) + "\n",
    "utf8",
  );
}

function uninstallCursorProject(projectDir) {
  const rulesDest = path.join(projectDir, ".cursor", "rules", PLUGIN_NAME);
  const skillsRoot = path.join(projectDir, ".cursor", "skills");
  const manifestPath = path.join(rulesDest, ".manifest.json");

  const managedSkills = readCursorManifestSkills(manifestPath);
  for (const skill of managedSkills) {
    rmSync(path.join(skillsRoot, skill), { recursive: true, force: true });
  }
  rmSync(rulesDest, { recursive: true, force: true });
}

function resolveTargets(command, isGlobal, explicitTargets, projectDir, homeDir) {
  if (explicitTargets) return explicitTargets;

  if (command === "install") {
    const detected = isGlobal
      ? detectHomeTargets(homeDir)
      : (() => {
          const workspace = detectProjectWorkspaceTargets(projectDir);
          return workspace.length > 0 ? workspace : detectHomeTargets(homeDir);
        })();

    if (detected.length === 0) {
      throw new Error(
        "No Antigravity (~/.gemini/config) or Cursor (~/.cursor) installation detected. Pass --target agy|cursor|all.",
      );
    }
    return detected;
  }

  if (command === "sync") {
    const installed = detectProjectInstalledTargets(projectDir);
    if (installed.length > 0) return installed;
    const workspace = detectProjectWorkspaceTargets(projectDir);
    if (workspace.length > 0) return workspace;
    const home = detectHomeTargets(homeDir);
    if (home.length > 0) return home;
    return [];
  }

  if (command === "uninstall") {
    return isGlobal
      ? detectGlobalInstalledTargets(homeDir)
      : detectProjectInstalledTargets(projectDir);
  }

  return [];
}

function main() {
  const pkg = readPkgMeta();
  let parsed;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`[agent-kit] ${err.message}`);
    process.exit(1);
  }

  if (parsed.help) {
    printHelp();
    return;
  }
  if (parsed.version) {
    console.log(pkg.version);
    return;
  }

  const rawCommand = parsed.command;
  const command = rawCommand === "remove" ? "uninstall" : rawCommand;
  if (!command || !["install", "sync", "uninstall"].includes(command)) {
    printHelp();
    if (rawCommand) {
      console.error(`\n[agent-kit] Unknown command: ${rawCommand}`);
    }
    process.exit(1);
  }

  if (parsed.global && parsed.project) {
    console.error("[agent-kit] Cannot combine --global (-g) and --project (-p).");
    process.exit(1);
  }

  if (command === "sync" && parsed.global) {
    console.error("[agent-kit] 'sync' is project-only. Use 'agent-kit install -g' for global install.");
    process.exit(1);
  }

  let explicitTargets;
  try {
    explicitTargets = normalizeTargets(parsed.targets);
  } catch (err) {
    console.error(`[agent-kit] ${err.message}`);
    process.exit(1);
  }

  const isGlobal = command === "sync" ? false : parsed.global;
  const homeDir = os.homedir();
  const projectDir = path.resolve(parsed.cwd || process.cwd());

  let targets;
  try {
    targets = resolveTargets(command, isGlobal, explicitTargets, projectDir, homeDir);
  } catch (err) {
    console.error(`[agent-kit] ${err.message}`);
    process.exit(1);
  }

  if (targets.length === 0) {
    if (command === "sync") {
      console.log("[agent-kit] No target clients detected; skipping project sync.");
    } else {
      console.log("[agent-kit] Nothing installed to uninstall.");
    }
    return;
  }

  if (command === "uninstall") {
    for (const target of targets) {
      if (target === "agy") {
        const dest = isGlobal
          ? path.join(homeDir, ".gemini", "config", "plugins", PLUGIN_NAME)
          : path.join(projectDir, ".agents", "plugins", PLUGIN_NAME);
        rmSync(dest, { recursive: true, force: true });
        console.log(`[agent-kit] Uninstalled agy (${isGlobal ? "global" : "project"}): ${dest}`);
      } else if (target === "cursor") {
        if (isGlobal) {
          const dest = path.join(homeDir, ".cursor", "plugins", "local", PLUGIN_NAME);
          rmSync(dest, { recursive: true, force: true });
          console.log(`[agent-kit] Uninstalled cursor (global): ${dest}`);
        } else {
          uninstallCursorProject(projectDir);
          console.log(
            `[agent-kit] Uninstalled cursor (project): ${path.join(projectDir, ".cursor")}`,
          );
        }
      }
    }
    return;
  }

  const sources = discoverSources();
  const verb = command === "sync" ? "Synced" : "Installed";

  for (const target of targets) {
    if (target === "agy") {
      const dest = isGlobal
        ? path.join(homeDir, ".gemini", "config", "plugins", PLUGIN_NAME)
        : path.join(projectDir, ".agents", "plugins", PLUGIN_NAME);
      installBundlePlugin(dest, ".antigravity-plugin", sources.agyRules, sources.skills);
      console.log(
        `[agent-kit] ${verb} agy (${isGlobal ? "global" : "project"}) -> ${dest} (${sources.skills.length} skills, ${sources.agyRules.length} rules)`,
      );
    } else if (target === "cursor") {
      if (isGlobal) {
        const dest = path.join(homeDir, ".cursor", "plugins", "local", PLUGIN_NAME);
        installBundlePlugin(dest, ".cursor-plugin", sources.cursorRules, sources.skills);
        console.log(
          `[agent-kit] ${verb} cursor (global) -> ${dest} (${sources.skills.length} skills, ${sources.cursorRules.length} rules)`,
        );
      } else {
        installCursorProject(projectDir, sources, pkg.version);
        console.log(
          `[agent-kit] ${verb} cursor (project) -> ${path.join(projectDir, ".cursor")} (${sources.skills.length} skills, ${sources.cursorRules.length} rules)`,
        );
      }
    }
  }
}

main();
