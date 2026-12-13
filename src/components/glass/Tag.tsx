/** A small label for a technology name. */
export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-ink/10 bg-white/70 px-3 py-1 text-sm text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.9)]">{children}</span>
  );
}
