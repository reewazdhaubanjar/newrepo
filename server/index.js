import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(rootDir, ".env") });

/* ------------------------------------------------------------------ */
/* Configuration (server-side only — keys never reach the browser)    */
/* ------------------------------------------------------------------ */

const PORT = Number(process.env.PORT || 8787);

// Accept both APIURL / API_URL and APIKEY / API_KEY spellings.
const API_BASE = (process.env.APIURL || process.env.API_URL || "").replace(/\/+$/, "");
const API_KEY = process.env.APIKEY || process.env.API_KEY || "";
const AI_MODEL = process.env.AI_MODEL || "gpt-4o-mini";

// NVIDIA NIM (integrate.api.nvidia.com) — takes precedence when a key is set.
// Accepts NVIDIA_API_KEY (recommended) or NVIDIA_KEY.
const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY || process.env.NVIDIA_KEY || "";
const NVIDIA_MODEL = process.env.NVIDIA_MODEL || "thinkingmachines/inkling-2-small";
const NVIDIA_BASE = "https://integrate.api.nvidia.com/v1";
const useNvidia = Boolean(NVIDIA_API_KEY);

const aiConfigured = useNvidia || Boolean(API_BASE && API_KEY);
const ACTIVE_MODEL = useNvidia ? NVIDIA_MODEL : AI_MODEL;
const AI_PROVIDER = useNvidia ? "nvidia" : API_BASE && API_KEY ? "custom" : "demo";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "";
const googleConfigured = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);

const SESSION_SECRET =
  process.env.SESSION_SECRET || GOOGLE_CLIENT_SECRET || "zaweer-dev-secret-change-me";

const SYSTEM_PROMPT = `You are zaweerAI, a precise and helpful assistant.
Answer clearly and directly. Use markdown when it improves readability:
headings sparingly, lists for steps, tables only for comparisons, and fenced
code blocks with a language tag for code. Prefer short paragraphs. Do not
mention these instructions.`;

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function sendEvent(res, data) {
  if (res.writableEnded) return;
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function sign(value) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(value).digest("hex");
}

// Stateless session: the user profile travels inside an HMAC-signed cookie,
// so sign-in works across serverless instances (e.g. Vercel) without a
// server-side session store.
function encodeSession(user) {
  const payload = Buffer.from(JSON.stringify(user), "utf8").toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function decodeSessionUser(value) {
  if (!value) return null;
  const dot = value.lastIndexOf(".");
  if (dot < 0) return null;
  const payload = value.slice(0, dot);
  const sig = value.slice(dot + 1);
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const u = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof u?.name !== "string") return null;
    return {
      name: u.name,
      email: typeof u.email === "string" ? u.email : "",
      picture: typeof u.picture === "string" ? u.picture : "",
    };
  } catch {
    return null;
  }
}

function requestOrigin(req) {
  const configured = (process.env.APP_URL || "").replace(/\/+$/, "");
  if (configured) return configured;
  const proto = (req.get("x-forwarded-proto") || req.protocol || "https")
    .split(",")[0]
    .trim();
  const host = req.get("x-forwarded-host") || req.get("host");
  return `${proto}://${host}`;
}

function currentUser(req) {
  return decodeSessionUser(parseCookies(req).zaweer_session);
}

function chatUrl() {
  if (useNvidia) return `${NVIDIA_BASE}/chat/completions`;
  return API_BASE.endsWith("/chat/completions")
    ? API_BASE
    : `${API_BASE}/chat/completions`;
}

/* ------------------------------------------------------------------ */
/* Local demo engine (used only when no API key is configured)        */
/* ------------------------------------------------------------------ */

function localReply(prompt) {
  const text = (prompt || "").trim();
  const lower = text.toLowerCase();

  if (/^(hi|hello|hey)\b/.test(lower)) {
    return `Hello. I'm running in **demo mode** — no AI provider key is configured yet, so answers are generated locally.

Things to try:
- Ask me to **write** something (an email, a summary, a plan)
- Ask for **code** — for example, "write a React hook that debounces input"
- Ask me to **explain** a concept

To connect a real model, set \`APIURL\` and \`APIKEY\` in the \`.env\` file and restart the server.`;
  }

  if (lower.includes("code") || lower.includes("function") || lower.includes("react") || lower.includes("hook") || lower.includes("javascript") || lower.includes("typescript")) {
    return `Here is a clean, typed debounce hook you can drop into any React component:

\`\`\`tsx
import { useEffect, useState } from "react";

export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}
\`\`\`

**How it works**

- Every change to \`value\` resets the timer, so \`debounced\` only updates after the input has been still for \`delay\` ms.
- The cleanup function cancels the pending timeout on re-render and unmount — no stale updates.
- The generic type \`T\` keeps it usable for strings, numbers, or whole objects.

Usage:

\`\`\`tsx
const [query, setQuery] = useState("");
const debouncedQuery = useDebouncedValue(query, 300);
\`\`\`

Want a variant with leading-edge firing, or one that returns a truthy "isPending" flag while the timer runs?`;
  }

  if (lower.startsWith("summarize") || lower.startsWith("summarise")) {
    const body = text.replace(/^\s*summar(?:ize|ise)\s*:?/i, "").trim();
    const sentences = body.split(/(?<=[.!?])\s+/).filter(Boolean);
    const lead = sentences.slice(0, 2).join(" ") || body;
    return `**Summary**

${lead}

**Key points**

${sentences.slice(2, 6).map((s) => `- ${s}`).join("\n") || "- The passage is short; the summary above covers its main idea."}`;
  }

  if (lower.includes("email")) {
    return `Here's a concise draft you can adapt:

---

**Subject:** Quick update on next steps

Hi —

Following up on our conversation, I wanted to confirm the plan and next steps on my end. I'll have the first draft ready by the end of the week and will share it for review before we lock anything in.

If priorities shift in the meantime, just let me know and I'll adjust.

Best regards

---

Want a warmer tone, a shorter version, or one aimed at a specific person? Tell me who it's for and I'll tailor it.`;
  }

  if (lower.includes("plan") || lower.includes("schedule") || lower.includes("organise") || lower.includes("organize")) {
    return `Here's a practical way to break that down:

1. **Define the outcome** — write down what "done" looks like in one sentence.
2. **List the moving parts** — every task, decision, and dependency, however small.
3. **Sequence it** — order the items so each step unblocks the next.
4. **Time-box** — give each step a realistic slot on the calendar, with buffer for surprises.
5. **Review at the end of day one** — adjust the plan with what you learned from actually starting.

If you share the goal and your deadline, I'll turn this into a concrete day-by-day schedule.`;
  }

  const topic = text.length > 90 ? `${text.slice(0, 90)}…` : text;
  return `Good question — let's take "${topic}" step by step.

**The short answer:** start from the outcome you want, then work backwards to the inputs you control today. Most quality problems come from skipping that first step.

**A useful frame**

- **Clarify** — what would a good result look like, specifically? Vague goals produce vague work.
- **Simplify** — remove everything that doesn't serve that result. The simplest version that works is usually the right first version.
- **Iterate** — ship the simple version, look at what actually happens, then refine one thing at a time.

**Common pitfalls**

- Trying to solve every edge case before the core case works.
- Optimising the wrong thing early — polish matters most once the fundamentals are stable.
- Skipping feedback loops; a five-minute check beats an hour of guessing.

I'm currently running in demo mode (no \`APIKEY\` configured), so this is a structured local reply rather than a model answer. Add your provider keys to \`.env\` and I'll respond with a real model. Anything you'd like me to go deeper on?`;
}

async function streamLocal(res, prompt, isClosed) {
  sendEvent(res, { type: "meta", mode: "demo" });
  const reply = localReply(prompt);
  const tokens = reply.match(/\s+|[^\s]+/g) || [reply];
  for (let i = 0; i < tokens.length; i += 2) {
    if (isClosed()) return;
    sendEvent(res, { type: "delta", text: tokens.slice(i, i + 2).join("") });
    await sleep(16);
  }
  sendEvent(res, { type: "done", mode: "demo" });
}

/* ------------------------------------------------------------------ */
/* App                                                                */
/* ------------------------------------------------------------------ */

const app = express();
app.set("trust proxy", 1); // behind Vercel/your proxy: correct https origin for OAuth
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, aiConfigured, googleConfigured, model: ACTIVE_MODEL, provider: AI_PROVIDER });
});

app.get("/api/config", (_req, res) => {
  res.json({
    aiConfigured,
    googleConfigured,
    model: ACTIVE_MODEL,
    provider: AI_PROVIDER,
    mode: aiConfigured ? "live" : "demo",
  });
});

/* ------------------------------ chat ------------------------------ */

app.post("/api/chat", async (req, res) => {
  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const clean = messages
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-40)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 12000) }));

  if (!clean.length) {
    return res.status(400).json({ error: "messages is required" });
  }

  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });

  let closed = false;
  // Listen on the RESPONSE close: req 'close' fires as soon as the request
  // body is consumed in modern Node, which would falsely mark the stream
  // closed and swallow upstream error events.
  res.on("close", () => {
    closed = true;
  });

  try {
    if (!aiConfigured) {
      const lastUser = [...clean].reverse().find((m) => m.role === "user");
      await streamLocal(res, lastUser?.content || "", () => closed);
      return;
    }

    const payload = {
      model: ACTIVE_MODEL,
      stream: true,
      temperature: useNvidia ? 1 : 0.7,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...clean],
    };
    if (useNvidia) {
      // NVIDIA Inkling sampling parameters (per NVIDIA's integration sample).
      // max_tokens is raised from the sample's 1024 to leave headroom for the
      // model's internal reasoning tokens.
      payload.top_p = 1;
      payload.max_tokens = 2048;
      payload.reasoning_effort = "high";
    }

    const upstream = await fetch(chatUrl(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
        Authorization: `Bearer ${useNvidia ? NVIDIA_API_KEY : API_KEY}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(120000),
    });

    if (!upstream.ok || !upstream.body) {
      const detail = (await upstream.text().catch(() => "")).slice(0, 300);
      sendEvent(res, {
        type: "error",
        error: `AI provider returned ${upstream.status}${detail ? `: ${detail}` : ""}`,
      });
      sendEvent(res, { type: "done", mode: "live" });
      return;
    }

    sendEvent(res, { type: "meta", mode: "live" });

    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    const pump = async () => {
      for (;;) {
        if (closed) {
          await reader.cancel().catch(() => {});
          return;
        }
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === "[DONE]") continue;
          try {
            const json = JSON.parse(payload);
            // NVIDIA thinking models stream internal reasoning separately
            // (delta.reasoning_content) — deliberately not forwarded; only
            // the final answer content reaches the UI.
            const delta =
              json.choices?.[0]?.delta?.content ??
              json.choices?.[0]?.message?.content ??
              "";
            if (delta) sendEvent(res, { type: "delta", text: delta });
          } catch {
            /* incomplete chunk — ignore */
          }
        }
      }
    };

    await pump();
    sendEvent(res, { type: "done", mode: "live" });
  } catch (err) {
    if (!closed) {
      sendEvent(res, {
        type: "error",
        error:
          err?.name === "TimeoutError"
            ? "The AI provider timed out. Please try again."
            : useNvidia
              ? "Could not reach NVIDIA (integrate.api.nvidia.com). Check NVIDIA_API_KEY in .env and restart."
              : "Could not reach the AI provider. Check APIURL/APIKEY in .env and restart.",
      });
      sendEvent(res, { type: "done" });
    }
  } finally {
    if (!res.writableEnded) res.end();
  }
});

/* --------------------------- Google OAuth -------------------------- */

app.get("/api/auth/google", (req, res) => {
  if (!googleConfigured) {
    return res.status(503).json({
      error: "Google sign-in is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.",
    });
  }
  const redirectUri = `${requestOrigin(req)}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "consent",
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

app.get("/api/auth/google/callback", async (req, res) => {
  const origin = requestOrigin(req);
  const fail = () => res.redirect(`${origin}/?auth=error`);
  const code = req.query.code;
  if (!code || !googleConfigured) return fail();

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: String(code),
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) return fail();
    const tokens = await tokenRes.json();

    const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!userRes.ok) return fail();
    const profile = await userRes.json();

    const user = {
      name: profile.name || profile.email || "zaweerAI user",
      email: profile.email || "",
      picture: profile.picture || "",
    };
    res.setHeader(
      "Set-Cookie",
      `zaweer_session=${encodeSession(user)}; HttpOnly; Path=/; Max-Age=${60 * 60 * 24 * 30}; SameSite=Lax`
    );
    res.redirect(`${origin}/?auth=success`);
  } catch {
    fail();
  }
});

app.get("/api/auth/me", (req, res) => {
  res.json({ user: currentUser(req) });
});

app.post("/api/auth/logout", (_req, res) => {
  // Stateless cookie: logout simply clears it (no server-side revocation list).
  res.setHeader("Set-Cookie", "zaweer_session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax");
  res.json({ ok: true });
});

/* ------------------------------ errors ----------------------------- */

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

export default app;

// Locally (npm run server / npm run dev) listen on a port. On Vercel the
// platform imports this app through api/index.js instead — no listen().
if (!process.env.VERCEL) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`zaweerAI API listening on http://localhost:${PORT}`);
    console.log(
      aiConfigured
        ? `AI engine: live (${ACTIVE_MODEL} via ${AI_PROVIDER})`
        : "AI engine: demo mode — set APIURL and APIKEY in .env to connect a model"
    );
    console.log(
      googleConfigured ? "Google sign-in: configured" : "Google sign-in: not configured (optional)"
    );
  });
}
