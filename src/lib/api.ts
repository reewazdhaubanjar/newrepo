/* ------------------------------------------------------------------ */
/* Shared types, persistence and API client for zaweerAI              */
/* ------------------------------------------------------------------ */

/**
 * Base URL of the backend API. Empty (default) = same origin, which is how
 * local dev (Vite proxy) and the Vercel deployment work. Set VITE_API_URL at
 * build time when the frontend is hosted separately (e.g. GitHub Pages
 * frontend + Vercel backend).
 */
export const API_BASE: string =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, "") || "";

export type Role = "user" | "assistant";

export interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
}

export interface AiConfig {
  aiConfigured: boolean;
  googleConfigured: boolean;
  model: string;
  provider: "nvidia" | "custom" | "demo";
  mode: "live" | "demo";
}

export interface AuthUser {
  name: string;
  email: string;
  picture: string;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

/* --------------------------- persistence --------------------------- */

const STORAGE_KEY = "zaweer_conversations_v1";

export function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Conversation[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c) => c && typeof c.id === "string" && Array.isArray(c.messages)
    );
  } catch {
    return [];
  }
}

export function saveConversations(convs: Conversation[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(convs));
  } catch {
    /* storage full / unavailable — conversation still works in memory */
  }
}

/* ------------------------------ config ----------------------------- */

export async function fetchConfig(): Promise<AiConfig> {
  const res = await fetch(`${API_BASE}/api/config`);
  if (!res.ok) throw new Error("config unavailable");
  return (await res.json()) as AiConfig;
}

/* ------------------------------- auth ------------------------------ */

export async function fetchMe(): Promise<AuthUser | null> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/me`, { credentials: "include" });
    if (!res.ok) return null;
    const data = (await res.json()) as { user: AuthUser | null };
    return data.user;
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/auth/logout`, { method: "POST", credentials: "include" });
  } catch {
    /* ignore */
  }
}

/* ---------------------------- chat stream -------------------------- */

/**
 * Sends the conversation to the backend and streams the reply back.
 * The server emits SSE events: {type:"meta"|"delta"|"done"|"error"}.
 */
export async function streamChat(
  history: { role: Role; content: string }[],
  opts: {
    signal?: AbortSignal;
    onDelta: (text: string) => void;
    onMode?: (mode: "live" | "demo") => void;
  }
): Promise<void> {
  const res = await fetch(`${API_BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: history }),
    signal: opts.signal,
  });

  if (!res.ok || !res.body) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) detail = body.error;
    } catch {
      /* keep default message */
    }
    throw new Error(detail);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (!payload) continue;
      try {
        const event = JSON.parse(payload) as {
          type?: string;
          text?: string;
          mode?: "live" | "demo";
          error?: string;
        };
        if (event.type === "delta" && event.text) opts.onDelta(event.text);
        if (event.type === "meta" && event.mode) opts.onMode?.(event.mode);
        if (event.type === "error") throw new Error(event.error || "Something went wrong.");
      } catch (err) {
        if (err instanceof SyntaxError) continue;
        throw err;
      }
    }
  }
}
