// pi-unsloth extension: registers the local Unsloth Studio provider.
import { readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getAgentDir, type ExtensionAPI } from "@earendil-works/pi-coding-agent";

const BASE_URL = (process.env.UNSLOTH_BASE_URL ?? "http://localhost:8888/v1").replace(/\/$/, "");
// The key is optional, Unsloth Studio allows unauthenticated loopback access (disabled by default)
// Set UNSLOTH_API_KEY when the server requires auth. When unset, no Authorization header is sent.
// Pi requires a defined auth key but treats "" as valid and strips it before transport
const API_KEY = process.env.UNSLOTH_API_KEY ?? "";
const CACHE_PATH = join(getAgentDir(), "unsloth-models.json");

function parseModel(payload: any) {
  const caps = (payload.capabilities ?? {}) as Record<string, any>;
  const contextLength =
    payload.context_length ?? // Effective window per active settings
    payload.max_context_length ?? // Unsloth's computed max size that fits in vram
    payload.context_window ?? // Legacy, only present on older Unsloth versions
    payload.load_settings?.max_seq_length; // Reflects default run configuration for this model
  return {
    type: "chat" as const,
    id: payload.id,
    name: payload.id,
    label: payload.loaded === false ? "local" : "loaded",
    reasoning: caps.reasoning === true,
    input: (caps.vision === true ? ["text", "image"] : ["text"]) as ("text" | "image")[],
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
    contextWindow: contextLength,
    maxTokens: contextLength,
  };
}

function isValidModel(m: any): boolean {
  return typeof m?.id === "string" && typeof m.contextWindow === "number" && typeof m.maxTokens === "number";
}

function loadCachedModels() {
  try {
    const parsed = JSON.parse(readFileSync(CACHE_PATH, "utf8")) as { models?: unknown };
    if (!Array.isArray(parsed.models)) return [];
    return parsed.models.filter(isValidModel);
  } catch {
    return [];
  }
}

function saveCachedModels(models: ReturnType<typeof parseModel>[]) {
  const temp = `${CACHE_PATH}.${process.pid}.tmp`;
  try {
    writeFileSync(temp, JSON.stringify({ models, updatedAt: new Date().toISOString() }, null, 2));
    renameSync(temp, CACHE_PATH);
  } catch {
    try {
      unlinkSync(temp);
    } catch {}
  }
}

export default function (pi: ExtensionAPI) {
  pi.registerProvider("unsloth", {
    name: "Unsloth",
    baseUrl: BASE_URL,
    apiKey: API_KEY,
    api: "openai-completions",
    models: loadCachedModels(),
    refreshModels: async (context) => {
      const res = await fetch(`${BASE_URL}/models`, {
        signal: context.signal, // honor cancel
        headers: API_KEY ? { Authorization: `Bearer ${API_KEY}` } : undefined,
      });
      if (!res.ok) throw new Error(`Unsloth /v1/models failed: ${res.status}`);
      const body = (await res.json()) as { data?: any[] };
      const models = (body.data ?? []).map(parseModel).filter(isValidModel);
      saveCachedModels(models);
      return models;
    },
  });
}
