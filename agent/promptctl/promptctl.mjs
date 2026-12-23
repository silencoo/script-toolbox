#!/usr/bin/env node
// Local instruction and snippet management. The shell owns all interactive prompts.
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import childProcess from "node:child_process";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { isMainModule } from "../module-entry.mjs";

const CLIENTS = ["claude", "codex"];
const MODEL_KEY = /^[ \t]*(?:model_instructions_file|"model_instructions_file"|'model_instructions_file')[ \t]*[=.]/m;
const utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const json = value => console.log(JSON.stringify(value, null, 2));
const yesNo = value => value ? "yes" : "no";

function normalizeName(value) {
  const name = value.trim().replace(/\.md$/, "");
  if (!/^[A-Za-z0-9._-]+$/.test(name) || name === "." || name.includes("..")) {
    throw new Error("use one safe filename with ASCII letters, digits, dots, underscores or hyphens");
  }
  return name;
}

function expand(path) {
  if (path === "~") return homedir();
  if (path.startsWith("~/") || path.startsWith("~\\")) return resolve(homedir(), path.slice(2));
  return resolve(path);
}

function layout(home, client, name) {
  const root = join(home, `.${client}`);
  return {
    home, client, name,
    link: join(root, client === "claude" ? "CLAUDE.md" : "config.toml"),
    file: join(root, "instructions", `${name}.md`)
  };
}

function kind(path) {
  const stat = fs.lstatSync(path, { throwIfNoEntry: false });
  if (!stat) return "missing";
  if (stat.isFile()) return "regular";
  if (stat.isDirectory()) return "directory";
  if (stat.isSymbolicLink()) return "symlink";
  return "special";
}

function validateParent(home, path) {
  for (let dir = dirname(path); dir !== home && dir !== dirname(dir); dir = dirname(dir)) {
    const type = kind(dir);
    if (type !== "missing" && type !== "directory") {
      throw new Error(`parent directory is a ${type}: ${dir}`);
    }
  }
}

function regular(path, label) {
  const type = kind(path);
  if (type === "missing") return false;
  if (type !== "regular") throw new Error(`${label} is ${type}, not a regular file: ${path}`);
  return true;
}

function read(path, label, optional = false) {
  if (!regular(path, label)) {
    if (optional) return null;
    throw new Error(`${label} does not exist: ${path}`);
  }
  const bytes = fs.readFileSync(path);
  try {
    return utf8.decode(bytes);
  } catch {
    throw new Error(`${label} is not valid UTF-8: ${path}`);
  }
}

function template(client, custom) {
  const path = custom ? expand(custom) : join(import.meta.dirname, "templates", `${client}-personal.md`);
  return read(path, "template");
}

// Stage on the same filesystem. A new user document must never replace a file
// that appeared after preflight. Existing links retain their permissions.
function atomicWrite(path, content, mode, create) {
  fs.mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const tmp = join(dirname(path), `.${basename(path)}.promptctl-${randomUUID()}`);
  const fd = fs.openSync(tmp, "wx", 0o600);
  try {
    try {
      fs.writeFileSync(fd, content);
      if (process.platform !== "win32") fs.fchmodSync(fd, mode);
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    if (create) fs.linkSync(tmp, path);
    else fs.renameSync(tmp, path);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

function backup(path, stamp) {
  for (let index = 0; ; index++) {
    const dest = `${path}.bak_${stamp}${index ? "_" + index : ""}`;
    try {
      fs.copyFileSync(path, dest, fs.constants.COPYFILE_EXCL);
      return dest;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    }
  }
}

function timestamp() {
  const date = new Date();
  const two = n => String(n).padStart(2, "0");
  return date.getFullYear() + two(date.getMonth() + 1) + two(date.getDate()) +
    "_" + two(date.getHours()) + two(date.getMinutes()) + two(date.getSeconds());
}

// Each change describes one file, with null denoting absence. Only undo
// completed writes. Keep backups even when a later client fails.
function transaction(changes) {
  const stamp = timestamp();
  const undo = [];
  const events = [];
  try {
    for (const { path, before, after, message, backupMessage } of changes) {
      if (before === after) continue;
      if (read(path, "transaction input", true) !== before) {
        throw new Error(`file changed since preview: ${path}`);
      }
      const mode = before === null ? 0o600 : fs.statSync(path).mode & 0o777;
      if (before !== null) {
        const copy = backup(path, stamp);
        events.push(`${backupMessage}: ${copy}`);
      }
      if (after === null) fs.unlinkSync(path);
      else atomicWrite(path, after, mode, before === null);
      undo.push(() => {
        if (read(path, "rollback input", true) !== after) throw new Error(`file changed: ${path}`);
        if (before === null) fs.unlinkSync(path);
        else atomicWrite(path, before, mode, after === null);
      });
      if (message) events.push(`${message}: ${path}`);
    }
  } catch (error) {
    const failures = [];
    for (const restore of undo.reverse()) {
      try { restore(); } catch (failure) { failures.push(failure.message); }
    }
    if (failures.length) throw new Error(`${error.message} (rollback failed: ${failures.join(", ")})`);
    throw error;
  }
  for (const event of events) console.log(event);
}

function marker(client, edge) {
  return `${client === "claude" ? "<!--" : "#"} script-toolbox-promptctl:${edge} profile=`;
}

function body(client, name) {
  return client === "claude" ? `@instructions/${name}.md` :
    `model_instructions_file = "./instructions/${name}.md"`;
}

function hasModelKey(content) {
  return MODEL_KEY.test(content.replace(/^\uFEFF/, ""));
}

function activeBlock(content, { client, link }) {
  const start = marker(client, "start");
  const end = marker(client, "end");
  if (!content.includes(start) && !content.includes(end)) return null;
  const suffix = client === "claude" ? " -->" : "";
  const pattern = new RegExp(
    `^${start}([A-Za-z0-9._-]+)${suffix}\\r?\\n([^\\r\\n]*)\\r?\\n${end}\\1${suffix}(?:\\r?\\n|$)`, "gm"
  );
  const offset = content.startsWith("\uFEFF") ? 1 : 0;
  const matches = [...content.slice(offset).matchAll(pattern)];
  if (content.split(start).length !== matches.length + 1 || content.split(end).length !== matches.length + 1) {
    throw new Error(`${client} link file contains malformed script-toolbox-promptctl markers`);
  }
  if (matches.length > 1) throw new Error(`${link} contains multiple script-toolbox-promptctl blocks`);
  const [match] = matches;
  const [block, profile, line] = match;
  if (line !== body(client, profile)) throw new Error(`${link} managed block was edited; refusing to guess ownership`);
  const before = content.slice(0, match.index + offset);
  const after = content.slice(match.index + offset + block.length);
  if (client === "codex" && hasModelKey(before + after)) {
    throw new Error(`${link} contains another model_instructions_file key`);
  }
  return { profile, before, after };
}

function ownedBlock(content, target) {
  const block = activeBlock(content, target);
  if (block && block.profile !== target.name) {
    throw new Error(`${target.link} is already managed for profile '${block.profile}'; uninstall it before selecting another profile`);
  }
  return block;
}

function render(content, target, operation) {
  const { client, name, link } = target;
  const block = operation === "switch" ? activeBlock(content, target) : ownedBlock(content, target);
  const newline = content.includes("\r\n") ? "\r\n" : "\n";
  if (operation === "uninstall") {
    if (!block) return content;
    let { before, after } = block;
    if (client === "codex" && (!before || before === "\uFEFF") && after.startsWith(newline)) {
      after = after.slice(newline.length);
    }
    if (client === "claude" && !after && before.endsWith(newline + newline)) {
      before = before.slice(0, -newline.length);
    }
    return before + after;
  }
  if (block?.profile === name) return content;
  const tag = edge => marker(client, edge) + name + (client === "claude" ? " -->" : "");
  const rendered = [tag("start"), body(client, name), tag("end"), ""].join(newline);
  if (block) return block.before + rendered + block.after;
  if (client === "claude") {
    if (content && !/[\r\n]$/.test(content)) content += newline;
    if (content && !content.endsWith(newline + newline)) content += newline;
    return content + rendered;
  }
  if (hasModelKey(content)) throw new Error(`${link} already defines model_instructions_file outside script-toolbox-promptctl`);
  const bom = content.startsWith("\uFEFF") ? "\uFEFF" : "";
  const rest = content.slice(bom.length);
  return bom + rendered + (rest ? newline : "") + rest;
}

function plan(target, operation, options) {
  const { home, client, link, file, name } = target;
  validateParent(home, link);
  validateParent(home, file);
  const before = read(link, `${client} link file`, true);
  const exists = regular(file, "instruction path");
  const changes = [];
  let source;
  let after;
  let action = exists ? "preserve user content" : "missing";
  let initial;
  if (operation === "migrate") {
    source = client === "claude" ? link : join(home, ".codex", "AGENTS.md");
    if (exists) throw new Error(`migration destination exists; refusing to overwrite: ${file}`);
    if (activeBlock(before ?? "", target)) throw new Error(`${client} is already managed by Promptctl`);
    initial = source === link ? before : read(source, `legacy prompt for ${client}`);
    if (initial === null) throw new Error(`legacy prompt does not exist for ${client}: ${source}`);
    action = "copy legacy prompt verbatim (content hidden)";
  } else if (operation === "install" && !exists) {
    initial = template(client, options.template);
    action = "create editable template";
  } else if (operation === "switch" && !exists) {
    throw new Error(`prompt profile '${name}' does not exist for ${client}: ${file}`);
  }

  if (initial !== undefined) {
    const event = source ? "migrated legacy prompt into editable instructions" : "created editable instructions";
    changes.push({ path: file, before: null, after: initial, message: `[${client}] ${event}` });
  }
  // Claude's legacy file doubles as the binding. Codex uses a separate AGENTS.md.
  if (operation === "uninstall" && before === null) after = null;
  else after = render(source === link ? "" : (before ?? ""), target, operation);
  changes.push({
    path: link, before, after, message: `[${client}] updated link file`,
    backupMessage: `[${client}] backed up link file`
  });
  if (source && source !== link) {
    changes.push({
      path: source, before: initial, after: null,
      backupMessage: `[${client}] backed up legacy prompt`,
      message: `[${client}] removed legacy prompt after migration`
    });
  }
  if (operation === "uninstall" && exists && options["remove-instructions"]) {
    action = "back up and remove";
    changes.push({
      path: file, before: read(file, "instructions"), after: null,
      backupMessage: `[${client}] backed up instructions`, message: `[${client}] removed instructions`
    });
  }
  let linkAction = before === null ? "create" : "update";
  if (operation === "uninstall") linkAction = "remove managed block";
  if (before === after) linkAction = "unchanged";
  return { target, source, action, linkAction, changes };
}

function configure(command, targets, options) {
  const operation = ["plan", "apply"].includes(command) ? "switch" : command;
  const plans = targets.map(target => plan(target, operation, options));
  const preview = command === "plan" || options["dry-run"] || !options.yes;
  if (preview) console.log("[DRY RUN] no files were changed");
  for (const { target, source, action, linkAction } of plans) {
    console.log(`\n[${target.client}]`);
    console.log(`link file: ${target.link}`);
    console.log(`editable instructions: ${target.file}`);
    if (source) {
      console.log(`legacy prompt: ${source}`);
      console.log(source === target.link ? "legacy action: back up and replace with managed binding" :
        "legacy action: back up and remove after successful migration");
    }
    console.log(`link action: ${linkAction}`);
    console.log(`instructions action: ${action}`);
  }
  if (preview) {
    if (operation === "switch") console.log("\n[preview] re-run with apply --yes to switch the active profile");
    else if (operation === "migrate") console.log("\n[preview] prompt contents were not displayed; re-run with --yes to migrate");
    else if (process.env.PROMPTCTL_GUIDED !== "1") console.log("\nRun the same command with --yes after reviewing these paths.");
    return;
  }
  transaction(plans.flatMap(item => item.changes));
  const name = targets[0].name;
  if (operation === "install") {
    console.log("\n[done] persistent-instruction links are configured");
    for (const { client, file } of targets) console.log(`editable ${client} instructions: ${file}`);
    console.log("Edit these files directly, then start a new agent session.");
  } else if (operation === "migrate") {
    console.log(`\n[done] legacy prompts migrated to profile: ${name}`);
    console.log("Prompt contents were copied verbatim and were not displayed.");
    console.log("Start new Claude Code and Codex sessions to load the managed profile.");
  } else if (operation === "uninstall") {
    console.log("\n[done] managed links were removed");
    for (const { client, file } of targets) {
      if (kind(file) === "regular") console.log(`preserved ${client} instructions: ${file}`);
    }
  } else {
    console.log(`\n[done] active prompt profile: ${name}`);
    console.log("Start a new agent session to load the selected instructions.");
  }
}

function status(target) {
  const { client, link, file } = target;
  const result = {
    client, link_file: link, instruction_file: file, link: "missing", instructions: "missing", installed: false
  };
  try {
    const content = read(link, `${client} link file`, true);
    const type = kind(file);
    if (type === "regular") result.instructions = "editable";
    else if (type !== "missing") result.instructions = `conflict:${type}`;
    if (content !== null) result.link = ownedBlock(content, target) ? "installed" : "unmanaged";
    result.installed = result.link === "installed" && result.instructions === "editable";
  } catch (error) {
    result.link = "conflict";
    result.error = error.message;
  }
  return result;
}

function current(target) {
  const { client, link, home } = target;
  const block = activeBlock(read(link, `${client} link file`, true) ?? "", target);
  const result = { client, profile: block?.profile ?? null, link_file: link, managed: !!block };
  if (block) {
    result.instruction_file = layout(home, client, block.profile).file;
    result.instructions = kind(result.instruction_file);
    result.healthy = result.instructions === "regular";
  }
  return result;
}

function inspect(command, targets, options) {
  if (command === "path") {
    if (options.json) json(Object.fromEntries(targets.map(t => [t.client, t.file])));
    else for (const { client, file } of targets) console.log(targets.length === 1 ? file : `${client}\t${file}`);
    return 0;
  }
  if (command === "current") {
    const values = targets.map(current);
    if (options.json) json(values.length === 1 ? values[0] : values);
    else for (const item of values) {
      console.log(`[${item.client}]\nProfile: ${item.profile ?? "none"}\nManaged: ${yesNo(item.managed)}`);
    }
    return 0;
  }
  const values = targets.map(status);
  if (options.json) json(values);
  else for (const item of values) {
    console.log(`[${item.client}]\nlink file: ${item.link_file}\neditable instructions: ${item.instruction_file}`);
    console.log(`link: ${item.link}\ninstructions: ${item.instructions}\ninstalled: ${yesNo(item.installed)}`);
    if (item.error) console.log(`error: ${item.error}`);
    console.log();
  }
  return values.some(item => item.link === "conflict") ? 1 : 0;
}

function documents(directory) {
  const type = kind(directory);
  if (type === "missing") return [];
  if (type !== "directory") throw new Error(`expected a directory: ${directory}`);
  return fs.readdirSync(directory).filter(file => file.endsWith(".md") && file !== ".md").sort();
}

function listProfiles(targets, options) {
  const active = targets.map(current);
  const names = new Map();
  for (const { client, file } of targets) {
    const dir = dirname(file);
    for (const entry of documents(dir)) {
      if (kind(join(dir, entry)) !== "regular") continue;
      let name;
      try { name = normalizeName(entry); } catch { continue; }
      if (!names.has(name)) names.set(name, []);
      names.get(name).push(client);
    }
  }
  const profiles = [...names.keys()].sort().map(name => ({
    name, clients: names.get(name),
    active_for: active.filter(item => item.profile === name).map(item => item.client)
  }));
  if (options.json) json(profiles);
  else if (!profiles.length) console.log("(no prompt profiles)");
  else for (const { name, clients, active_for } of profiles) {
    const suffix = active_for.length ? `\tactive: ${active_for.join(",")}` : "";
    console.log(`${name}\t${clients.join(",")}${suffix}`);
  }
}

function profile(action, targets, options) {
  if (action === "list") return listProfiles(targets, options);
  const name = targets[0].name;
  const changes = [];
  if (action === "create") {
    const from = options.from === undefined ? null : normalizeName(options.from);
    for (const { home, client, file } of targets) {
      validateParent(home, file);
      if (kind(file) !== "missing") throw new Error(`profile already exists for ${client}: ${file}`);
      const after = from ? read(layout(home, client, from).file, `source profile for ${client}`) : template(client);
      changes.push({ path: file, before: null, after });
    }
  } else {
    const active = targets.map(current).filter(item => item.profile === name);
    if (active.length) throw new Error(`profile '${name}' is active for ${active.map(t => t.client).join(", ")}; switch it first`);
    for (const { home, file } of targets) {
      validateParent(home, file);
      const before = read(file, "profile", true);
      if (before !== null) changes.push({ path: file, before, after: null, backupMessage: `backed up ${file}` });
    }
    if (!changes.length) return console.log(`[done] prompt profile '${name}' is already absent`);
  }
  for (const { path } of changes) console.log(`${action === "create" ? "create" : "back up and remove"} ${path}`);
  if (!options.yes) return console.log(`\n[preview] re-run with --yes to ${action} the profile`);
  transaction(changes);
  console.log(`[done] ${action}d prompt profile '${name}'`);
}

function copyToClipboard(input) {
  const commands = process.platform === "darwin" ? [["pbcopy"]] :
    process.platform === "win32" ? [["clip"]] :
      [["wl-copy"], ["xclip", "-selection", "clipboard"], ["xsel", "--clipboard", "--input"]];
  for (const [command, ...args] of commands) {
    const result = childProcess.spawnSync(command, args, { input, stdio: ["pipe", "ignore", "ignore"] });
    if (result.error?.code === "ENOENT") continue;
    if (result.error || result.status !== 0) throw new Error("clipboard command failed");
    return;
  }
  throw new Error("no supported clipboard command is available");
}

function snippet(action, home, name, options) {
  const dir = join(home, ".local", "share", "script-toolbox", "snippets");
  const path = join(dir, `${name}.md`);
  if (action === "path") return console.log(path);
  validateParent(home, path);
  if (action === "list") {
    const entries = documents(dir).map(entry => {
      const file = join(dir, entry);
      if (!regular(file, "snippet")) throw new Error(`snippet disappeared: ${file}`);
      return { name: normalizeName(entry), path: file, state: "regular" };
    });
    if (options.json) json(entries);
    else if (!entries.length) console.log("(no snippets)");
    else for (const entry of entries) console.log(`${entry.name}\t${entry.path}`);
  } else if (action === "copy") {
    copyToClipboard(read(path, "snippet"));
    console.log(`[done] copied snippet '${name}' to the clipboard (content hidden)`);
  } else if (action === "create") {
    if (kind(path) !== "missing") throw new Error(`snippet already exists: ${path}`);
    const source = options.from ? expand(options.from) : null;
    const after = source ? read(source, "snippet source") : "";
    console.log(`create snippet: ${path}`);
    console.log(source ? `source: ${source} (content hidden)` : "initial content: empty");
    if (!options.yes) return console.log("\n[preview] re-run with --yes to create the snippet");
    transaction([{ path, before: null, after }]);
    console.log(`[done] created snippet '${name}': ${path}`);
    console.log("Edit the Markdown file directly; its content is never shown by list commands.");
  } else {
    const before = read(path, "snippet", true);
    if (before === null) return console.log(`[done] snippet '${name}' is already absent`);
    console.log(`back up and remove snippet: ${path}`);
    if (!options.yes) return console.log("\n[preview] re-run with --yes to delete the snippet");
    transaction([{ path, before, after: null, backupMessage: "[done] backed up snippet", message: "[done] removed snippet" }]);
  }
}

// The same definitions drive strict argument validation and subcommand help.
// In particular, never accept a write flag meant for a different operation.
const commands = {
  install: ["client", "name template dry-run yes"],
  uninstall: ["client", "name remove-instructions dry-run yes"],
  path: ["client", "name json"],
  status: ["client", "name json"],
  migrate: ["", "target profile dry-run yes"],
  current: ["", "target json"],
  plan: ["", "target profile yes"],
  apply: ["", "target profile yes"],
  "profile list": ["", "json"],
  "profile create": ["name", "from target yes"],
  "profile delete": ["name", "target yes"],
  "snippet list": ["", "json"],
  "snippet create": ["name", "from yes"],
  "snippet delete": ["name", "yes"],
  "snippet path": ["name", ""],
  "snippet copy": ["name", ""]
};
const flagHelp = {
  home: "<directory>  Override the target home directory",
  name: "<name>  Editable filename without .md (default personal)",
  template: "<file>  Initial Markdown for a missing instruction file",
  target: "<claude|codex|all>  Select clients",
  profile: "<name>  Select a prompt profile",
  from: "<source>  Copy a profile or snippet source file",
  json: "Print machine-readable metadata",
  "remove-instructions": "Back up and remove editable files too",
  "dry-run": "Force preview even with --yes",
  yes: "Apply changes (plan always previews)"
};

function parse(argv) {
  const [command, ...args] = argv;
  let action;
  if (command === "profile" || command === "snippet") {
    if (["-h", "--help"].includes(args[0])) {
      const actions = Object.keys(commands).filter(k => k.startsWith(command + " ")).map(k => k.split(" ")[1]);
      console.log(`usage: promptctl ${command} ${actions.join("|")}`);
      return;
    }
    action = args.shift();
    if (!action) throw new Error(`${command} requires a subcommand`);
  }
  const key = action ? `${command} ${action}` : command;
  if (!Object.hasOwn(commands, key)) throw new Error(`unknown command: ${key}`);
  const [positional, flags] = commands[key];
  const names = ["home", ...flags.split(" ").filter(Boolean)];
  const options = { help: { type: "boolean", short: "h" } };
  for (const name of names) {
    options[name] = { type: ["yes", "json", "remove-instructions", "dry-run"].includes(name) ? "boolean" : "string" };
  }
  const { values, positionals } = parseArgs({ args, options, allowPositionals: true });
  const usage = `usage: promptctl ${key}${positional ? " <" + positional + ">" : ""} [options]`;
  if (values.help) {
    console.log(usage);
    for (const name of names) console.log(`  --${name} ${flagHelp[name]}`);
    return;
  }
  if (positionals.length !== Number(Boolean(positional))) throw new Error(usage);
  const target = positional === "client" ? positionals[0] : values.target;
  if (names.includes("target") && command !== "profile" && !target) throw new Error("--target is required");
  if (target !== undefined && ![...CLIENTS, "all"].includes(target)) throw new Error("choose claude, codex or all");
  if (["plan", "apply"].includes(command) && !values.profile) throw new Error("--profile is required");
  const name = positional === "name" ? positionals[0] : values.name ?? values.profile ?? "personal";
  return { command, action, name, target: target ?? "all", options: values };
}

export function main(argv) {
  if (!argv.length) {
    console.error("[error] run agent/promptctl/promptctl for guided setup");
    return 2;
  }
  if (argv.length === 1 && argv[0] === "--version") {
    console.log("promptctl 0.5.0");
    return 0;
  }
  let parsed;
  try {
    parsed = parse(argv);
  } catch (error) {
    console.error(`[error] ${error.message}`);
    return 2;
  }
  if (!parsed) return 0;
  try {
    const { command, action, target, options } = parsed;
    const name = normalizeName(parsed.name);
    const home = options.home ? expand(options.home) : homedir();
    const clients = target === "all" ? CLIENTS : [target];
    const targets = clients.map(client => layout(home, client, name));
    if (command === "snippet") snippet(action, home, name, options);
    else if (command === "profile") profile(action, targets, options);
    else if (["current", "status", "path"].includes(command)) return inspect(command, targets, options);
    else configure(command, targets, options);
    return 0;
  } catch (error) {
    console.error(`[error] ${error.message}`);
    return 1;
  }
}

if (isMainModule(import.meta.url)) process.exitCode = main(process.argv.slice(2));
