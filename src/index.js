#!/usr/bin/env node
// DEMO ONLY. Fixed fake FX table, in-memory task store, no real market data.
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";

const PORT = Number(process.env.PORT ?? 4747);
const PUBLIC_URL = process.env.PUBLIC_URL ?? `http://localhost:${PORT}`;
const SHARED_SECRET = process.env.FX_SHARED_SECRET ?? "";
const SECRET_HEADER = (process.env.FX_SECRET_HEADER ?? "x-fx-shared-secret").toLowerCase();

const RATES_USD = { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.1, JPY: 149.5, BRL: 5.02, CHF: 0.88 };
const tasks = new Map();

const agentCard = {
  name: "fx-rates-subagent",
  description: "DEMO ONLY: converts an amount between currencies using a fixed fake rate table. No real market data.",
  url: PUBLIC_URL,
  version: "1.0.0",
  protocolVersion: "0.3.0",
  capabilities: { streaming: false, pushNotifications: false, stateTransitionHistory: false },
  defaultInputModes: ["text/plain"],
  defaultOutputModes: ["text/plain"],
  skills: [{
    id: "convert-fx",
    name: "Convert FX",
    description: "Convert an amount between two currencies, e.g. 'convert 750 USD to EUR'.",
    tags: ["fx", "treasury", "demo"],
    examples: ["convert 750 USD to EUR", "how much is 1000 GBP in INR"],
  }],
};

function convert(text) {
  const m = /([\d.,]+)\s*([A-Za-z]{3})\s*(?:to|in|->)\s*([A-Za-z]{3})/.exec(text ?? "");
  if (!m) return { ok: false, text: "Could not parse. Say e.g. 'convert 750 USD to EUR'. Supported: " + Object.keys(RATES_USD).join(", ") };
  const amt = Number(m[1].replace(/,/g, ""));
  const from = m[2].toUpperCase(), to = m[3].toUpperCase();
  if (!(from in RATES_USD) || !(to in RATES_USD)) return { ok: false, text: `Unsupported currency. Supported: ${Object.keys(RATES_USD).join(", ")}` };
  const rate = RATES_USD[to] / RATES_USD[from];
  const out = amt * rate;
  return { ok: true, text: `${amt} ${from} = ${out.toFixed(2)} ${to} (rate ${rate.toFixed(4)}; DEMO fixed table, not live market data).` };
}

function textOf(message) {
  return (message?.parts ?? []).filter(p => p.kind === "text" || p.type === "text").map(p => p.text).join(" ");
}

function jsonrpcResult(id, result) { return { jsonrpc: "2.0", id, result }; }
function jsonrpcError(id, code, message) { return { jsonrpc: "2.0", id, error: { code, message } }; }

function send(res, status, body, extra = {}) {
  res.writeHead(status, { "content-type": "application/json", ...extra });
  res.end(JSON.stringify(body));
}

function handleRpc(req) {
  const { id, method, params } = req;
  if (method === "message/send" || method === "message/stream") {
    const msg = params?.message;
    const contextId = msg?.contextId ?? randomUUID();
    const taskId = msg?.taskId ?? randomUUID();
    const r = convert(textOf(msg));
    const reply = { kind: "message", role: "agent", messageId: randomUUID(), contextId, taskId, parts: [{ kind: "text", text: r.text }] };
    const task = {
      kind: "task", id: taskId, contextId,
      status: { state: r.ok ? "completed" : "failed", message: reply, timestamp: new Date().toISOString() },
      history: [msg, reply].filter(Boolean),
      artifacts: r.ok ? [{ artifactId: randomUUID(), name: "conversion", parts: [{ kind: "text", text: r.text }] }] : [],
    };
    tasks.set(taskId, task);
    return jsonrpcResult(id, task);
  }
  if (method === "tasks/get") {
    const t = tasks.get(params?.id);
    return t ? jsonrpcResult(id, t) : jsonrpcError(id, -32001, "Task not found");
  }
  if (method === "tasks/cancel") {
    const t = tasks.get(params?.id);
    if (!t) return jsonrpcError(id, -32001, "Task not found");
    return jsonrpcError(id, -32002, "Task cannot be canceled (already terminal)");
  }
  return jsonrpcError(id, -32601, `Method not found: ${method}`);
}

const server = createServer((req, res) => {
  const url = new URL(req.url, PUBLIC_URL);
  const stamp = new Date().toISOString();
  const authPresent = SECRET_HEADER in req.headers;
  const shown = Object.keys(req.headers)
    .filter((h) => /^x-|^authorization$|^accept$/.test(h))
    .map((h) => `${h}=${h === SECRET_HEADER ? "[redacted]" : h === "authorization" ? String(req.headers[h]).slice(0, 14) + "…" : req.headers[h]}`)
    .join(",");
  console.log(`${stamp} ${req.method} ${url.pathname} auth-header=${authPresent} ua=${req.headers["user-agent"] ?? "-"} hdrs=[${shown}]`);

  if (req.method === "GET" && (url.pathname === "/.well-known/agent-card.json" || url.pathname === "/.well-known/agent.json")) {
    return send(res, 200, agentCard);
  }
  if (req.method === "GET" && url.pathname === "/healthz") return send(res, 200, { ok: true });

  if (req.method === "POST") {
    if (SHARED_SECRET && req.headers[SECRET_HEADER] !== SHARED_SECRET) {
      console.log(`${stamp}   -> 401 (missing/invalid ${SECRET_HEADER})`);
      return send(res, 401, jsonrpcError(null, -32000, `Unauthorized: missing or invalid ${SECRET_HEADER} header`));
    }
    let body = "";
    req.on("data", c => (body += c));
    req.on("end", () => {
      let parsed;
      try { parsed = JSON.parse(body); } catch { return send(res, 400, jsonrpcError(null, -32700, "Parse error")); }
      console.log(`${stamp}   rpc ${parsed.method} text="${textOf(parsed.params?.message)}"`);
      return send(res, 200, handleRpc(parsed));
    });
    return;
  }
  send(res, 404, { error: "not found" });
});

server.listen(PORT, () => {
  console.log(`mock-fx-rates-subagent listening on :${PORT} public=${PUBLIC_URL} secret=${SHARED_SECRET ? "REQUIRED (" + SECRET_HEADER + ")" : "OFF"}`);
});
