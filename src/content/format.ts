const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatMonth(value: string): string {
  const [year, month] = value.split("-");
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

/** "2023-03", "2024-12" becomes "Mar 2023 to Dec 2024". A null end means it is ongoing. */
export function formatRange(start: string, end: string | null): string {
  return `${formatMonth(start)} to ${end ? formatMonth(end) : "present"}`;
}
