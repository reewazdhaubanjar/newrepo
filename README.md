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
# Option A (preferred): NVIDIA NIM — integrate.api.nvidia.com
NVIDIA_API_KEY=nvapi-...
NVIDIA_MODEL=thinkingmachines/inkling-2-small

# Option B (fallback): any OpenAI-compatible API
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

`API_URL` / `API_KEY` (and `NVIDIA_KEY`) spellings are also accepted. When
`NVIDIA_API_KEY` is set it takes precedence and streams from
`https://integrate.api.nvidia.com/v1` with `reasoning_effort: "high"`
(the model's internal reasoning tokens are not shown — only the final
answer streams into the chat).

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
api/
  index.js                Vercel serverless entry (re-exports the Express app)
vercel.json               Vercel build/output settings + /api rewrite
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

## Deploy on Vercel

The repo is ready for Vercel: `vercel.json` builds the Vite app into `dist/`
and rewrites every `/api/*` request to the serverless entry in
`api/index.js`, which re-exports the Express app in `server/index.js`.

1. **Merge PR #2** (or, when importing, select the
   `arena/844c3188-newrepo` branch) so Vercel builds the zaheerAI code.
2. Go to [vercel.com/new](https://vercel.com/new) → **Import** the
   `reewazdhaubanjar/newrepo` repository. Framework preset: **Vite**
   (detected automatically from `vercel.json`).
3. In **Settings → Environment Variables**, add (Production + Preview):
   `NVIDIA_API_KEY` + `NVIDIA_MODEL` (preferred), or `APIURL`/`APIKEY`/
   `AI_MODEL`, plus `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
   `SESSION_SECRET` (long random string), and
   `APP_URL` set to your deployment URL, e.g. `https://zaweer-ai.vercel.app`.
   Never use `VITE_`-prefixed names for secrets — they'd ship to the browser.
4. Click **Deploy**. Frontend and `/api` are served from the same domain —
   no CORS or proxy setup needed.
5. If you use Google sign-in, add
   `https://<your-domain>/api/auth/google/callback` to your OAuth client's
   **Authorized redirect URIs** (and the domain as an Authorized JavaScript
   origin) in Google Cloud Console, then redeploy.

The CLI alternative: `npm i -g vercel` → `vercel` (first deploy) →
`vercel --prod`. Environment variables: `vercel env add APIKEY production`, etc.

## GitHub Pages (frontend only — hybrid setup)

GitHub Pages serves **static files only**: no Node server, no `/api`
routes, no secret environment variables. The full app therefore can't run
on Pages alone — but the frontend can, as long as the backend API lives
somewhere else (the Vercel deployment above works perfectly):

1. Deploy the backend on Vercel first and note its URL
   (e.g. `https://zaweer-ai.vercel.app`).
2. In this repo: **Settings → Secrets and variables → Actions → Variables**
   → add `VITE_API_URL` = your Vercel URL.
3. **Settings → Pages → Source: "GitHub Actions"**.
4. Merge to `main` (or run the workflow manually from the Actions tab).
   `.github/workflows/pages.yml` builds with base path `/newrepo/` and the
   `VITE_API_URL` embedded, then publishes to
   `https://reewazdhaubanjar.github.io/newrepo/`.

Caveats vs. the all-on-Vercel deployment:

- Chat works cross-origin (the API allows any origin), but **Google
  sign-in's session cookie is same-site** — it won't stick between the
  Pages domain and the Vercel API domain. For accounts, use the Vercel URL.
- Without `VITE_API_URL`, a Pages deployment has no backend at all: the
  page loads, but chat requests to `/api/chat` 404. Don't ship it that way.
- Rename the repo? Update `VITE_BASE` in the workflow to `/<new-name>/`.

## Production notes

- Without `APIURL`/`APIKEY` the deployed app runs the labeled demo engine.
- Sessions are stateless HMAC-signed cookies (work across serverless
  instances); logout clears the cookie. For instant revocation or
  multi-device sessions, add a real session store later.
- Long AI streams are bounded by your Vercel plan's function timeout —
  generous on Pro; on Hobby keep answers reasonably sized.

See [`SKILLS.md`](./SKILLS.md) for the design references and Motion patterns
behind the build.
