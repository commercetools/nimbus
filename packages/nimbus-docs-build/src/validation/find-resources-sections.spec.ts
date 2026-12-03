import { describe, expect, it } from "vitest";
import { findResourcesSections } from "./find-resources-sections";

const doc = (mdx: string, views: Record<string, string> = {}) => ({
  file: "button.mdx",
  texts: [
    { view: undefined, mdx },
    ...Object.entries(views).map(([view, text]) => ({ view, mdx: text })),
  ],
});

describe("findResourcesSections", () => {
  it("finds a Resources heading of any level in the page and in its tabs", () => {
    const docs = [
      doc("## Overview\n\n### Resources\n\n- [a](https://a.dev)", {
        dev: "## Resources\n",
      }),
    ];

    expect(findResourcesSections(docs)).toEqual([
      { file: "button.mdx", view: undefined },
      { file: "button.mdx", view: "dev" },
    ]);
  });

  it("ignores headings in code blocks and other headings", () => {
    const docs = [
      doc("```md\n## Resources\n```\n\n## Resources and more\n\n### Links"),
    ];

    expect(findResourcesSections(docs)).toEqual([]);
  });
});
