import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

const stepsCode = `# 1. Open your .env file (repo root)
notepad .env

# 2. Add your Google OAuth credentials
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret

# 3. Restart the app
npm run dev`;

export function AuthModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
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
            aria-label="Google sign-in not configured"
            className="w-full max-w-md rounded-2xl border border-line bg-panel p-6 shadow-2xl"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[16px] font-semibold text-text">
                  Google sign-in isn't set up yet
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
                  Add your OAuth keys to <code className="rounded bg-panel-3 px-1.5 py-0.5 font-mono text-[12px] text-text">.env</code>,
                  then restart the server. You can keep using zaweerAI without an account meanwhile.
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

            <pre className="mt-4 overflow-x-auto rounded-lg border border-line bg-[#0c0d10] px-4 py-3.5 font-mono text-[12px] leading-relaxed text-text/85">
              {stepsCode}
            </pre>

            <p className="mt-4 text-[12.5px] leading-relaxed text-muted">
              In Google Cloud Console, register this redirect URI on your OAuth client:{" "}
              <code className="break-all rounded bg-panel-3 px-1.5 py-0.5 font-mono text-[11.5px] text-text">
                http://localhost:5173/api/auth/google/callback
              </code>
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 w-full rounded-lg bg-text px-4 py-2.5 text-[13.5px] font-medium text-ink transition-opacity hover:opacity-90"
            >
              Got it — continue without signing in
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
