// The site exposes the orb's live state for debugging and for these tests.
interface Window {
  __orb?: { p: number; view: string; tint: [number, number, number] | null; dock: Element | null };
}
