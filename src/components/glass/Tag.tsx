/** A small label for a technology name. */
export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-ink/10 bg-white/60 px-3 py-1 text-sm text-ink">{children}</span>
  );
}
