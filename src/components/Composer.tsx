import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { motion } from "framer-motion";
import { ArrowUp, Square } from "lucide-react";

export function Composer({
  onSend,
  streaming,
  onStop,
  focusKey,
}: {
  onSend: (text: string) => void;
  streaming: boolean;
  onStop: () => void;
  focusKey: string;
}) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, [focusKey]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const text = value.trim();
    if (!text || streaming) return;
    setValue("");
    onSend(text);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4">
      <form
        onSubmit={submit}
        className="rounded-2xl border border-line bg-panel transition-colors focus-within:border-line-2"
      >
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          placeholder="Message zaweerAI…"
          aria-label="Message zaweerAI"
          className="max-h-[200px] w-full resize-none bg-transparent px-4 pt-3.5 text-[15px] leading-relaxed text-text placeholder:text-faint"
        />
        <div className="flex items-center justify-between px-3 pb-3">
          <span className="hidden text-[12px] text-faint sm:block">
            Enter to send · Shift + Enter for a new line
          </span>
          <span className="text-[12px] text-faint sm:hidden">Enter to send</span>

          {streaming ? (
            <motion.button
              key="stop"
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onStop}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-text text-ink transition-opacity hover:opacity-85"
              aria-label="Stop generating"
              title="Stop generating"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </motion.button>
          ) : (
            <motion.button
              key="send"
              type="submit"
              whileTap={{ scale: 0.94 }}
              disabled={!value.trim()}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white transition-all hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-panel-3 disabled:text-faint"
              aria-label="Send message"
            >
              <ArrowUp className="h-4 w-4" />
            </motion.button>
          )}
        </div>
      </form>
      <p className="pt-2.5 pb-1 text-center text-[11.5px] text-faint">
        zaweerAI can make mistakes. Check important information.
      </p>
    </div>
  );
}
