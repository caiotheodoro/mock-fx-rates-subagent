<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/mark-dark.svg">
    <img src="docs/assets/mark-light.svg" alt="" width="72" height="72" align="absmiddle">
  </picture>
  &nbsp;mock-fx-rates-subagent
</h1>

<p align="center"><strong>One fake FX skill over A2A. No real market data.</strong></p>

<p align="center"><a href="#run"><strong>Run</strong></a> · <a href="#methods">Methods</a> · <a href="#rates">Rates</a> · <a href="#demo-only">Demo only</a></p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-dark.svg">
    <img src="docs/assets/hero-light.svg" alt="Three shapes in a row, joined by pairs of thin arrows for calls and replies. A thin outlined circle is the agent. A pale filled disc is the gateway, which adds the shared-secret header. A larger dashed capsule is this mock sub-agent, labelled fixed rate table. It holds the method names message/send and tasks/get and one sample rate from the table, 1 USD = 0.92 EUR." width="880">
  </picture>
</p>

Demo-only **A2A (Agent-to-Agent)** sub-agent. Serves an agent card at
`/.well-known/agent-card.json` and a JSON-RPC endpoint (`message/send`, `tasks/get`) that
converts amounts between currencies using a **fixed fake rate table**. No real market data.

Built to exercise TrueFoundry Agent Gateway's **Proxy via Gateway** registration mode
(Framework = A2A) for a governance demo: a registered agent calls this sub-agent *through*
the gateway, and the gateway's outbound leg authenticates with a shared-secret header.

This is not an MCP server. It exposes one A2A skill, `convert-fx`, from one Node file with no dependencies. The caller sends JSON-RPC 2.0 over HTTP POST and gets a finished task back in the same response.

## Methods

| Request | Returns |
|---|---|
| `GET /.well-known/agent-card.json` | The agent card: name `fx-rates-subagent`, one skill `convert-fx`, protocol version `0.3.0`, no streaming. `/.well-known/agent.json` returns the same card. |
| `GET /healthz` | `{"ok":true}` |
| `POST` to any path | One JSON-RPC reply, from the methods below. |

| Method | Params | What it does |
|---|---|---|
| `message/send` | `message` with text `parts`, optional `contextId` and `taskId` | Converts, stores a task and returns it. The state is `completed` with one `conversion` artifact, or `failed` with none. Both come back as HTTP 200, not as a JSON-RPC error. |
| `message/stream` | same | Same as `message/send`: one JSON reply, no stream. |
| `tasks/get` | `id` | Returns the stored task. An unknown id returns error `-32001`. |
| `tasks/cancel` | `id` | Always an error. Every task is finished by the time it is stored. |

The message text needs an amount, a currency code, `to`, `in` or `->`, and a second code. `convert 750 USD to EUR` always returns `750 USD = 690.00 EUR (rate 0.9200; DEMO fixed table, not live market data).`

## Rates

The rates are static: seven constants typed into `src/index.js`, each per 1 USD. They are not seeded, not random and never refreshed.

| USD | EUR | GBP | INR | JPY | BRL | CHF |
|---|---|---|---|---|---|---|
| 1 | 0.92 | 0.79 | 83.1 | 149.5 | 5.02 | 0.88 |

Any other pair is one entry divided by another: GBP to INR is 83.1 / 0.79. Between two identical calls only the ids and the timestamp change.

## Run

```
FX_SHARED_SECRET=<secret> PUBLIC_URL=https://<tunnel-host> PORT=4747 node src/index.js
```

- `FX_SHARED_SECRET` — if set, every POST must carry `x-fx-shared-secret: <secret>` (401 otherwise).
- `PUBLIC_URL` — advertised in the agent card's `url`.

`PORT` defaults to 4747. `FX_SECRET_HEADER` renames the header.

Smoke test:

```
curl -s localhost:4747/.well-known/agent-card.json | jq .name
curl -s -X POST localhost:4747/ -H 'content-type: application/json' -H 'x-fx-shared-secret: <secret>' \
  -d '{"jsonrpc":"2.0","id":1,"method":"message/send","params":{"message":{"kind":"message","role":"user","messageId":"m1","parts":[{"kind":"text","text":"convert 750 USD to EUR"}]}}}' | jq .result.status
```

## Demo only

- The rates are made up. Do not read any reply as a market quote.
- Tasks live in memory and are never evicted. A restart clears them.
- Without `FX_SHARED_SECRET`, any POST is accepted. The GET routes never check the secret.
- Each request is logged to stdout with its `x-*` headers. The shared-secret header is logged as `[redacted]`; any other `x-*` header is printed in plain text.
- The amount is not validated. `1.2.3` comes back as `NaN`, in a task marked `completed`.
- Gateway registration and its policies are configured in TrueFoundry and are not in this repo.
