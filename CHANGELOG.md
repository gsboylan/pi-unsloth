# Changelog

## [1.0.0] - 2026-12-29

- Initial release: `unsloth` provider (openai-completions) for a local Unsloth server.
- Live model catalog via `refreshModels` against `/v1/models`, cached to `~/.pi/agent/unsloth-models.json`.
- Correct capability mapping: `reasoning` and vision (`input: ["text", "image"]`) read from server
  `capabilities`; context window from `context_length` (fallbacks: `max_context_length`, `context_window`).
- API key from `UNSLOTH_API_KEY` when set; when unset, no `Authorization` header is sent (works against Unsloth Studio loopback servers with unauthenticated access enabled).