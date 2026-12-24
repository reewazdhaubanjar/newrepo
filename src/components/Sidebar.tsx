import { useMemo, useState } from "react";
import { LogIn, LogOut, Plus, Search, Trash2, X } from "lucide-react";
import type { AiConfig, AuthUser, Conversation } from "../lib/api";
import { Wordmark } from "./Logo";

function isToday(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export function Sidebar({
  conversations,
  activeId,
  config,
  user,
  onHome,
  onNew,
  onSelect,
  onDelete,
  onSignIn,
  onSignOut,
  onEngineInfo,
  onCloseMobile,
}: {
  conversations: Conversation[];
  activeId: string | null;
  config: AiConfig | null;
  user: AuthUser | null;
  onHome: () => void;
  onNew: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onEngineInfo: () => void;
  onCloseMobile?: () => void;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted;
    return sorted.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [conversations, query]);

  const today = filtered.filter((c) => isToday(c.updatedAt));
  const earlier = filtered.filter((c) => !isToday(c.updatedAt));

  const item = (c: Conversation) => (
    <div
      key={c.id}
      className={`group relative flex items-center rounded-lg transition-colors ${
        c.id === activeId ? "bg-panel-3" : "hover:bg-panel-2"
      }`}
    >
      <button
        type="button"
        onClick={() => {
          onSelect(c.id);
          onCloseMobile?.();
        }}
        className="min-w-0 flex-1 truncate px-2.5 py-2 text-left text-[13px] text-text/85"
        title={c.title}
      >
        {c.title}
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(c.id);
        }}
        className="mr-1.5 shrink-0 rounded-md p-1.5 text-faint opacity-70 transition-all hover:bg-panel hover:text-red-300 sm:opacity-0 sm:group-hover:opacity-100"
        aria-label={`Delete conversation “${c.title}”`}
        title="Delete conversation"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  return (
    <div className="flex h-full flex-col">
      {/* header */}
      <div className="flex items-center justify-between px-3.5 pt-4 pb-2">
        <button type="button" onClick={onHome} aria-label="zaweerAI home" className="rounded-lg">
          <Wordmark />
        </button>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-muted hover:bg-panel-2 hover:text-text lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        )}
      </div>

      {/* new conversation */}
      <div className="px-3.5">
        <button
          type="button"
          onClick={() => {
            onNew();
            onCloseMobile?.();
          }}
          className="flex w-full items-center gap-2 rounded-lg border border-line bg-panel-2 px-3 py-2.5 text-[13.5px] font-medium text-text transition-colors hover:border-line-2 hover:bg-panel-3"
        >
          <Plus className="h-4 w-4 text-accent" />
          New conversation
        </button>

        {/* search history */}
        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="search"
            placeholder="Search conversations"
            aria-label="Search conversations"
            className="w-full rounded-lg border border-line bg-panel py-2 pr-3 pl-9 text-[13px] text-text placeholder:text-faint focus:border-line-2 focus:outline-none"
          />
        </div>
      </div>

      {/* history */}
      <nav className="mt-4 min-h-0 flex-1 overflow-y-auto px-3.5 pb-3" aria-label="Conversation history">
        {filtered.length === 0 ? (
          <p className="px-2 py-6 text-center text-[12.5px] leading-relaxed text-faint">
            {query
              ? "No conversations match your search."
              : "No conversations yet. Start your first one."}
          </p>
        ) : (
          <>
            {today.length > 0 && (
              <>
                <p className="px-2 pt-1 pb-1.5 text-[11px] font-medium tracking-wide text-faint uppercase">
                  Today
                </p>
                <div className="space-y-0.5">{today.map(item)}</div>
              </>
            )}
            {earlier.length > 0 && (
              <>
                <p className="px-2 pt-4 pb-1.5 text-[11px] font-medium tracking-wide text-faint uppercase">
                  Previous
                </p>
                <div className="space-y-0.5">{earlier.map(item)}</div>
              </>
            )}
          </>
        )}
      </nav>

      {/* footer: engine + account */}
      <div className="border-t border-line px-3.5 py-3">
        <button
          type="button"
          onClick={onEngineInfo}
          className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-panel-2"
          title="Engine details and setup"
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${config?.mode === "live" ? "bg-emerald-400" : "bg-amber-400"}`}
          />
          <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted">
            {config
              ? config.mode === "live"
                ? `Connected · ${config.model}`
                : "Demo engine · add APIKEY in .env"
              : "Checking engine…"}
          </span>
        </button>

        {user ? (
          <div className="mt-1.5 flex items-center gap-2.5 rounded-lg px-2 py-1.5">
            {user.picture ? (
              <img src={user.picture} alt="" className="h-7 w-7 shrink-0 rounded-full" />
            ) : (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-[12px] font-semibold text-white">
                {user.name.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium text-text">{user.name}</span>
              {user.email && (
                <span className="block truncate text-[11.5px] text-faint">{user.email}</span>
              )}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="shrink-0 rounded-md p-1.5 text-faint transition-colors hover:bg-panel-3 hover:text-text"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className="mt-1.5 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-[13px] font-medium text-muted transition-colors hover:bg-panel-2 hover:text-text"
          >
            <LogIn className="h-4 w-4" />
            Sign in with Google
          </button>
        )}
      </div>
    </div>
  );
}
