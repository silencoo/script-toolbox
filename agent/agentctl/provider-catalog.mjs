import {
  CURRENT_PROVIDER_SCHEMA,
  validateProviderProfile,
  validateTarget
} from "./provider-schema.mjs";

function profile({
  name,
  description,
  protocol,
  endpoint,
  auth,
  model,
  compaction = { upstream: "none", policy: "auto" },
  context = { window_tokens: null, auto_compact_tokens: null },
  targets = {}
}) {
  return validateProviderProfile({
    schema: CURRENT_PROVIDER_SCHEMA,
    name,
    description,
    protocol,
    endpoint,
    auth,
    models: { default: model, aliases: {} },
    compaction,
    context,
    targets,
    platforms: {}
  });
}

const ANTHROPIC_MODELS = Object.freeze([
  "claude-opus-5-5",
  "claude-sonnet-5-5",
  "claude-fable-5-2",
  "claude-haiku-5-5"
]);

const OPENAI_MODELS = Object.freeze([
  "gpt-6.3-astra",
  "gpt-6.2-sol",
  "gpt-6.1-terra",
  "gpt-6-luna"
]);

const GOOGLE_MODELS = Object.freeze([
  "gemini-4-neon",
  "gemini-4-carbon",
  "gemini-4-hydrogen"
]);

const DEEPSEEK_MODELS = Object.freeze([
  "deepseek-flash",
  "deepseek-v4-pro"
]);

const MINIMAX_MODELS = Object.freeze([
  "DeepSeek-Flash",
  "MiniMax-M4",
  "MiniMax-M3.1-Flash",
  "MiniMax-M3",
  "MiniMax-M4-Highspeed"
]);

const DEEPSEEK_CONTEXT = Object.freeze({
  window_tokens: 1_000_000,
  auto_compact_tokens: null
});

const DEEPSEEK_MODEL_CONTEXTS = Object.freeze({
  "deepseek-flash": DEEPSEEK_CONTEXT,
  "deepseek-v4-pro": DEEPSEEK_CONTEXT,
  // Existing profiles may still use the legacy Flash alias.
  "deepseek-v4-flash": DEEPSEEK_CONTEXT
});

const MINIMAX_M4_CONTEXT = Object.freeze({
  window_tokens: 512_000,
  auto_compact_tokens: 448_000
});

const MINIMAX_LONG_CONTEXT = Object.freeze({
  window_tokens: 1_000_000,
  auto_compact_tokens: 500_000
});

const MINIMAX_MODEL_CONTEXTS = Object.freeze({
  // Leave 64K between Claude Code's compaction window and the M4 client cap.
  "MiniMax-M4": MINIMAX_M4_CONTEXT,
  "MiniMax-M4-Highspeed": MINIMAX_M4_CONTEXT,
  "MiniMax-M3.1-Flash": MINIMAX_LONG_CONTEXT,
  "MiniMax-M3": MINIMAX_LONG_CONTEXT,
  "DeepSeek-Flash": MINIMAX_LONG_CONTEXT,
  // Keep context limits for saved profiles using legacy IDs.
  "MiniMax-M2.7": Object.freeze({
    window_tokens: 204_800,
    auto_compact_tokens: null
  }),
  "MiniMax-M2.7-highspeed": Object.freeze({
    window_tokens: 204_800,
    auto_compact_tokens: null
  }),
  "MiniMax-M2.5": Object.freeze({
    window_tokens: 204_800,
    auto_compact_tokens: null
  })
});

// Keep these definitions available for explicit CLI use and existing profile
// restores, but omit endpoints we do not normally use from the default catalog
// shown by `provider list` and the TUI. Remove a name here to show it again.
const HIDDEN_BUILTIN_PROVIDERS = new Set([
  "openrouter",
  "minimax-global"
]);

const CATALOG = Object.freeze([
  {
    name: "anthropic-api",
    label: "Anthropic API",
    description: "Anthropic API-key access; separate from a Claude subscription login.",
    profile: profile({
      name: "anthropic-api",
      description: "Anthropic API-key access; separate from a Claude subscription login.",
      protocol: "anthropic_messages",
      endpoint: "https://api.anthropic.com",
      auth: { mode: "x-api-key", secret: "anthropic_api_key" },
      model: ANTHROPIC_MODELS[0],
      compaction: { upstream: "anthropic_messages_beta", policy: "auto" },
      targets: {
        codex: { enabled: false },
        opencode: { endpoint: "https://api.anthropic.com/v1" }
      }
    }),
    models: {
      claude: ANTHROPIC_MODELS,
      opencode: ANTHROPIC_MODELS,
      pi: ANTHROPIC_MODELS
    },
    nativeAuth: { opencode: "anthropic" },
    validation: {
      claude: "https://api.anthropic.com/v1/models",
      opencode: "https://api.anthropic.com/v1/models",
      pi: "https://api.anthropic.com/v1/models"
    }
  },
  {
    name: "openai-api",
    label: "OpenAI API",
    description: "OpenAI platform API-key access; separate from a ChatGPT subscription login.",
    profile: profile({
      name: "openai-api",
      description: "OpenAI platform API-key access; separate from a ChatGPT subscription login.",
      protocol: "openai_responses",
      endpoint: "https://api.openai.com/v1",
      auth: { mode: "bearer", secret: "openai_api_key" },
      model: OPENAI_MODELS[0],
      compaction: { upstream: "responses_v2", policy: "auto" },
      targets: { claude: { enabled: false } }
    }),
    models: {
      codex: OPENAI_MODELS,
      opencode: OPENAI_MODELS,
      pi: OPENAI_MODELS
    },
    nativeAuth: { opencode: "openai" },
    validation: {
      codex: "https://api.openai.com/v1/models",
      opencode: "https://api.openai.com/v1/models",
      pi: "https://api.openai.com/v1/models"
    }
  },
  {
    name: "google-gemini",
    label: "Google Gemini",
    description: "Google Generative Language API-key access.",
    profile: profile({
      name: "google-gemini",
      description: "Google Generative Language API-key access.",
      protocol: "google_generative",
      endpoint: "https://generativelanguage.googleapis.com/v1beta",
      auth: { mode: "x-goog-api-key", secret: "gemini_api_key" },
      model: GOOGLE_MODELS[0],
      targets: {
        claude: { enabled: false },
        codex: { enabled: false }
      }
    }),
    models: {
      opencode: GOOGLE_MODELS,
      pi: GOOGLE_MODELS
    },
    nativeAuth: { opencode: "google" },
    validation: {
      opencode: "https://generativelanguage.googleapis.com/v1beta/models",
      pi: "https://generativelanguage.googleapis.com/v1beta/models"
    }
  },
  {
    name: "deepseek",
    label: "DeepSeek",
    description: "DeepSeek direct API using its native OpenAI or Anthropic-compatible surface.",
    profile: profile({
      name: "deepseek",
      description: "DeepSeek direct API using its native OpenAI or Anthropic-compatible surface.",
      protocol: "openai_chat",
      endpoint: "https://api.deepseek.com",
      auth: { mode: "bearer", secret: "deepseek_api_key" },
      model: DEEPSEEK_MODELS[0],
      targets: {
        claude: {
          protocol: "anthropic_messages",
          endpoint: "https://api.deepseek.com/anthropic",
          context: structuredClone(DEEPSEEK_MODEL_CONTEXTS[DEEPSEEK_MODELS[0]])
        },
        codex: { enabled: false }
      }
    }),
    models: {
      claude: DEEPSEEK_MODELS,
      opencode: DEEPSEEK_MODELS,
      pi: DEEPSEEK_MODELS
    },
    modelContexts: {
      claude: DEEPSEEK_MODEL_CONTEXTS
    },
    nativeAuth: { opencode: "deepseek" },
    validation: {
      claude: "https://api.deepseek.com/models",
      opencode: "https://api.deepseek.com/models",
      pi: "https://api.deepseek.com/models"
    }
  },
  {
    name: "openrouter",
    label: "OpenRouter",
    description: "OpenRouter routes through the native protocol supported by each client.",
    profile: profile({
      name: "openrouter",
      description: "OpenRouter routes through the native protocol supported by each client.",
      protocol: "openai_chat",
      endpoint: "https://openrouter.ai/api/v1",
      auth: { mode: "bearer", secret: "openrouter_api_key" },
      model: "openai/gpt-6.3-astra",
      targets: {
        claude: {
          protocol: "anthropic_messages",
          endpoint: "https://openrouter.ai/api",
          model: "~anthropic/claude-sonnet-latest"
        },
        codex: { protocol: "openai_responses" }
      }
    }),
    models: {
      claude: [
        "~anthropic/claude-sonnet-latest", "~anthropic/claude-opus-latest",
        "~anthropic/claude-fable-latest", "~anthropic/claude-haiku-latest", "openrouter/auto"
      ],
      codex: ["openai/gpt-6.3-astra", "openrouter/auto"],
      opencode: ["openai/gpt-6.3-astra", "anthropic/claude-sonnet-5.5", "openrouter/auto"],
      pi: ["openai/gpt-6.3-astra", "anthropic/claude-sonnet-5.5", "openrouter/auto"]
    },
    nativeAuth: { opencode: "openrouter" },
    validation: {
      claude: "https://openrouter.ai/api/v1/models",
      codex: "https://openrouter.ai/api/v1/models",
      opencode: "https://openrouter.ai/api/v1/models",
      pi: "https://openrouter.ai/api/v1/models"
    }
  },
  ...[
    ["minimax-cn", "MiniMax (China)", "https://api.minimaxi.com"],
    ["minimax-global", "MiniMax (Global)", "https://api.minimax.io"]
  ].map(([name, label, root]) => ({
    name,
    label,
    description: `${label} direct Anthropic-compatible API.`,
    profile: profile({
      name,
      description: `${label} direct Anthropic-compatible API.`,
      protocol: "anthropic_messages",
      endpoint: `${root}/anthropic`,
      auth: { mode: "bearer", secret: "minimax_api_key" },
      model: MINIMAX_MODELS[0],
      targets: {
        claude: {
          context: structuredClone(MINIMAX_MODEL_CONTEXTS[MINIMAX_MODELS[0]])
        },
        codex: { enabled: false },
        opencode: {
          endpoint: `${root}/anthropic/v1`,
          auth: { mode: "x-api-key" }
        }
      }
    }),
    models: {
      claude: MINIMAX_MODELS,
      opencode: MINIMAX_MODELS,
      pi: MINIMAX_MODELS
    },
    modelContexts: {
      claude: MINIMAX_MODEL_CONTEXTS
    },
    validation: {
      claude: `${root}/anthropic/v1/models`,
      opencode: `${root}/anthropic/v1/models`,
      pi: `${root}/anthropic/v1/models`
    }
  }))
]);

const BY_NAME = new Map(CATALOG.map((entry) => [entry.name, entry]));

export function builtinProviderCatalog() {
  return CATALOG
    .filter((entry) => !HIDDEN_BUILTIN_PROVIDERS.has(entry.name))
    .map((entry) => structuredClone(entry));
}

export function builtinProvider(name) {
  const entry = BY_NAME.get(name);
  return entry ? structuredClone(entry) : null;
}

export function builtinProviderProfile(name) {
  return builtinProvider(name)?.profile || null;
}

export function builtinValidationUrl(name, target) {
  validateTarget(target);
  return BY_NAME.get(name)?.validation?.[target] || "";
}

export function builtinModels(name, target) {
  validateTarget(target);
  return [...(BY_NAME.get(name)?.models?.[target] || [])];
}

export function builtinModelContext(name, target, model) {
  validateTarget(target);
  const context = BY_NAME.get(name)?.modelContexts?.[target]?.[model];
  return context ? structuredClone(context) : null;
}

export function builtinNativeAuthProvider(name, target) {
  validateTarget(target);
  return BY_NAME.get(name)?.nativeAuth?.[target] || "";
}

export function isBuiltinProvider(name) {
  return BY_NAME.has(name);
}
