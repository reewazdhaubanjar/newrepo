# zaweerAI

**Think clearly. Create freely.**

A focused AI workspace — an editorial landing page and a full chat
application with streaming answers, markdown + code rendering, searchable
conversation history, and Google sign-in. Built with React, Tailwind CSS,
Framer Motion and a small Node backend that keeps your API keys private.

![stack](https://img.shields.io/badge/React-18-20232a) ![Tailwind](https://img.shields.io/badge/Tailwind%20CSS-v4-20232a) ![Node](https://img.shields.io/badge/Node-Express-20232a)

## Quick start (PowerShell)

Requires [Node.js](https://nodejs.org) 18+.

From the repo root:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\dev.ps1
```

That one command:

1. Creates `.env` from `.env.example` if it doesn't exist
2. Runs `npm install` if dependencies are missing
3. Starts the backend (`http://localhost:8787`) and web app (`http://localhost:5173`)

Prefer npm directly? `npm install` then `npm run dev` (starts both servers).

## Configuration (`.env`)

Copy `.env.example` to `.env` and fill in your keys. `.env` is git-ignored —
never commit real keys. The keys are read **only by the Node backend**;
they never reach the browser.

```ini
# Any OpenAI-compatible API
APIURL=https://api.openai.com/v1
APIKEY=sk-...
AI_MODEL=gpt-4o-mini

# Optional — enables "Sign in with Google"
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# Optional — signs the session cookie (use a long random string in prod)
SESSION_SECRET=
PORT=8787
```

`API_URL` / `API_KEY` spellings are also accepted.

- **No key yet?** The app runs a built-in demo engine so every feature works
  (the header shows "Demo engine"). Add keys and restart for real responses.
- **Google OAuth:** create credentials in
  [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
  and register the redirect URI `http://localhost:5173/api/auth/google/callback`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Backend + frontend together (concurrently) |
| `npm run client` | Vite dev server only (port 5173) |
| `npm run server` | Node API only (port 8787) |
| `npm run build` | Typecheck + production build |
| `npm run preview` | Preview the production build |

## Architecture

```
src/
  App.tsx                 view switching (landing ↔ chat), auth state
  components/
    Landing.tsx           editorial homepage (hero prompt, features, FAQ)
    ChatApp.tsx           chat workspace: streaming, messages, engine modal
    Sidebar.tsx           history + search, account, engine status
    Composer.tsx          message input (Enter to send, stop while streaming)
    Markdown.tsx          GFM rendering + syntax-highlighted code + copy
    AuthModal.tsx         shown only when Google keys aren't configured
    Logo.tsx              zaweerAI brand mark
  lib/
    api.ts                types, localStorage persistence, SSE chat client
server/
  index.js                Express: /api/chat (SSE streaming), /api/auth/*, /api/health
scripts/
  dev.ps1                 one-command PowerShell setup + run
.env.example              configuration template (copy to .env)
```

### How streaming works

`POST /api/chat` accepts `{ messages }` and responds with server-sent events
(`data: {"type":"delta","text":"…"}`). When a real key is configured the
backend proxies your provider's stream; otherwise it streams from a local
demo engine. The client renders markdown incrementally as tokens arrive,
supports **stop** (AbortController), **copy** and **regenerate** per answer.

### Design system

Deep charcoal `#111214` / panel `#191A1D` / off-white `#F5F5F5` / muted
`#92949A`, one muted violet accent (`#7C6CFF`), hairline borders, Inter
variable font, small radii, medium weights. Motion is used sparingly —
view transitions, sidebar, message entrances — nothing decorative.

## Production notes

- Serve the built frontend behind the backend (or any static host) and keep
  `/api` proxied to `server/index.js` so keys stay server-side.
- Set a strong `SESSION_SECRET`, terminate TLS, and register your real
  domain as the Google OAuth redirect URI.
- Sessions are in-memory in this starter; swap `server/index.js`'s session
  map for Redis/DB for multi-instance deployments.

See [`SKILLS.md`](./SKILLS.md) for the design references and Motion patterns
behind the build.
