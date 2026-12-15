# OpenCode setup

Installs OpenCode and configures a mainstream or custom provider:

| Provider | Default model | Other menu choices |
|---|---|---|
| Anthropic | `claude-opus-5-5` | `claude-sonnet-5-5`, `claude-fable-5-2`, `claude-haiku-5-5` |
| OpenAI | `gpt-6.3-astra` | `gpt-6.2-sol`, `gpt-6.1-terra`, `gpt-6-luna` |
| Google Gemini | `gemini-4-neon` | `gemini-4-carbon`, `gemini-4-hydrogen` |
| DeepSeek | `deepseek-flash` | `deepseek-v4-pro` |
| OpenRouter | `openai/gpt-6.3-astra` | `anthropic/claude-sonnet-5.5`, `openrouter/auto` |
| MiniMax China/global | `DeepSeek-Flash` | `MiniMax-M4`, `MiniMax-M3.1-Flash`, `MiniMax-M3`, `MiniMax-M4-Highspeed` |
| Custom | user supplied | Chat Completions, Responses, Anthropic, or Google |

The current global configuration path is
`~/.config/opencode/opencode.json`. If the previous script created
`config.json`, setup and MCP scripts copy it to the current path once.

Each setup preset is registered as a script-toolbox-owned custom provider, so
uninstalling it cannot delete a user's built-in provider configuration. The API
key is stored separately under `~/.config/opencode/provider-keys/` with mode
`0600` and referenced through OpenCode's `{file:...}` syntax.

## Install

```bash
./agent/install-commands.sh --yes
agentctl provider list --target opencode
agentctl provider use google-gemini --target opencode \
  --secret-file /secure/gemini-api-key --yes
```

`agent/opencode/setup.sh` is the private renderer used by `provider use`.

No separate `opencode auth login` step is needed for keys configured by this
script.

## Automation and custom providers

```bash
agentctl provider list --target opencode
agentctl provider plan deepseek --target opencode
agentctl provider use deepseek --target opencode \
  --model deepseek-flash --secret-file /secure/deepseek-api-key --yes

agentctl provider create work-gateway \
  --protocol openai_chat --base-url https://gateway.example.com/v1 \
  --model my-model --auth-mode bearer --secret work_gateway_key --yes
agentctl provider use work-gateway --target opencode \
  --secret-file /secure/work-gateway-key --skip-validate --yes
```

Secret files must be non-symlinked, owner-only, and contain one non-empty line.

## MCP and uninstall

The interactive MCP menu offers Brave Search, Exa, Context7, GitHub, and Chrome
DevTools. Chrome DevTools uses OpenCode's local MCP transport and passes
CloakBrowser's Chromium path to
`npx -y chrome-devtools-mcp@latest --executablePath ...`. The first setup can
download roughly 200 MB. Set `CLOAKBROWSER_BINARY_PATH`, pass
`--cloakbrowser-executable PATH`, or use `--stock-chrome` to opt out.

GitHub uses the hosted `https://api.githubcopilot.com/mcp/` endpoint. Its
header expands `{env:GITHUB_PERSONAL_ACCESS_TOKEN}` when OpenCode starts, with
OAuth disabled for the PAT connection; the PAT is not written into
`opencode.json`.

```bash
./agent/opencode/mcp.sh
./agent/opencode/mcp.sh --provider chrome-devtools
GITHUB_PERSONAL_ACCESS_TOKEN=github_pat... \
  ./agent/opencode/mcp.sh --provider github --provider chrome-devtools
./agent/opencode/uninstall.sh

# Or remove only one part:
./agent/agentctl/agentctl uninstall opencode
./agent/opencode/mcp.sh --uninstall
```

Use `/models` in OpenCode to switch away from the configured default.
