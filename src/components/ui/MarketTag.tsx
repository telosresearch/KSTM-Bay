/** Quiet note of where KSTM Bay is live: India and Germany. `className` controls visibility of the wrapper. */
export function MarketTag({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  return (
    <span className={className}>
      <span
        title="Live in India and Germany"
        className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-white/55"
      >
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cy opacity-60" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cy" />
        </span>
        {compact ? "IN · DE" : <>Live in India <span className="text-white/25">·</span> Germany</>}
      </span>
    </span>
  );
}
