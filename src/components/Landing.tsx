import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  ChevronDown,
  Code,
  History,
  LogOut,
  Menu,
  MessagesSquare,
  PenLine,
  X,
} from "lucide-react";
import { fetchConfig, type AiConfig, type AuthUser } from "../lib/api";
import { Markdown } from "./Markdown";
import { Wordmark } from "./Logo";

const suggestions = [
  "Explain strong typing in TypeScript with an example",
  "Write a follow-up email after a product demo",
  "Make a 4-day plan to learn React hooks",
  "Draft release notes for a v1.2 launch",
];

const features = [
  {
    icon: MessagesSquare,
    title: "Streaming answers",
    body: "Responses arrive token by token, so you start reading immediately — and can stop, copy, or regenerate any answer.",
    detail: "Server-sent events from your own backend. No spinners, no waiting for a full page.",
  },
  {
    icon: Code,
    title: "Markdown & code, rendered properly",
    body: "Headings, tables, lists and syntax-highlighted code blocks with one-click copy — formatted the way technical writing should be.",
    detail: "GitHub-flavoured markdown with a language-aware highlighter.",
  },
  {
    icon: History,
    title: "A history you can search",
    body: "Every conversation is saved in your browser and searchable from the sidebar. Pick up exactly where you left off.",
    detail: "Stored locally on your device. Nothing leaves your machine except calls to your provider.",
  },
];

const steps = [
  {
    n: "01",
    title: "Ask in your own words",
    body: "Open a conversation and type naturally. zaweerAI keeps the whole thread in context, so follow-ups stay short.",
  },
  {
    n: "02",
    title: "Refine without restarting",
    body: "Copy a passage, regenerate an answer with a better angle, or ask a follow-up. The thread remembers everything.",
  },
  {
    n: "03",
    title: "Ship the work",
    body: "Release notes, plans, explanations, code — formatted and ready to paste into the tools you already use.",
  },
];

const faqs = [
  {
    q: "Which AI model does zaweerAI use?",
    a: "Whichever provider you connect. zaweerAI talks to any OpenAI-compatible API: set APIURL and APIKEY in .env, choose a model with AI_MODEL, and restart. Keys live only in the Node backend — they never reach the browser.",
  },
  {
    q: "What happens before I add an API key?",
    a: "The app runs a built-in demo engine so every screen and interaction still works. The header shows “Demo engine” until a key is configured, after which the same interface streams real model responses.",
  },
  {
    q: "Where are my conversations stored?",
    a: "In your browser's local storage, on your own device. You can search, reopen, or delete them from the sidebar at any time. Clearing browser data removes them permanently.",
  },
  {
    q: "How does Google sign-in work?",
    a: "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env (register http://localhost:5173/api/auth/google/callback as the redirect URI). Sign-in then runs the standard Google OAuth flow and keeps a secure, http-only session cookie.",
  },
];

const previewMarkdown = `## Release notes — v1.2

**Highlights**

- Streaming responses with stop-and-resume control
- Searchable conversation history in the sidebar
- One-click copy for code blocks

\`\`\`ts
const reply = await zaweer.stream(messages, {
  onToken: (token) => append(token),
});
\`\`\``;

function EngineLine({ config }: { config: AiConfig | null }) {
  if (!config) return null;
  return config.mode === "live" ? (
    <p className="mt-3 text-center text-[12.5px] text-muted">
      Connected to <span className="text-text">{config.model}</span> via your backend
    </p>
  ) : (
    <p className="mt-3 text-center text-[12.5px] text-faint">
      Demo engine running — add <span className="font-mono text-muted">APIKEY</span> in{" "}
      <span className="font-mono text-muted">.env</span> to connect a real model
    </p>
  );
}

export function Landing({
  user,
  onSignIn,
  onSignOut,
  onOpenChat,
}: {
  user: AuthUser | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenChat: (prompt?: string) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [config, setConfig] = useState<AiConfig | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    fetchConfig().then(setConfig).catch(() => setConfig(null));
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onOpenChat(prompt.trim() || undefined);
  };

  const navLinks = [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#workflow" },
    { label: "Developers", href: "#developers" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <div className="min-h-screen bg-ink text-text">
      {/* ------------------------------ header ------------------------------ */}
      <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
          <a href="#top" aria-label="zaweerAI home" className="shrink-0">
            <Wordmark />
          </a>

          <nav className="hidden items-center gap-8 md:flex">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-[13.5px] font-medium text-muted transition-colors hover:text-text"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <div className="hidden items-center gap-3 sm:flex">
                <span className="flex items-center gap-2 text-[13px] text-muted">
                  {user.picture ? (
                    <img src={user.picture} alt="" className="h-6 w-6 rounded-full" />
                  ) : null}
                  <span className="max-w-36 truncate text-text">{user.name}</span>
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[12.5px] font-medium text-muted transition-colors hover:border-line-2 hover:text-text"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="hidden rounded-lg px-3 py-1.5 text-[13px] font-medium text-muted transition-colors hover:text-text sm:block"
              >
                Sign in
              </button>
            )}
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onOpenChat()}
              className="rounded-lg bg-text px-3.5 py-2 text-[13px] font-medium text-ink transition-opacity hover:opacity-90"
            >
              Open app
            </motion.button>
            <button
              type="button"
              className="rounded-lg p-2 text-muted hover:bg-panel-2 hover:text-text md:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              className="border-t border-line px-5 py-3 md:hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="block py-2.5 text-[14px] font-medium text-text/85"
                >
                  {l.label}
                </a>
              ))}
              {!user && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onSignIn();
                  }}
                  className="block py-2.5 text-[14px] font-medium text-text/85"
                >
                  Sign in
                </button>
              )}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* -------------------------------- hero ------------------------------- */}
      <section id="top" className="relative overflow-hidden">
        {/* quiet dotted grid, fading out — texture, not decoration for its own sake */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage: "radial-gradient(circle, #26272c 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage: "linear-gradient(to bottom, black 0%, transparent 55%)",
            WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 55%)",
          }}
        />
        <div className="relative mx-auto max-w-3xl px-5 pt-20 pb-16 text-center md:pt-28 md:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-[12px] font-medium text-muted">
              <span
                className={`h-1.5 w-1.5 rounded-full ${config?.mode === "live" ? "bg-emerald-400" : "bg-amber-400"}`}
              />
              {config?.mode === "live" ? `Live · ${config.model}` : "Focused AI workspace"}
            </span>

            <h1 className="mt-7 text-[40px] leading-[1.08] font-semibold tracking-[-0.03em] text-text md:text-[56px]">
              Think clearly.
              <br />
              Create freely.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-[16.5px] leading-relaxed text-muted md:text-[17.5px]">
              zaweerAI is a calm workspace for writing, coding, learning and
              planning — streaming answers, real markdown, and a history you
              can search. No noise, just the work.
            </p>
          </motion.div>

          <motion.form
            onSubmit={submit}
            className="mx-auto mt-9 max-w-2xl text-left"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
          >
            <div className="rounded-2xl border border-line bg-panel shadow-[0_8px_40px_rgba(0,0,0,0.35)] transition-colors focus-within:border-line-2">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    submit(e);
                  }
                }}
                rows={2}
                placeholder="Ask zaweerAI anything…"
                aria-label="Ask zaweerAI anything"
                className="w-full resize-none bg-transparent px-4 pt-3.5 text-[15px] text-text placeholder:text-faint"
              />
              <div className="flex items-center justify-between px-3 pb-3">
                <span className="hidden text-[12px] text-faint sm:block">
                  Enter to start · Shift + Enter for a new line
                </span>
                <span className="text-[12px] text-faint sm:hidden">Tap to start</span>
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.94 }}
                  disabled={!prompt.trim()}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white transition-all hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-panel-3 disabled:text-faint"
                  aria-label="Start conversation"
                >
                  <ArrowUp className="h-4 w-4" />
                </motion.button>
              </div>
            </div>
            <EngineLine config={config} />
          </motion.form>

          <motion.div
            className="mx-auto mt-6 flex max-w-2xl flex-wrap items-center justify-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.16 }}
          >
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onOpenChat(s)}
                className="rounded-full border border-line bg-panel px-3.5 py-1.5 text-[12.5px] text-muted transition-colors hover:border-line-2 hover:text-text"
              >
                {s}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* --------------------------- product preview -------------------------- */}
      <motion.section
        className="mx-auto max-w-6xl px-5 pb-24 md:px-8"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      >
        <div className="overflow-hidden rounded-xl border border-line bg-panel">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <Wordmark compact />
            <span className="text-[12.5px] text-faint">Release notes for v1.2</span>
            <span className="ml-auto rounded-md border border-line px-2 py-0.5 text-[11px] text-muted">
              {config?.mode === "live" ? config.model : "demo engine"}
            </span>
          </div>
          <div className="grid md:grid-cols-[220px_1fr]">
            <div className="hidden border-r border-line p-4 md:block">
              <p className="px-1 text-[11px] font-medium tracking-wide text-faint uppercase">
                Today
              </p>
              <ul className="mt-2 space-y-0.5 text-[13px]">
                <li className="rounded-md bg-panel-3 px-2.5 py-1.5 text-text">
                  Release notes for v1.2
                </li>
                <li className="rounded-md px-2.5 py-1.5 text-muted">TypeScript generics, simply</li>
                <li className="rounded-md px-2.5 py-1.5 text-muted">4-day React hooks plan</li>
              </ul>
              <p className="mt-5 px-1 text-[11px] font-medium tracking-wide text-faint uppercase">
                Yesterday
              </p>
              <ul className="mt-2 space-y-0.5 text-[13px]">
                <li className="rounded-md px-2.5 py-1.5 text-muted">Follow-up email draft</li>
                <li className="rounded-md px-2.5 py-1.5 text-muted">Debounce hook in React</li>
              </ul>
            </div>
            <div className="space-y-5 p-5 md:p-7">
              <div className="flex justify-end">
                <p className="max-w-[80%] rounded-2xl rounded-br-md bg-panel-3 px-4 py-2.5 text-[14px] leading-relaxed text-text">
                  Draft release notes for a v1.2 launch
                </p>
              </div>
              <Markdown content={previewMarkdown} />
            </div>
          </div>
        </div>
        <p className="mt-3 text-center text-[12px] text-faint">
          A real conversation, rendered by the same components the app uses.
        </p>
      </motion.section>

      {/* ------------------------------- features ------------------------------ */}
      <section id="features" className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-24">
          <div className="max-w-2xl">
            <p className="text-[12px] font-semibold tracking-[0.14em] text-accent uppercase">
              Features
            </p>
            <h2 className="mt-3 text-[30px] font-semibold tracking-[-0.02em] md:text-[36px]">
              Built for focused work
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-muted">
              Everything in zaweerAI exists to make long, serious conversations
              comfortable — reading, writing and thinking over hours, not
              seconds.
            </p>
          </div>

          <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
            {features.map((f, i) => (
              <motion.article
                key={f.title}
                className="bg-panel p-7"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.08, ease: "easeOut" }}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-panel-2">
                  <f.icon className="h-4.5 w-4.5 text-text" />
                </div>
                <h3 className="mt-5 text-[16px] font-semibold">{f.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-muted">{f.body}</p>
                <p className="mt-4 border-t border-line pt-4 text-[12.5px] leading-relaxed text-faint">
                  {f.detail}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- workflow ------------------------------ */}
      <section id="workflow" className="border-t border-line bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-[12px] font-semibold tracking-[0.14em] text-accent uppercase">
                How it works
              </p>
              <h2 className="mt-3 text-[30px] font-semibold tracking-[-0.02em] md:text-[36px]">
                From question to finished work
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenChat()}
              className="group flex items-center gap-2 rounded-lg border border-line bg-panel px-4 py-2.5 text-[13.5px] font-medium transition-colors hover:border-line-2"
            >
              Start a conversation
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          <div className="mt-12">
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                className="grid gap-3 border-t border-line py-8 last:border-b md:grid-cols-[80px_1fr_1.4fr] md:gap-8"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.06, ease: "easeOut" }}
              >
                <span className="font-mono text-[13px] text-faint">{s.n}</span>
                <h3 className="text-[17px] font-semibold">{s.title}</h3>
                <p className="max-w-xl text-[14.5px] leading-relaxed text-muted">{s.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------ developers ----------------------------- */}
      <section id="developers" className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-2 md:px-8 md:py-24">
          <div>
            <p className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] text-accent uppercase">
              <BookOpen className="h-3.5 w-3.5" /> Developers
            </p>
            <h2 className="mt-3 text-[30px] font-semibold tracking-[-0.02em] md:text-[34px]">
              Bring your own key. Keep your keys private.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
              zaweerAI is a React frontend and a small Node backend. The
              backend holds your provider key and streams responses from any
              OpenAI-compatible API — the browser only ever sees your
              conversation.
            </p>
            <dl className="mt-8 divide-y divide-line border-y border-line text-[13.5px]">
              <div className="flex items-center justify-between py-3">
                <dt className="text-muted">AI provider</dt>
                <dd className="font-medium">
                  {config ? (config.aiConfigured ? "Connected" : "Demo engine") : "Checking…"}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-muted">Model</dt>
                <dd className="font-mono text-[12.5px]">{config?.model || "—"}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-muted">Google sign-in</dt>
                <dd className="font-medium">
                  {config ? (config.googleConfigured ? "Configured" : "Not configured") : "Checking…"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="overflow-hidden rounded-xl border border-line bg-[#0c0d10]">
            <div className="border-b border-line px-4 py-2.5 text-[12px] font-medium text-muted">
              PowerShell — from the repo root
            </div>
            <pre className="overflow-x-auto px-4 py-4 font-mono text-[12.5px] leading-relaxed text-text/85">
{`# 1. First run: creates .env, installs deps, starts everything
.\\scripts\\dev.ps1

# 2. Add your keys to .env
APIURL=https://api.openai.com/v1
APIKEY=sk-...
AI_MODEL=gpt-4o-mini

# Optional: Google OAuth
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# 3. Restart
npm run dev`}
            </pre>
          </div>
        </div>
      </section>

      {/* --------------------------------- FAQ --------------------------------- */}
      <section id="faq" className="border-t border-line bg-panel/40">
        <div className="mx-auto max-w-3xl px-5 py-20 md:py-24">
          <p className="text-[12px] font-semibold tracking-[0.14em] text-accent uppercase">
            FAQ
          </p>
          <h2 className="mt-3 text-[30px] font-semibold tracking-[-0.02em] md:text-[36px]">
            Questions, answered
          </h2>

          <div className="mt-10 divide-y divide-line border-y border-line">
            {faqs.map((f, i) => {
              const open = openFaq === i;
              return (
                <div key={f.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                    aria-expanded={open}
                  >
                    <span className="text-[15px] font-medium">{f.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-xl pb-5 text-[14px] leading-relaxed text-muted">
                          {f.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* --------------------------------- CTA --------------------------------- */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-20 text-center md:px-8 md:py-24">
          <PenLine className="mx-auto h-5 w-5 text-faint" />
          <h2 className="mx-auto mt-5 max-w-lg text-[28px] font-semibold tracking-[-0.02em] md:text-[34px]">
            Your next good piece of work starts with a clear question.
          </h2>
          <button
            type="button"
            onClick={() => onOpenChat()}
            className="mt-8 rounded-lg bg-text px-5 py-3 text-[14px] font-medium text-ink transition-opacity hover:opacity-90"
          >
            Open zaweerAI
          </button>
        </div>
      </section>

      {/* -------------------------------- footer ------------------------------- */}
      <footer className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.5fr_1fr_1fr] md:px-8">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-xs text-[13.5px] leading-relaxed text-muted">
              A focused AI workspace for writing, coding, learning and
              planning. Think clearly. Create freely.
            </p>
          </div>
          <nav aria-label="Product">
            <p className="text-[12px] font-semibold tracking-wide text-faint uppercase">Product</p>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-muted">
              <li><a className="transition-colors hover:text-text" href="#features">Features</a></li>
              <li><a className="transition-colors hover:text-text" href="#workflow">How it works</a></li>
              <li><a className="transition-colors hover:text-text" href="#faq">FAQ</a></li>
              <li>
                <button type="button" className="transition-colors hover:text-text" onClick={() => onOpenChat()}>
                  Open the app
                </button>
              </li>
            </ul>
          </nav>
          <nav aria-label="Resources">
            <p className="text-[12px] font-semibold tracking-wide text-faint uppercase">Resources</p>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-muted">
              <li>
                <a className="transition-colors hover:text-text" href="#developers">Setup & .env</a>
              </li>
              <li>
                <a
                  className="transition-colors hover:text-text"
                  href="https://motion.dev/docs"
                  target="_blank"
                  rel="noreferrer"
                >
                  Motion documentation
                </a>
              </li>
              <li>
                <a
                  className="transition-colors hover:text-text"
                  href="https://github.com/reewazdhaubanjar/newrepo/blob/arena/844c3188-newrepo/README.md"
                  target="_blank"
                  rel="noreferrer"
                >
                  Project README
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-[12.5px] text-faint md:px-8">
            <span>© 2026 zaweerAI. All rights reserved.</span>
            <span>React · Tailwind CSS · Node — keys stay on your server.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
