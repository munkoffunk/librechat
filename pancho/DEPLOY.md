# Pancho LibreChat Deployment

## Status: Config ready, needs Railway login + MongoDB URI

## Architecture
- **LibreChat API** → Railway (from pre-built image)
- **MongoDB** → Railway plugin (MongoDB 8)  
- **Domain** → pancho.humanfornow.ai (Vercel DNS → Railway)
- **Telegram webhook** → Vercel serverless (api/telegram/webhook.js)

## Malcolm: 2 steps needed from you

### Step 1 — Railway account (5 min)
1. Go to https://railway.app → Sign in with GitHub (munkoffunk)
2. Create a new project → "Deploy a service from Docker image"
3. Use image: `registry.librechat.ai/librechat-ai/librechat-dev-api:latest`
4. Add a MongoDB plugin to the same project (Railway dashboard → + New → Database → MongoDB)
5. Run `railway login` in a terminal — it opens a browser
6. Tell Pancho "Railway done" and I'll handle the rest via CLI

### Step 2 — API keys (whenever)
Add these as Railway environment variables (or tell Pancho and I'll add them):
- `ANTHROPIC_API_KEY` — from console.anthropic.com
- `GOOGLE_API_KEY` — from aistudio.google.com  
- `XAI_API_KEY` — from console.x.ai

**OpenAI key already found and loaded.**

## What's already done
- [x] Fork: https://github.com/munkoffunk/librechat (v0.8.9, branch pancho/main)
- [x] librechat.yaml — owner-only auth, Pancho branding, OpenAI/Anthropic/Gemini/xAI endpoints
- [x] .env — JWT secrets generated, OpenAI key loaded, placeholders for others
- [x] railway.json — Railway deployment config
- [x] api/telegram/webhook.js — Vercel webhook adapter (ready, NOT yet activated)
- [x] vercel.json — Vercel function config

## C1-C7 Checklist (against v0.8.9)

| ID | Requirement | Disposition | Notes |
|----|-------------|-------------|-------|
| C1 | Owner access + MFA | Configure | ALLOW_REGISTRATION=false set; MFA via LibreChat Settings after first login |
| C2 | Projects + context | Already working | Native in v0.8.9 |
| C3 | Providers (OpenAI/Claude/Gemini/xAI) | Configure | OpenAI key ready; others pending API keys |
| C4 | Files + import | Already working | Native uploads/export in v0.8.9 |
| C5 | Pancho agents + MCP | Gap to build | Needs MCP server endpoint after LibreChat is running |
| C6 | Hosting + persistence | Configure | Railway + MongoDB |
| C7 | Mobile + branding | Configure | appTitle=Pancho in librechat.yaml |

## G1-G5 Checklist

| ID | Gap | Status |
|----|-----|--------|
| G1 | Lightweight project tasks | Deferred — verify native projects first |
| G2 | Project summary home | Deferred — verify native sidebar first |
| G3 | Telegram bot bridge | Webhook adapter built, NOT activated |
| G4 | Cross-channel continuity | Deferred until LibreChat is running |
| G5 | Tool action gaps | Deferred until MCP connected |

## Env vars to set in Railway (after login)

```
NODE_ENV=production
PORT=3080
HOST=0.0.0.0
DOMAIN_CLIENT=https://pancho.humanfornow.ai
DOMAIN_SERVER=https://pancho.humanfornow.ai
ALLOW_REGISTRATION=false
ALLOW_SOCIAL_LOGIN=false
ALLOW_SOCIAL_REGISTRATION=false
LIBRECHAT_ADMIN_EMAIL=mgrahamiv@gmail.com
# JWT secrets: copy from local .env (already generated)
# MONGO_URI: copy from Railway MongoDB plugin
# OPENAI_API_KEY: already loaded
```

## DNS record to add (after Railway URL is known)
In Vercel DNS for humanfornow.ai:
```
pancho    CNAME    [app-name].up.railway.app
```

## Telegram webhook (NOT yet activated)
When LibreChat is confirmed running:
1. Deploy this repo to Vercel (Telegram webhook only uses api/telegram/webhook.js)
2. Set env vars on Vercel: TELEGRAM_ALLOWED_CHAT_ID, TELEGRAM_WEBHOOK_SECRET, LIBRECHAT_API_URL, LIBRECHAT_INTERNAL_SECRET
3. Run setWebhook via Telegram API pointing to https://pancho.humanfornow.ai/api/telegram/webhook
   OR the Vercel URL depending on routing decision
4. Test from Telegram before cutting over from OpenClaw
