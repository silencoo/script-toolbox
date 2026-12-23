import assert from "node:assert/strict";
import childProcess from "node:child_process";
import fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { main } from "./promptctl.mjs";

function fixture(t) {
  const home = fs.mkdtempSync(join(tmpdir(), "promptctl test-"));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const output = [];
  for (const method of ["log", "error"]) {
    t.mock.method(console, method, line => output.push(line));
  }
  const run = (...args) => main([...args, "--home", home]);
  return { home, output, run };
}

test("the engine directs interactive users to the shell", t => {
  const { output } = fixture(t);
  assert.equal(main([]), 2);
  assert.match(output.join("\n"), /agent\/promptctl\/promptctl/);
});

test("failure on the second client rolls back the first client's switch", t => {
  const { home, run, output } = fixture(t);
  assert.equal(run("install", "all", "--yes"), 0);
  assert.equal(run("profile", "create", "work", "--from", "personal", "--yes"), 0);
  const claude = join(home, ".claude", "CLAUDE.md");
  const codex = join(home, ".codex", "config.toml");
  const originalClaude = fs.readFileSync(claude);
  const originalCodex = fs.readFileSync(codex);
  const rename = fs.renameSync;
  t.mock.method(fs, "renameSync", (src, dest) => {
    if (dest === codex) throw new Error("simulated second-client failure");
    return rename(src, dest);
  });
  assert.equal(run("apply", "--target", "all", "--profile", "work", "--yes"), 1);
  assert.match(output.join("\n"), /simulated second-client failure/);
  assert.deepEqual(fs.readFileSync(claude), originalClaude);
  assert.deepEqual(fs.readFileSync(codex), originalCodex);
});

test("snippet copy sends content only to clipboard stdin", t => {
  const { home, run, output } = fixture(t);
  const source = join(home, "source.md");
  const secret = "PRIVATE_SNIPPET_SENTINEL\r\n";
  fs.writeFileSync(source, secret);
  assert.equal(run("snippet", "create", "review", "--from", source, "--yes"), 0);
  const clipboard = t.mock.method(childProcess, "spawnSync", () => ({ status: 0 }));
  assert.equal(run("snippet", "copy", "review"), 0);
  assert.equal(clipboard.mock.callCount(), 1);
  const [command, args, options] = clipboard.mock.calls[0].arguments;
  assert.ok(["pbcopy", "clip", "wl-copy"].includes(command));
  assert.deepEqual(args, []);
  assert.equal(options.input, secret);
  assert.deepEqual(options.stdio, ["pipe", "ignore", "ignore"]);
  assert.doesNotMatch(output.join("\n"), /PRIVATE_SNIPPET_SENTINEL/);
});

test("plan always previews and current preserves the single-client JSON shape", t => {
  const { run, output } = fixture(t);
  assert.equal(run("profile", "create", "team", "--target", "codex", "--yes"), 0);
  assert.equal(run("plan", "--target", "codex", "--profile", "team", "--yes"), 0);
  assert.equal(run("current", "--target", "codex", "--json"), 0);
  assert.equal(JSON.parse(output.at(-1)).managed, false);
  assert.equal(run("apply", "--target", "codex", "--profile", "team", "--yes"), 0);
  assert.equal(run("profile", "list", "--json"), 0);
  assert.deepEqual(JSON.parse(output.at(-1)), [{ name: "team", clients: ["codex"], active_for: ["codex"] }]);
});

test("reject unsupported flags, invalid UTF-8 and a BOM-prefixed existing key before writing", t => {
  const { home, run } = fixture(t);
  assert.equal(run("install", "all", "--yes", "--typo"), 2);
  assert.equal(run("apply", "--target", "all", "--yes"), 2);
  const dir = join(home, ".codex");
  fs.mkdirSync(dir);
  const config = join(dir, "config.toml");
  for (const content of [Buffer.from([0xff]), Buffer.from('\uFEFF"model_instructions_file" = "other.md"\n')]) {
    fs.writeFileSync(config, content);
    assert.equal(run("install", "all", "--yes"), 1);
    assert.deepEqual(fs.readFileSync(config), content);
    assert.equal(fs.existsSync(join(home, ".claude")), false);
  }
});
