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
          <h2 id={`${id}-title`} className="mb-8 text-4xl font-semibold sm:text-5xl">
            {title}
          </h2>
          {children}
        </div>
      </div>
    </section>
  );
}
