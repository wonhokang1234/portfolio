"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-11 items-center rounded-full bg-ink px-6 py-2.5 font-medium text-white hover:bg-[#24304d]"
    >
      Print or save as PDF
    </button>
  );
}
