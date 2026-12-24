import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Check,
  Code,
  Copy,
  ListChecks,
  PanelLeft,
  PenLine,
  RotateCcw,
  X,
} from "lucide-react";
import {
  fetchConfig,
  loadConversations,
  saveConversations,
  streamChat,
  uid,
  type AiConfig,
  type AuthUser,
  type Conversation,
  type Message,
} from "../lib/api";
import { Composer } from "./Composer";
import { LogoMark } from "./Logo";
import { Markdown } from "./Markdown";
import { Sidebar } from "./Sidebar";

/* ------------------------------------------------------------------ */
/* Suggestions shown on an empty conversation                         */
/* ------------------------------------------------------------------ */

const suggestions = [
  {
    icon: PenLine,
    title: "Write",
    desc: "Draft a follow-up email after a demo",
    prompt: "Write a short, professional follow-up email after a product demo.",
  },
  {
    icon: Code,
    title: "Code",
    desc: "A React hook that debounces an input",
    prompt: "Write a React hook that debounces an input value, with a short explanation.",
  },
  {
    icon: BookOpen,
    title: "Learn",
    desc: "Strong typing in TypeScript, simply",
    prompt: "Explain strong typing in TypeScript to a junior developer, with one short example.",
  },
  {
    icon: ListChecks,
    title: "Plan",
    desc: "A 4-day plan to learn React hooks",
    prompt: "Make a practical 4-day plan for learning React hooks, with one exercise per day.",
  },
];

/* ------------------------------------------------------------------ */
/* Message rows                                                       */
/* ------------------------------------------------------------------ */

function AssistantActions({
  content,
  disabled,
  onRegenerate,
}: {
  content: string;
  disabled: boolean;
  onRegenerate: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="mt-2.5 flex items-center gap-1">
      <button
        type="button"
        onClick={copy}
        className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium text-muted transition-colors hover:bg-panel-2 hover:text-text"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? "Copied" : "Copy"}
      </button>
      <button
        type="button"
        onClick={onRegenerate}
        disabled={disabled}
        className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium text-muted transition-colors hover:bg-panel-2 hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Regenerate
      </button>
    </div>
  );
}

function MessageRow({
  message,
  streaming,
  onRegenerate,
}: {
  message: Message;
  streaming: boolean;
  onRegenerate: () => void;
}) {
  if (message.role === "user") {
    return (
      <motion.div
        className="flex justify-end"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <div className="max-w-[82%] rounded-2xl rounded-br-md bg-panel-3 px-4 py-2.5 sm:max-w-[75%]">
          <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-text">
            {message.content}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="flex gap-3"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <LogoMark className="mt-1 h-6 w-6 shrink-0" />
      <div className="min-w-0 flex-1">
        {message.content ? (
          <Markdown content={message.content} />
        ) : (
          <div className="flex items-center gap-1.5 py-2" aria-label="zaweerAI is thinking">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="h-1.5 w-1.5 animate-pulse rounded-full bg-muted"
                style={{ animationDelay: `${i * 180}ms` }}
              />
            ))}
          </div>
        )}
        {!streaming && message.content && (
          <AssistantActions
            content={message.content}
            disabled={false}
            onRegenerate={onRegenerate}
          />
        )}
        {streaming && message.content && (
          <p className="mt-2 text-[11.5px] text-faint">Generating…</p>
        )}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Engine details modal                                               */
/* ------------------------------------------------------------------ */

function EngineModal({
  open,
  config,
  onClose,
  onSignIn,
}: {
  open: boolean;
  config: AiConfig | null;
  onClose: () => void;
  onSignIn: () => void;
}) {
  const rows: [string, string][] = [
    ["Engine", config ? (config.mode === "live" ? "Connected" : "Demo engine") : "Checking…"],
    [
      "Provider",
      !config
        ? "Checking…"
        : config.provider === "nvidia"
          ? "NVIDIA NIM"
          : config.provider === "custom"
            ? "Custom (OpenAI-compatible)"
            : "Local demo",
    ],
    ["Model", config?.model || "—"],
    ["Google sign-in", config ? (config.googleConfigured ? "Configured" : "Not configured") : "Checking…"],
    ["API key location", "Node backend (.env) — never sent to the browser"],
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Engine details"
            className="w-full max-w-md rounded-2xl border border-line bg-panel p-6 shadow-2xl"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[16px] font-semibold">Engine</h2>
                <p className="mt-1 text-[13px] text-muted">
                  Where answers come from, and how to change it.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-muted transition-colors hover:bg-panel-3 hover:text-text"
                aria-label="Close"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <dl className="mt-5 divide-y divide-line border-y border-line text-[13.5px]">
              {rows.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 py-3">
                  <dt className="shrink-0 text-muted">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>

            {config?.mode !== "live" && (
              <>
                <pre className="mt-5 overflow-x-auto rounded-lg border border-line bg-[#0c0d10] px-4 py-3.5 font-mono text-[12px] leading-relaxed text-text/85">
{`# .env at the repo root, then restart
APIURL=https://api.openai.com/v1
APIKEY=sk-...
AI_MODEL=gpt-4o-mini`}
                </pre>
                <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
                  In PowerShell, <span className="font-mono text-text/85">.\scripts\dev.ps1</span>{" "}
                  creates this file for you on first run if it's missing.
                </p>
              </>
            )}

            <div className="mt-6 flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSignIn();
                }}
                className="flex-1 rounded-lg border border-line px-4 py-2.5 text-[13.5px] font-medium transition-colors hover:border-line-2"
              >
                Sign in with Google
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-lg bg-text px-4 py-2.5 text-[13.5px] font-medium text-ink transition-opacity hover:opacity-90"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Chat workspace                                                     */
/* ------------------------------------------------------------------ */

export function ChatApp({
  user,
  onSignIn,
  onSignOut,
  onHome,
  initialPrompt,
}: {
  user: AuthUser | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onHome: () => void;
  initialPrompt?: string;
}) {
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations());
  const [activeId, setActiveId] = useState<string | null>(() => {
    const loaded = loadConversations();
    return loaded.length ? [...loaded].sort((a, b) => b.updatedAt - a.updatedAt)[0].id : null;
  });
  const [config, setConfig] = useState<AiConfig | null>(null);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [engineOpen, setEngineOpen] = useState(false);
  const [focusNonce, setFocusNonce] = useState(0);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const initialSentRef = useRef(false);

  const active = useMemo(
    () => conversations.find((c) => c.id === activeId) || null,
    [conversations, activeId]
  );
  const messages = active?.messages || [];
  const isEmpty = messages.length === 0;

  /* persistence + config + scrolling */
  useEffect(() => saveConversations(conversations), [conversations]);

  useEffect(() => {
    fetchConfig().then(setConfig).catch(() => setConfig(null));
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, activeId]);

  const stopStreaming = () => abortRef.current?.abort();

  /* ---------------------------- streaming ---------------------------- */

  const runAssistant = async (convId: string, history: Message[]) => {
    const assistantMsg: Message = {
      id: uid(),
      role: "assistant",
      content: "",
      createdAt: Date.now(),
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? { ...c, messages: [...c.messages, assistantMsg], updatedAt: Date.now() }
          : c
      )
    );
    setStreamingId(assistantMsg.id);

    const controller = new AbortController();
    abortRef.current = controller;
    let received = 0;

    try {
      await streamChat(
        history.map((m) => ({ role: m.role, content: m.content })),
        {
          signal: controller.signal,
          onDelta: (text) => {
            received += text.length;
            setConversations((prev) =>
              prev.map((c) =>
                c.id === convId
                  ? {
                      ...c,
                      updatedAt: Date.now(),
                      messages: c.messages.map((m) =>
                        m.id === assistantMsg.id ? { ...m, content: m.content + text } : m
                      ),
                    }
                  : c
              )
            );
          },
          onMode: (mode) =>
            setConfig((prev) => (prev ? { ...prev, mode } : prev)),
        }
      );
    } catch (err) {
      const e = err as Error;
      if (e.name !== "AbortError") {
        setError(e.message || "Something went wrong. Please try again.");
        if (received === 0) {
          setConversations((prev) =>
            prev.map((c) =>
              c.id === convId
                ? { ...c, messages: c.messages.filter((m) => m.id !== assistantMsg.id) }
                : c
            )
          );
        }
      }
    } finally {
      setStreamingId((cur) => (cur === assistantMsg.id ? null : cur));
      if (abortRef.current === controller) abortRef.current = null;
    }
  };

  /* ---------------------------- actions ------------------------------ */

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || streamingId) return;
    setError(null);

    const userMsg: Message = {
      id: uid(),
      role: "user",
      content: trimmed,
      createdAt: Date.now(),
    };

    let convId = activeId;
    let history: Message[];

    if (convId && active) {
      history = [...active.messages, userMsg];
      const isFirst = active.messages.length === 0;
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? {
                ...c,
                title: isFirst ? trimmed.slice(0, 48) : c.title,
                messages: history,
                updatedAt: Date.now(),
              }
            : c
        )
      );
    } else {
      convId = uid();
      history = [userMsg];
      const conv: Conversation = {
        id: convId,
        title: trimmed.slice(0, 48),
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages: history,
      };
      setConversations((prev) => [conv, ...prev]);
      setActiveId(convId);
    }

    void runAssistant(convId, history);
  };

  const handleRegenerate = (assistantMsgId: string) => {
    if (!active || streamingId) return;
    const idx = active.messages.findIndex((m) => m.id === assistantMsgId);
    if (idx < 0) return;
    const truncated = active.messages.slice(0, idx);
    if (!truncated.some((m) => m.role === "user")) return;
    setError(null);
    setConversations((prev) =>
      prev.map((c) => (c.id === active.id ? { ...c, messages: truncated } : c))
    );
    void runAssistant(active.id, truncated);
  };

  const handleNew = () => {
    stopStreaming();
    setActiveId(null);
    setError(null);
    setFocusNonce((n) => n + 1);
  };

  const handleSelect = (id: string) => {
    if (id !== activeId) stopStreaming();
    setActiveId(id);
    setError(null);
    setFocusNonce((n) => n + 1);
  };

  const handleDelete = (id: string) => {
    if (streamingId && activeId === id) stopStreaming();
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (id === activeId) {
        setActiveId(next.length ? [...next].sort((a, b) => b.updatedAt - a.updatedAt)[0].id : null);
      }
      return next;
    });
  };

  /* prompt arriving from the landing page — send once */
  useEffect(() => {
    if (initialPrompt && !initialSentRef.current) {
      initialSentRef.current = true;
      handleSend(initialPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning.";
    if (h < 18) return "Good afternoon.";
    return "Good evening.";
  }, []);

  const sidebarContent = (
    <Sidebar
      conversations={conversations}
      activeId={activeId}
      config={config}
      user={user}
      onHome={onHome}
      onNew={handleNew}
      onSelect={handleSelect}
      onDelete={handleDelete}
      onSignIn={onSignIn}
      onSignOut={onSignOut}
      onEngineInfo={() => setEngineOpen(true)}
      onCloseMobile={() => setMobileOpen(false)}
    />
  );

  return (
    <div className="flex h-dvh overflow-hidden bg-ink text-text">
      {/* desktop sidebar */}
      <motion.aside
        className="hidden shrink-0 overflow-hidden border-r border-line bg-panel lg:block"
        initial={false}
        animate={{ width: desktopOpen ? 272 : 0, opacity: desktopOpen ? 1 : 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <div className="h-full w-[272px]">{sidebarContent}</div>
      </motion.aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[280px] border-r border-line bg-panel lg:hidden"
              initial={{ x: -284 }}
              animate={{ x: 0 }}
              exit={{ x: -284 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* top bar */}
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-3 sm:px-4">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-muted transition-colors hover:bg-panel-2 hover:text-text lg:hidden"
            aria-label="Open sidebar"
          >
            <PanelLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setDesktopOpen((v) => !v)}
            className="hidden rounded-lg p-2 text-muted transition-colors hover:bg-panel-2 hover:text-text lg:block"
            aria-label={desktopOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            <PanelLeft className="h-5 w-5" />
          </button>
          <p className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-text/90">
            {active ? active.title : "New conversation"}
          </p>
          <button
            type="button"
            onClick={() => setEngineOpen(true)}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-[12px] text-muted transition-colors hover:border-line-2 hover:text-text"
            title="Engine details"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${config?.mode === "live" ? "bg-emerald-400" : "bg-amber-400"}`}
            />
            {config ? (config.mode === "live" ? config.model : "Demo engine") : "···"}
          </button>
        </header>

        {/* messages / empty state */}
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
          {isEmpty ? (
            <div className="flex min-h-full items-center justify-center px-4 py-10">
              <div className="w-full max-w-2xl">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                >
                  <h1 className="text-[26px] font-semibold tracking-[-0.02em] md:text-[30px]">
                    {greeting}
                  </h1>
                  <p className="mt-2 text-[15px] text-muted">
                    What would you like to do?
                  </p>
                </motion.div>
                <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
                  {suggestions.map((s, i) => (
                    <motion.button
                      key={s.title}
                      type="button"
                      onClick={() => handleSend(s.prompt)}
                      className="flex items-start gap-3 rounded-xl border border-line bg-panel p-4 text-left transition-colors hover:border-line-2 hover:bg-panel-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.05 + i * 0.05, ease: "easeOut" }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-panel-2">
                        <s.icon className="h-4 w-4 text-text/85" />
                      </span>
                      <span>
                        <span className="block text-[13.5px] font-medium">{s.title}</span>
                        <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">
                          {s.desc}
                        </span>
                      </span>
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
              {messages.map((m) => (
                <MessageRow
                  key={m.id}
                  message={m}
                  streaming={streamingId === m.id}
                  onRegenerate={() => handleRegenerate(m.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* error + composer */}
        <div className="shrink-0 pb-2">
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 pb-3"
              >
                <p className="flex-1 rounded-lg border border-red-400/25 bg-red-400/10 px-3.5 py-2.5 text-[13px] text-red-200">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="rounded-lg p-1.5 text-muted transition-colors hover:bg-panel-2 hover:text-text"
                  aria-label="Dismiss error"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          <Composer
            onSend={handleSend}
            streaming={Boolean(streamingId)}
            onStop={stopStreaming}
            focusKey={`${activeId ?? "new"}-${focusNonce}`}
          />
        </div>
      </div>

      <EngineModal
        open={engineOpen}
        config={config}
        onClose={() => setEngineOpen(false)}
        onSignIn={onSignIn}
      />
    </div>
  );
}
