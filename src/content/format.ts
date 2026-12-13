import type { Locale } from "@/i18n/locale";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2024-05" or just "2024". */
function formatDate(value: string, locale: Locale): string {
  const [year, month] = value.split("-");
  if (!month) return year;
  return locale === "ko" ? `${year}.${month}` : `${MONTHS[Number(month) - 1]} ${year}`;
}

/**
 * "2023-03", "2024-12" becomes "Mar 2023 to Dec 2024", or "2023.03 ~ 2024.12"
 * in Korean. A null end means it is ongoing. A null start shows the end alone,
 * for a degree known only by its graduation year.
 */
export function formatRange(start: string | null, end: string | null, locale: Locale): string {
  const present = locale === "ko" ? "현재" : "present";
  const last = end ? formatDate(end, locale) : present;
  if (!start) return last;
  return `${formatDate(start, locale)} ${locale === "ko" ? "~" : "to"} ${last}`;
}

/**
 * The short form for a list: "Since Jun 2026" (or "2026.06 ~") while it is
 * still running, and the full range once it has ended.
 */
export function formatSince(start: string, end: string | null, locale: Locale): string {
  if (end) return formatRange(start, end, locale);
  return locale === "ko" ? `${formatDate(start, locale)} ~` : `Since ${formatDate(start, locale)}`;
}
