---
title: API quickstart and AI agent setup
description: Create a HypeProxies API key, manage your ISP proxies from code or an AI agent, and see which endpoints work on any account versus approved reseller accounts.
order: 1
last_updated: 2026-12-01
---

You can use the HypeProxies API on **any account** to pull your proxy lists, update IP whitelists, change proxy passwords, replace IPs, and check bandwidth usage. You do **not** need to apply as a reseller to use the API for your own proxies.

## What you can do with an API key

| Account type | What the API lets you do |
|---|---|
| **Any HypeProxies account** | List your proxy services, export proxy lists, add or remove whitelisted IPs, change proxy passwords, replace IPs, and read usage stats and top domains. |
| **Approved reseller account** | Everything above, plus wholesale prices and stock checks, wallet orders, instant customer packs (`POST /v1/reseller/packs`), customer sub-users, and signed webhooks. |

> **Note:** Want to buy wholesale `/24` subnets and sell proxies to your own customers automatically? Apply on the **Reseller** tab in the dashboard, then see the full [API reference](/api/reseller/).

## Step 1: Create an API key

1. Sign in to the dashboard at [app.hypeproxies.com](https://app.hypeproxies.com).
2. Open **API keys** in the left sidebar (or go straight to [app.hypeproxies.com/api-keys](https://app.hypeproxies.com/api-keys)).
3. Click **Create key**.
4. Give the key a clear name, such as `Scraper server` or `Claude agent (read-only)`.
5. Choose **Permissions**. The form starts on **Read & write (full access)**, so change it if you don't need writes:
   - **Read-only** if your script or AI agent only reads proxy lists, whitelists, and usage stats.
   - **Read & write (full access)** if it needs to update IP whitelists, change passwords, replace IPs, or place reseller orders.
6. Choose an **Expiry** (**30 days**, **90 days**, **1 year**, or **Never**). Optionally, add your server's IP or range to the **IP allowlist**, for example `203.0.113.10` or `203.0.113.0/24`. Leave it empty to allow any IP.
7. Click **Create**, copy the key, and store it in a password manager or secret store. Click **Done** once it is saved.

> **Warning:** Your full API key is shown only once. Never commit it to Git or put it in browser-side code. A **Read & write** key on an approved reseller account can spend your workspace wallet.

## Step 2: Make your first API request

Every API request goes to `https://app.hypeproxies.com/api` and uses the `ApiKey` authentication header:

```text
Authorization: ApiKey YOUR_API_KEY
```

> **Note:** Use `Authorization: ApiKey <key>`, not `Bearer`. `Bearer` is for dashboard sign-ins, and an API key sent with it gets `401 Unauthorized`.

1. Save your key in an environment variable:

   ```bash
   export HYPEPROXIES_API_KEY="sk-live00000000_replace_me"
   ```

2. Run a read-only test call to list your proxy services:

   ```bash
   curl https://app.hypeproxies.com/api/v1/service/proxy \
     -H "Authorization: ApiKey $HYPEPROXIES_API_KEY"
   ```

3. You should get HTTP `200` and a JSON list of your proxy services, or `[]` if you have no proxy plan yet. Each service's `id` is the `instance_id` used in the examples below.

> **Warning:** The service list and the proxy list include your proxy passwords. Don't paste the raw output into chats, tickets, or logs.

## Common tasks in curl, Python, and Node.js

### Export your proxy list

Replace `<INSTANCE_ID>` with a service `id` from `GET /v1/service/proxy`:

```bash
curl "https://app.hypeproxies.com/api/v1/service/proxy/<INSTANCE_ID>/list" \
  -H "Authorization: ApiKey $HYPEPROXIES_API_KEY"
```

### Whitelist a server IP (Python)

```python
import os
import requests

API_KEY = os.environ["HYPEPROXIES_API_KEY"]
INSTANCE_ID = "00000000-0000-0000-0000-000000000000"

response = requests.post(
    f"https://app.hypeproxies.com/api/v1/service/proxy/{INSTANCE_ID}/whitelists",
    headers={"Authorization": f"ApiKey {API_KEY}"},
    json={"ips": ["203.0.113.10"]},
    timeout=15,
)
response.raise_for_status()
print(response.json())
```

### Check bandwidth usage totals (Node.js 18+)

```js
const apiKey = process.env.HYPEPROXIES_API_KEY;
const instanceId = "00000000-0000-0000-0000-000000000000";

const res = await fetch(
  `https://app.hypeproxies.com/api/v1/service/proxy/${instanceId}/usage-rollup`,
  { headers: { Authorization: `ApiKey ${apiKey}` } },
);
if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
console.log(await res.json());
```

### Other proxy endpoints you can call

| Goal | Method and path | Permission needed |
|---|---|---|
| List proxy services | `GET /v1/service/proxy` | Read-only |
| Get one proxy service | `GET /v1/service/proxy/{instance_id}/` | Read-only |
| Export the proxy list | `GET /v1/service/proxy/{instance_id}/list` | Read-only |
| List whitelisted IPs | `GET /v1/service/proxy/{instance_id}/whitelists` | Read-only |
| Add whitelisted IPs | `POST /v1/service/proxy/{instance_id}/whitelists` | Read & write |
| Remove a whitelisted IP | `DELETE /v1/service/proxy/{instance_id}/whitelists/{ip}` | Read & write |
| Change the proxy password | `PUT /v1/service/proxy/{instance_id}/credentials` | Read & write |
| Replace blocked IPs | `POST /v1/service/proxy/{instance_id}/replace` | Read & write |
| See past IP replacements | `GET /v1/service/proxy/{instance_id}/replacements` | Read-only |
| Check usage stats and top domains | `GET /v1/service/proxy/{instance_id}/stats` and `/domains` | Read-only |

Full request and response schemas are in the interactive [API reference](/api/reseller/) and the machine-readable [OpenAPI JSON](/api/reseller/openapi.json).

## Connect an AI agent (Claude, Cursor, Codex, or custom bots)

AI coding assistants and autonomous agents can work with HypeProxies using an API key and our OpenAPI spec.

### Recommended setup for AI agents

1. Create a **separate API key** just for the agent. Never share your main production key.
2. Choose **Read-only** if the agent only needs to read proxy lists or watch bandwidth. Use **Read & write** only when it must whitelist IPs, change passwords, replace IPs, or place reseller orders.
3. Set an **Expiry** (for example **90 days**) and add your runner's IP to the **IP allowlist** when you can.
4. Give the agent the key as the environment variable `HYPEPROXIES_API_KEY`. Never paste the raw key into a chat prompt or a source file.

### Instructions to give your AI agent

Paste this into your agent's system prompt, `AGENTS.md`, or tool instructions:

```text
You have access to the HypeProxies API through the environment variable HYPEPROXIES_API_KEY.
- Base URL: https://app.hypeproxies.com/api
- Auth header: Authorization: ApiKey $HYPEPROXIES_API_KEY (never Bearer)
- OpenAPI spec: https://docs.hypeproxies.com/api/reseller/openapi.json
- Docs index for agents: https://docs.hypeproxies.com/llms.txt
- Safe read check: GET /v1/service/proxy
- Rules: Never print or log HYPEPROXIES_API_KEY or proxy passwords (GET /v1/service/proxy and /list return them). Send a new UUID Idempotency-Key header on every POST /v1/reseller/orders and POST /v1/reseller/packs. Ask before any action that spends wallet balance or replaces IPs.
```

Agents that read docs can start from [llms.txt](/llms.txt), a short index of these docs, or load [llms-full.txt](/llms-full.txt): every guide and every API operation in one file.

> **Note:** Any agent that reads OpenAPI specs can fetch `https://docs.hypeproxies.com/api/reseller/openapi.json` to find exact request fields, error codes, and how to verify webhook signatures.

## Security best practices

- **Use one key per app or agent**, so you can see its request logs (open the key, then **Logs**) and rotate or delete it without breaking anything else.
- **Rotate a key** with **Rotate key** on its page if it may have leaked: the old secret stops working and you get a new one. Use **Delete key** when nothing needs the key any more.
- **Use IP allowlists** for fixed servers and bots, so a leaked key can't be used from other machines.

## Troubleshooting

| Problem | What to do |
|---|---|
| `401 Unauthorized` | Check that the header starts with `Authorization: ApiKey ` (not `Bearer `) and that the whole key was copied, with no extra spaces or line breaks. |
| `403 This API key is read-only.` | You called a `POST`, `PUT`, `PATCH`, or `DELETE` endpoint with a Read-only key. Create a **Read & write** key if this integration needs to make changes. |
| `403 This API key has expired.` | Open **API keys** in the dashboard and create a new key. |
| `403 This API key isn't permitted from your IP address.` | Add your current outgoing IP to the key's **IP allowlist**, or use a key with no allowlist if your client's IP changes. |
| `403 This workspace is not an approved reseller` on `/v1/reseller/*` | Wholesale ordering, packs, sub-users, and reseller webhooks need an approved reseller workspace. Apply under **Reseller** in the dashboard. |
