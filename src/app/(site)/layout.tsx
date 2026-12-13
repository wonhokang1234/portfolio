import { GlassNav } from "@/components/glass/GlassNav";

/** Pages that carry the glass navigation bar. The resume page does not. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <GlassNav />
      {children}
    </>
  );
}
