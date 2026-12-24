import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, X, XCircle } from "lucide-react";
import {
  API_BASE,
  fetchConfig,
  fetchMe,
  logout,
  type AuthUser,
} from "./lib/api";
import { AuthModal } from "./components/AuthModal";
import { ChatApp } from "./components/ChatApp";
import { Landing } from "./components/Landing";

type View = "landing" | "chat";
type Notice = { kind: "success" | "error"; text: string } | null;

export function App() {
  const [view, setView] = useState<View>("landing");
  const [pendingPrompt, setPendingPrompt] = useState<string | undefined>(undefined);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  /* restore session + surface OAuth redirect results */
  useEffect(() => {
    fetchMe().then(setUser).catch(() => setUser(null));

    const params = new URLSearchParams(window.location.search);
    const auth = params.get("auth");
    if (auth === "success") {
      setNotice({ kind: "success", text: "Signed in with Google. Welcome to zaweerAI." });
      fetchMe().then(setUser).catch(() => {});
    } else if (auth === "error") {
      setNotice({ kind: "error", text: "Google sign-in didn't complete. Please try again." });
    }
    if (auth) {
      params.delete("auth");
      const qs = params.toString();
      window.history.replaceState(null, "", window.location.pathname + (qs ? `?${qs}` : ""));
    }
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  /**
   * Sign-in entry point. If Google OAuth keys are configured on the
   * backend, go straight into the real OAuth flow; otherwise show the
   * setup guidance instead of a dead/incorrect button.
   */
  const handleSignIn = useCallback(async () => {
    try {
      const config = await fetchConfig();
      if (config.googleConfigured) {
        window.location.href = `${API_BASE}/api/auth/google`;
        return;
      }
    } catch {
      /* fall through to the guidance modal */
    }
    setAuthModalOpen(true);
  }, []);

  const handleSignOut = useCallback(async () => {
    await logout();
    setUser(null);
    setNotice({ kind: "success", text: "You've been signed out." });
  }, []);

  const openChat = useCallback((prompt?: string) => {
    setPendingPrompt(prompt);
    setView("chat");
  }, []);

  return (
    <>
      <AnimatePresence mode="wait">
        {view === "landing" ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <Landing
              user={user}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onOpenChat={openChat}
            />
          </motion.div>
        ) : (
          <motion.div
            key="chat"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <ChatApp
              user={user}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onHome={() => setView("landing")}
              initialPrompt={pendingPrompt}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />

      {/* toast notice (auth results etc.) */}
      <AnimatePresence>
        {notice && (
          <motion.div
            className="fixed bottom-5 left-1/2 z-[110] -translate-x-1/2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 shadow-2xl ${
                notice.kind === "success"
                  ? "border-line bg-panel text-text"
                  : "border-red-400/30 bg-panel text-red-200"
              }`}
              role="status"
            >
              {notice.kind === "success" ? (
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-400" />
              ) : (
                <XCircle className="h-4.5 w-4.5 shrink-0 text-red-300" />
              )}
              <span className="text-[13.5px]">{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="ml-1 rounded-md p-1 text-muted transition-colors hover:bg-panel-3 hover:text-text"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
