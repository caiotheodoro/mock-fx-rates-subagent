# mock-fx-rates-subagent

Demo-only **A2A (Agent-to-Agent)** sub-agent. Serves an agent card at
`/.well-known/agent-card.json` and a JSON-RPC endpoint (`message/send`, `tasks/get`) that
converts amounts between currencies using a **fixed fake rate table**. No real market data.

Built to exercise TrueFoundry Agent Gateway's **Proxy via Gateway** registration mode
(Framework = A2A) for a governance demo: a registered agent calls this sub-agent *through*
the gateway, and the gateway's outbound leg authenticates with a shared-secret header.

## Run

```
FX_SHARED_SECRET=<secret> PUBLIC_URL=https://<tunnel-host> PORT=4747 node src/index.js
```

- `FX_SHARED_SECRET` — if set, every POST must carry `x-fx-shared-secret: <secret>` (401 otherwise).
- `PUBLIC_URL` — advertised in the agent card's `url`.

Smoke test:

```
curl -s localhost:4747/.well-known/agent-card.json | jq .name
curl -s -X POST localhost:4747/ -H 'content-type: application/json' -H 'x-fx-shared-secret: <secret>' \
  -d '{"jsonrpc":"2.0","id":1,"method":"message/send","params":{"message":{"kind":"message","role":"user","messageId":"m1","parts":[{"kind":"text","text":"convert 750 USD to EUR"}]}}}' | jq .result.status
```
