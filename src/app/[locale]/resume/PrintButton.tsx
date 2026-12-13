"use client";

export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="link cursor-pointer"
    >
      {label}
    </button>
  );
}
