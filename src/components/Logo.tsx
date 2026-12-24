export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#7C6CFF" />
      <path d="M9 9h13l-9 10h9v4H9l9-10H9V9z" fill="#FFFFFF" />
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="text-[15px] font-semibold tracking-tight text-text">
          zaweer<span className="text-accent">AI</span>
        </span>
      )}
    </span>
  );
}
