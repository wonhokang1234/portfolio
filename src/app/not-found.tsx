import { GlassNav } from "@/components/glass/GlassNav";
import { ButtonLink } from "@/components/glass/ButtonLink";
import { GlassPanel } from "@/components/glass/GlassPanel";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <GlassNav />
      <main id="main" tabIndex={-1} className="flex flex-1 items-center justify-center px-5 pb-24 pt-28">
      <GlassPanel className="w-full max-w-lg p-8 text-center sm:p-12">
        <h1 className="text-4xl font-semibold">Page not found</h1>
        <p className="mt-4 text-lg">There is nothing at this address. The projects are on the home page.</p>
        <div className="mt-8 flex justify-center">
          <ButtonLink href="/">Go to the home page</ButtonLink>
        </div>
      </GlassPanel>
      </main>
    </>
  );
}
