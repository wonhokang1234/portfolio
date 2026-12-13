import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata = { title: "Orb lab: arrived", robots: { index: false } };

/** Where the lab's sample cards lead, to try the splash transition. */
export default function LabArrivedPage() {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_LAB !== "1") notFound();
  return (
    <main id="main" tabIndex={-1} className="mx-auto flex min-h-screen max-w-xl flex-col gap-6 px-6 py-10">
      <h1 className="text-2xl font-semibold">You arrived</h1>
      <p>This stands in for a project page.</p>
      <Link href="/en/lab" className="underline">
        Back to the lab
      </Link>
    </main>
  );
}
