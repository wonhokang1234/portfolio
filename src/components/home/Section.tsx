import type { SectionId } from "@/orb/keyframes";

/**
 * A home page section. Text keeps to the left so the orb has a clear lane
 * on the right of wide screens.
 */
export function Section({
  id,
  title,
  wide = false,
  children,
}: {
  id: SectionId;
  title: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section id={id} data-section aria-labelledby={`${id}-title`} className="px-5 py-20 sm:px-8 md:py-28">
      <div className="mx-auto w-full max-w-5xl">
        <div className={wide ? "lg:max-w-[52rem]" : "lg:max-w-[40rem]"}>
          <div className="mb-8 flex items-baseline gap-5">
            <h2 id={`${id}-title`} className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
              {title}
            </h2>
            {/* a hairline that thins out toward the orb's lane, so each section starts on a clear edge */}
            <span aria-hidden="true" className="h-px flex-1 bg-linear-to-r from-ink/20 to-transparent" />
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
