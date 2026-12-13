import Link from "next/link";

const base =
  "inline-flex min-h-11 items-center justify-center rounded-full px-6 py-2.5 font-medium transition-colors duration-200";
const variants = {
  primary: "bg-ink text-white hover:bg-[#24304d]",
  ghost: "glass text-ink hover:bg-white/90",
};

/** A link styled as a button. Downloads and external links use a plain anchor. */
export function ButtonLink({
  href,
  variant = "primary",
  download = false,
  children,
}: {
  href: string;
  variant?: "primary" | "ghost";
  download?: boolean;
  children: React.ReactNode;
}) {
  const className = `${base} ${variants[variant]}`;
  if (download || /^(https?:|mailto:)/.test(href)) {
    return (
      <a href={href} download={download || undefined} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
