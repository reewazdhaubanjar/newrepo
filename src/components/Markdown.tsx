import { useMemo, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import hljs from "highlight.js/lib/common";
import "highlight.js/styles/github-dark.css";

/* ------------------------------------------------------------------ */
/* Code block with language label, highlighting and copy button       */
/* ------------------------------------------------------------------ */

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);

  const html = useMemo(() => {
    try {
      if (lang && hljs.getLanguage(lang)) {
        return hljs.highlight(code, { language: lang }).value;
      }
      return hljs.highlightAuto(code).value;
    } catch {
      return "";
    }
  }, [code, lang]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="group/code my-4 overflow-hidden rounded-lg border border-line bg-[#0c0d10]">
      <div className="flex items-center justify-between border-b border-line px-3.5 py-2">
        <span className="text-[11px] font-medium tracking-wide text-muted lowercase">
          {lang || "text"}
        </span>
        <button
          type="button"
          onClick={copy}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium text-muted transition-colors hover:bg-panel-3 hover:text-text"
          aria-label="Copy code"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="code-scroll overflow-x-auto">
        <pre className="px-4 py-3.5">
          <code
            className="hljs"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </pre>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Markdown renderer                                                  */
/* ------------------------------------------------------------------ */

export function Markdown({ content }: { content: string }) {
  return (
    <div className="md text-[15px] leading-relaxed text-text/90">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre: ({ children }) => <>{children}</>,
          code: ({ className, children }) => {
            const raw = String(children) as ReactNode;
            const text = Array.isArray(raw) ? raw.join("") : String(raw);
            const isBlock = text.includes("\n") || Boolean(className);
            if (isBlock) {
              const match = /language-([\w+-]+)/.exec(className || "");
              return <CodeBlock code={text.replace(/\n$/, "")} lang={match?.[1] || ""} />;
            }
            return (
              <code className="rounded-md border border-line bg-panel-2 px-1.5 py-0.5 font-mono text-[13px] text-[#c9c4ff]">
                {text}
              </code>
            );
          },
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noreferrer">
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-lg border border-line">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
