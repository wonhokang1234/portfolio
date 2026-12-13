import Link from "next/link";

const base = "button inline-flex min-h-11 items-center justify-center rounded-full px-6 py-2.5 font-medium";
const variants = {
  primary: "button-ink",
  ghost: "glass text-ink",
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
