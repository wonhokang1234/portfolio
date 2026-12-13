import { notFound } from "next/navigation";
import { LabClient } from "./LabClient";

export const metadata = { title: "Orb lab", robots: { index: false } };

/** Prototype page for judging the orb. Not available on the public site. */
export default function LabPage() {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_LAB !== "1") notFound();
  return <LabClient />;
}
