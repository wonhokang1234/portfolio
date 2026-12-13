/**
 * A frosted glass surface. Use tone "text" wherever body text sits on it:
 * it is opaque enough to keep text readable over any orb colour.
 */
export function GlassPanel({
  as: Tag = "div",
  tone = "text",
  className = "",
  children,
}: {
  as?: "div" | "section" | "article";
  tone?: "text" | "light";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tag className={`${tone === "text" ? "glass" : "glass-light"} rounded-panel ${className}`}>{children}</Tag>
  );
}
