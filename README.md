# pi-unsloth

Pi extension that registers a local [Unsloth](https://unsloth.ai) model server
as a Pi provider and fetches the live model catalog from `/v1/models`.

## Install

```bash
pi install git:github.com/gsboylan/pi-unsloth          # tracks default branch
```

One-shot trial without saving to settings:

```bash
pi -e git:github.com/gsboylan/pi-unsloth
```

After install, `/model` (or `pi --list-models`) lists the server's models under
`unsloth/` with correct context windows, reasoning, and vision flags read from
the server's `capabilities`.

## Configuration

By default, pi-unsloth passes no API key. If your Unsloth server is running on
the machine you run Pi on, and if you have Unsloth configured for keyless API access
for chat/inference/tools on localhost (under Settings > Remote & LAN > Keyless
API Access), no further configuration is required.

If Unsloth is running off-localhost or if your configuration requires an API key,
this extension reads the URL and key from the following env variables:

| Env var | Default | Purpose |
|---|---|---|
| `UNSLOTH_BASE_URL` | `http://localhost:8888/v1` | Server base URL |
| `UNSLOTH_API_KEY` | unset | Bearer token required for servers with auth enabled (remote/public). |

The model catalog is cached to `~/.pi/agent/unsloth-models.json` after each
refresh so models are available synchronously on startup. If the server is
unreachable, the cached list is used.

## Development

Point Pi at this checkout directly while iterating:

```bash
pi -e ./pi-unsloth
```
