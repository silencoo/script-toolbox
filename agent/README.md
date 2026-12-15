# agent/

Interactive installers for Claude Code, Codex CLI, OpenCode, and Pi. The setup
scripts install the client, let you choose a provider and model, validate the
key when the provider exposes a models endpoint, and preserve credentials with
mode `0600`.

- [`agentctl/`](./agentctl/README.md) — shared public Shell entrypoint for
  installing a client, configuring its provider/model, and managing portable
  provider profiles with platform-specific target overlays and explicit native
  compaction capabilities/policies plus independently restorable model-context
  and auto-compact settings.
- [`claude-code/`](./claude-code/README.md) — Anthropic, DeepSeek, OpenRouter,
  MiniMax China/global, a custom Anthropic Messages endpoint, and the managed
  low-overhead status-line preset.
- [`codex/`](./codex/README.md) — OpenAI, OpenRouter, or a custom OpenAI
  Responses endpoint.
- [`opencode/`](./opencode/README.md) — Anthropic, OpenAI, Google Gemini,
  DeepSeek, OpenRouter, MiniMax China/global, or a custom Chat Completions,
  Responses, or Anthropic endpoint.
- [`pi/`](./pi/README.md) — Anthropic, OpenAI, Google Gemini, DeepSeek,
  OpenRouter, MiniMax China/global, or a custom Chat Completions, Responses,
  Anthropic, or Google endpoint.
- [`mcpctl/`](./mcpctl/README.md) — personal, profile-oriented MCP management
  for switching task-specific server sets across Claude Code, Codex, and
  OpenCode without changing the existing per-agent MCP installers.
- [`promptctl/`](./promptctl/README.md) — shared persistent-instruction
  management for Claude Code and Codex, with direct and Agent-guided setup.
- [`skillsctl/`](./skillsctl/README.md) — canonical portable skill storage,
  inherited frontend/backend packs, safe target links, and encrypted recovery.
- [`proxy/`](./proxy/README.md) — optional loopback-only native protocol
  forwarder with explicit lifecycle, capability authentication, portable
  ordered failover policy, persistent device-local circuits, and metadata-only
  logs.
- [`pricing/`](./pricing/README.md) — independent exact-model, effective-dated
  price catalog with fixed-decimal calculation and source provenance.
- [`recipes/`](./recipes/) — focused integration examples that complement the
  controllers without becoming part of their install or credential lifecycle.

Client/provider setup, MCP configuration, skills, and persistent instructions
keep independent install and uninstall lifecycles. `agentctl workspace` can
optionally bind their encrypted remote Stores and the portable Provider,
Secret, failover, and pricing catalogs behind one master recovery code without
merging those lifecycles or deleting the isolated recovery paths. Rendered
client configuration and all proxy/runtime state remain machine-local.

The public controllers can be called directly:

```bash
./agentctl/agentctl
./agentctl/agentctl install claude --yes
./agentctl/agentctl install codex --yes
./agentctl/agentctl install opencode --yes
./agentctl/agentctl install pi --yes
./mcpctl/mcpctl
./promptctl/promptctl
./skillsctl/skillsctl --help
./agentctl/agentctl statusline status
./agentctl/agentctl provider status
./agentctl/agentctl provider plan work-gateway --target codex
./agentctl/agentctl failover status
./agentctl/agentctl pricing status
./agentctl/agentctl proxy status
./agentctl/agentctl proxy plan passthrough --target codex
./agentctl/agentctl proxy usage --summary
./agentctl/agentctl workspace agent status
```

The `install` command installs only a CLI; keys, login, and Provider settings
can be configured afterward. Omit `--yes` to preview. In the TUI, select a client
in Agents and press `i` to install it.

Node.js 22 or newer powers the shared Ink 7 / React 19 terminal dashboard and
the controllers' structured orchestration clients. Run any controller without
arguments in a terminal, or use its explicit `tui` command, to open the same
dashboard on the relevant section. Use `interactive` when you want the older
line-oriented guided flow. See [`tui/`](./tui/) for the views, keys, safety
confirmations, and build contract.

The Shell controllers enable Node's environment-proxy support by default.
On Node.js 22.21+ or 24+, remote requests honor `HTTP_PROXY`, `HTTPS_PROXY`,
and `NO_PROXY` (including lowercase equivalents), using the proxy already
configured in your shell. Use `NODE_USE_ENV_PROXY=0 agentctl` to opt out for
one invocation. Earlier Node.js versions need an upgrade for this support.

To make those names available from any directory, preview and apply the
standalone installer:

```bash
./install-commands.sh --prefix "$HOME/.local/bin"
./install-commands.sh --prefix "$HOME/.local/bin" --yes
```

An applied install initializes missing local Provider, Failover, Pricing, MCP,
and Skills Stores. TUI startup performs the same idempotent bootstrap for repository-backed or
manually linked commands; `agentctl bootstrap --yes` is the explicit form.
Bootstrap does not change Agent selections, managed links, Secret values, or
remote Workspace state, and uninstall preserves these local user Stores.

It copies a minimal runtime—not the repository—to
`~/.local/share/script-toolbox/agent`, then creates reversible commands.
The checkout can be removed afterward. `--link` retains the old
repository-backed development mode.

On Windows, run the native PowerShell installer from the `agent` directory.
It still uses Git for Windows/MSYS2 Bash for the controller runtime, but adds
`agentctl.cmd`, `mcpctl.cmd`, `promptctl.cmd`, and `skillsctl.cmd` so the same
commands work from PowerShell and `cmd.exe`:

```powershell
# Preview
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\install-commands.ps1

# Install and add the command directory to the current user's PATH
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\install-commands.ps1 `
  -Yes -AddToPath
```

PowerShell's `-Yes` form is canonical; `--yes`, `--force`, `--uninstall`, and
`--add-to-path` are also accepted for Shell users. Other positional or GNU-style
arguments are rejected rather than being interpreted as an install path.

The PowerShell installer also downloads the official Windows `jq` binary into
the managed command directory and verifies its pinned SHA-256 checksum. The
generated launcher prepends that directory to its child process `PATH` and
bootstraps Git Bash's `/usr/bin`, so controllers retain their POSIX utilities
and MCP/JSON commands do not depend on a separate system-wide `jq` installation.

The Windows defaults are `%LOCALAPPDATA%\script-toolbox\agent` for the runtime
and `%LOCALAPPDATA%\script-toolbox\bin` for commands. Git Bash users can keep
using `./install-commands.sh --yes`; on Windows it creates managed Bash launcher
files rather than symlinks, avoiding MSYS symlink-copy behavior.

All controllers expose the same atomic suite updater, so any one of these
commands updates all four entrypoints without mixing runtime revisions:

```bash
agentctl update --check
mcpctl update --yes
promptctl update --yes
skillsctl update --yes
```

On a native Windows installation, the updater also refreshes the managed
PowerShell launcher, `.cmd` shims, and pinned `jq` binary.

The unified Provider catalog is target-aware. Built-ins are visible before any
local initialization, and `use` installs/configures only the selected client:

```bash
./agentctl/agentctl provider list --target claude
./agentctl/agentctl provider use deepseek --target claude \
  --secret-file /secure/deepseek-api-key --yes
./agentctl/agentctl provider use openai-api --target codex \
  --model gpt-6.3-astra --secret-file /secure/openai-api-key --yes
./agentctl/agentctl provider use openrouter --target pi \
  --model openai/gpt-6.3-astra --secret-file /secure/openrouter-api-key --yes
```

Provider selection can be inspected without a credential or mutation, and a
private file avoids exposing a key in shell history:

```bash
./agentctl/agentctl provider plan openai-api --target codex
./agentctl/agentctl provider current --target codex
./agentctl/agentctl status all
./agentctl/agentctl status codex --json
./agentctl/agentctl statusline install --yes
```

`agentctl provider` is the only public Provider namespace; the per-client
setup scripts are internal render backends and are not a second catalog.

## Controller boundaries

| Controller | Owns | Does not own |
| --- | --- | --- |
| `agentctl` | Client installation, portable provider profiles, local provider Secrets, exact-model pricing, provider/model configuration, the optional local proxy lifecycle, Claude's status-line preset, and the optional encrypted Workspace manifest | Child MCP/Skills/Prompt snapshots, prompt files, CLI removal |
| `mcpctl` | Task-oriented MCP profiles and their encrypted backup state | Providers, models, persistent instructions |
| `promptctl` | Persistent instruction links and initial editable Markdown | Clients, providers, credentials, MCP state |
| `skillsctl` | Portable skill directories, inherited packs, managed target links, encrypted backups | Providers, MCP state, project-scoped skills |

`agentctl uninstall <client>` calls only the selected `setup.sh --uninstall`.
It intentionally does not call the broader per-client `uninstall.sh`.

## Per-agent backend kit

| File | Required | Purpose |
|---|---:|---|
| `setup.sh` | yes | `agentctl` backend and compatible one-shot setup entrypoint. |
| `statusline-setup.sh` | Claude only | Reversible status-line preset manager; `statusline.py` is its renderer. |
| `mcp.sh` | when supported | Add the Brave / Exa / Context7 / GitHub / Chrome DevTools MCP pack. Pi has no built-in MCP client. |
| `uninstall.sh` | yes | Remove setup, MCP, and any separately owned client extras. |
| `README.md` | yes | Usage and compatibility notes. |
| `CHANGELOG.md` | yes | Per-agent history. |

Run an MCP script without provider flags to open an interactive checklist for
Brave, Exa, Context7, GitHub, and Chrome DevTools. Prompts use `/dev/tty`, so
this also works with a one-shot `curl | bash` install. For automation, repeat
`--provider`, or use `--all`; each `--key NAME=value` applies only to that
named MCP. Missing CLI keys fall back to `BRAVE_API_KEY`, `EXA_API_KEY`,
`CONTEXT7_API_KEY`, or `GITHUB_PERSONAL_ACCESS_TOKEN`. Context7 can be used
anonymously:

```bash
./claude-code/mcp.sh

BRAVE_API_KEY=BSA... EXA_API_KEY=EXA... \
  GITHUB_PERSONAL_ACCESS_TOKEN=github_pat... \
  ./codex/mcp.sh --provider brave --provider exa \
    --provider context7 --provider github --provider chrome-devtools
```

[Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp)
requires Node.js 20+ and npm. The scripts use its official
`--executablePath` option and default to
[CloakBrowser](https://github.com/CloakHQ/cloakbrowser), whose platform
Chromium binary is installed through `npx -y cloakbrowser@latest install`.
Set `CLOAKBROWSER_BINARY_PATH` or pass `--cloakbrowser-executable PATH` to use
an existing binary. Pass `--stock-chrome` to retain Chrome DevTools MCP's
stock-Chrome discovery. This path uses CloakBrowser's binary-level fingerprint
patches; its wrapper-only `humanize` option is not injected into
Chrome DevTools MCP actions.

The [remote GitHub MCP server](https://github.com/github/github-mcp-server)
uses `https://api.githubcopilot.com/mcp/`. The `${input:github_mcp_pat}`
prompt syntax from VS Code is host-specific, so these scripts generate each
agent's native environment-variable reference instead. Export
`GITHUB_PERSONAL_ACCESS_TOKEN` before starting the agent; the PAT is used for
setup validation but is never written into its MCP configuration.

The setup scripts share [`setup-lib.sh`](./setup-lib.sh). When a per-agent
script is run through `curl ... | bash`, it downloads that helper from the
same repository; prompts read from `/dev/tty`, so one-shot interactive use
still works. Scripts that update JSON install `jq` automatically through
apt, dnf/yum, Homebrew, or apk when it is missing.

The standalone and repository-backed `agentctl`, `mcpctl`, `promptctl`, and
`skillsctl` frontends share [`ctl-lib.sh`](./ctl-lib.sh) for consistent launch
checks, menus, confirmations, and terminal messages, plus the committed
[`tui/dist/toolbox-tui.mjs`](./tui/dist/toolbox-tui.mjs) dashboard. This does
not add a repository dependency to Raw URL setup scripts.

## Credentials

- Claude Code stores its selected provider variables in
  `~/.claude/settings.json` with file mode `0600`.
- Codex stores keys separately under `~/.codex/provider-keys/` and uses the
  supported command-backed provider authentication mechanism.
- OpenCode stores keys separately under
  `~/.config/opencode/provider-keys/` and references them with OpenCode's
  `{file:...}` substitution.
- Pi stores keys separately under `~/.pi/agent/provider-keys/` and references
  them with Pi's command-backed `apiKey` substitution.

## Verify

```bash
./test.sh

bash -n agentctl/agentctl
bash -n claude-code/setup.sh
bash -n codex/setup.sh
bash -n opencode/setup.sh
bash -n pi/setup.sh
```

The scripts are compatible with macOS `/bin/bash` 3.2 and do not require
associative arrays or Bash lowercase expansion. CI runs the complete
`agent/test.sh` suite through the macOS system Bash 3.2 binary.

## Platform support and CI contract

| Host | Supported entrypoint | Automated coverage |
| --- | --- | --- |
| macOS | Native Terminal with system Bash 3.2+ | Complete `agent/test.sh`, TUI build, and installed-runtime tests on `macos-latest` |
| Linux | Native Bash on an XDG-style home | Complete `agent/test.sh`, TUI build, controller integration, and Worker tests on `ubuntu-latest` |
| Windows | PowerShell 5.1+ installer and command shims backed by Git for Windows/MSYS2 Bash, with Node.js 22, Python, and jq | PowerShell install/upgrade/conflict/uninstall transactions, Git Bash installed launchers, portable Node controllers, real Skills junctions, Provider/Preset transactions, TUI launch, and an isolated MCP apply on `windows-latest` |

Windows controller scripts are launched through Bash rather than relying on
Windows to execute a Unix shebang. `SCRIPT_TOOLBOX_BASH` can select a specific
`bash.exe`; script paths and arguments remain separate argv values, including
paths containing spaces or non-ASCII characters. Portable configuration uses
`%APPDATA%` for catalogs and `%LOCALAPPDATA%` for device state. The PowerShell
installer is native and reversible, while the controllers themselves remain
Bash programs; this is not a pure-PowerShell reimplementation of agentctl.

The Windows integration tests are
[`tests/windows-git-bash-smoke.sh`](./tests/windows-git-bash-smoke.sh) and
[`tests/install-commands-powershell-test.ps1`](./tests/install-commands-powershell-test.ps1).
They mutate only temporary HOME/AppData/client paths and never touch a runner's
real agent configuration or user PATH.

## Task-oriented MCP profiles

The per-agent `mcp.sh` files remain simple installers for the standard MCP
pack. For personal profiles and encrypted restoration, initialize a separate
`mcpctl` store:

```bash
./mcpctl/mcpctl

# Equivalent explicit commands for automation:
./mcpctl/mcpctl init
./mcpctl/mcpctl sync
./mcpctl/mcpctl import --target claude
./mcpctl/mcpctl import --target codex
./mcpctl/mcpctl plan --target claude --profile daily
./mcpctl/mcpctl --target codex --profile reverse-native
./mcpctl/mcpctl server doctor --all
./mcpctl/mcpctl server install gdb
./mcpctl/mcpctl server enable gdb --target codex
./mcpctl/mcpctl remote init --endpoint https://toolbox-store.example.workers.dev
./mcpctl/mcpctl backup
```

Profiles support inheritance, target-specific enable/disable operations, and
one-off CLI overrides. The guided menu can also toggle individual servers and
save the result as a reusable child profile. Its configuration center remembers
store/Secret/remote paths, launches encrypted SOPS editing, accepts missing
Secrets without echo for one run, and manages remote backup actions without
placing credentials in preferences. The safe-by-default importer reads
Claude/Codex user MCP configuration, extracts static values directly into the
encrypted cache, and creates one target-aware `imported` profile without
uploading until `backup` is requested. `sync` safely adds new starter entries
to an older personal store. Starter presets cover GitHub, standard and
CloakBrowser-backed browser control, Radare2/LLDB, Ghidra, JADX/Apktool, IDA
Pro, and Burp. Its optional Worker/R2 backend restores the catalog, profiles,
and encrypted API-token cache from one recovery code without GitHub
configuration. See [`mcpctl/`](./mcpctl/README.md).

## Update revisions and installer pins

`agentctl update` compares the most recent commit touching `agent/`, so generated
proxy-rule changes do not advertise controller updates. Legacy whole-repository
revision markers are normalized through the same GitHub path query. Downloads
still use a commit-addressed repository archive: an agent-only release archive
and tested-release channel would further reduce download size, but are not yet
published by this repository.

The legacy Claude Code, Codex and OpenCode MCP installers use the catalog's
`chrome-devtools-mcp@1.6.0` and `cloakbrowser@0.6.3`. Existing installed client
configuration is not changed until its installer is rerun. The five standalone
setup entrypoints fetch `setup-lib.sh` from immutable revision
`b8e1ef4f3083c6e5985fef30617b4e32e494ff09` when an adjacent local copy is absent.
When changing the helper, publish/review its commit first and update those five
fallback URLs together. These pins cover the helper and named npm dependencies;
they do not pin every optional tool downloaded by setup.

## Toolbox Store backend

[`toolbox-store/`](toolbox-store/) contains the Cloudflare Worker and Web UI for
the encrypted agent Workspace. It has its own deployment and validation lifecycle
and is not installed with the controller runtime.
