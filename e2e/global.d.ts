export {};
declare global {
  interface Window {
    __orb?: { p: number; view: string; tint: [number, number, number] | null; wakeColor: [number, number, number] | null };
  }
}
