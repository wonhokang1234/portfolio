import type { MDXComponents } from "mdx/types";

/**
 * A project write-up is a few bullets. Its look is in `.writeup` in
 * globals.css: **bold** marks the words that matter and *emphasis* marks the
 * figures. Headings are not expected, so they are kept small if one appears.
 */
export const mdxComponents: MDXComponents = {
  h2: (props) => <h2 className="mb-2 mt-6 font-medium text-ink first:mt-0" {...props} />,
  h3: (props) => <h3 className="mb-2 mt-6 font-medium text-ink first:mt-0" {...props} />,
};
