import Image from "next/image";
import type { MDXComponents } from "mdx/types";

/** An architecture diagram or annotated screenshot inside a project write-up. */
export function Diagram({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  return (
    <figure className="my-8 overflow-hidden rounded-card border border-ink/10 bg-white/80 p-3">
      <Image src={src} alt={alt} width={1600} height={900} sizes="(min-width: 1024px) 720px, 100vw" className="w-full rounded-xl" />
      {caption ? <figcaption className="px-2 pt-3 text-sm text-slate">{caption}</figcaption> : null}
    </figure>
  );
}

/** How the parts of a project write-up are styled. */
export const mdxComponents: MDXComponents = {
  h2: (props) => <h2 className="mb-3 mt-10 text-3xl font-semibold first:mt-0" {...props} />,
  h3: (props) => <h3 className="mb-2 mt-8 text-xl font-semibold" {...props} />,
  p: (props) => <p className="my-4 max-w-[68ch]" {...props} />,
  ul: (props) => <ul className="my-4 list-disc space-y-1 pl-5" {...props} />,
  ol: (props) => <ol className="my-4 list-decimal space-y-1 pl-5" {...props} />,
  a: (props) => <a className="font-medium text-focus underline" {...props} />,
  code: (props) => <code className="rounded-md bg-ink/[0.07] px-1.5 py-0.5 text-[0.9em]" {...props} />,
  pre: (props) => <pre className="my-6 overflow-x-auto rounded-2xl bg-ink p-5 text-sm text-white [&_code]:bg-transparent [&_code]:p-0" {...props} />,
  Diagram,
};
