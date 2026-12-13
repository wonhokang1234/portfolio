import { notFound } from "next/navigation";

// Unknown addresses cannot be prepared ahead of time, so this route answers when asked.
export const instant = false;

/** Any address that matches no page shows the not-found page in the visitor's language. */
export default function UnknownPage() {
  notFound();
}
