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

By default, pi-unsloth passes no API key. This should be sufficient to run
`pi --list-models` and get a real model list in response.

Pi requires a real API key in order to send inference queries. At the time of
writing, this is the case even if you have Unsloth configured to accept keyless
queries for chat/inference/tools from localhost clients. You can configure your
access parameters via the following env variables:

| Env var | Default | Purpose |
|---|---|---|
| `UNSLOTH_BASE_URL` | `http://localhost:8888/v1` | Server base URL |
| `UNSLOTH_API_KEY` | unset | Bearer token required for servers with auth enabled (remote/public). |

You can also configure the API key by entering `/login` in the Pi TUI and
selecting the `with an API key` option, then selecting Unsloth to enter an API
key you've created through the Unsloth GUI.

The model catalog is cached to `~/.pi/agent/models-store.json` after each
refresh so models are available synchronously on startup. If the server is
unreachable, the cached list is used.

## Development

Point Pi at this checkout directly while iterating:

```bash
pi -e ./pi-unsloth
```
