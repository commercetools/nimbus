import { describe, expect, it } from "vitest";
import { findUnknownInternalLinks } from "./find-unknown-links";

const doc = (route: string, mdx = "", viewKeys: string[] = []) => ({
  file: `${route}.mdx`,
  route,
  viewKeys,
  mdx,
});

describe("findUnknownInternalLinks", () => {
  it("accepts links to the route of a document and of its tabs", () => {
    const docs = [
      doc("home/design-tokens/colors"),
      doc("components/button", "", ["dev"]),
      doc(
        "home",
        "See [colors](/home/design-tokens/colors), [Button](/components/button) and [dev](/components/button/dev/)."
      ),
    ];

    expect(findUnknownInternalLinks(docs)).toEqual([]);
  });

  it("ignores anchors, queries, static files and external links", () => {
    const docs = [
      doc("home/design-tokens/colors"),
      doc(
        "home",
        "[a](/home/design-tokens/colors#how-colors-work) [b](/home/design-tokens/colors?x=1) [c](/images/a.png) [d](https://example.com/x)"
      ),
    ];

    expect(findUnknownInternalLinks(docs)).toEqual([]);
  });

  it("accepts a path that differs only by dashes, which the docs app redirects", () => {
    const docs = [
      doc("components/utilities/nimbus-provider"),
      doc("home", "[provider](/components/utilities/nimbusprovider)"),
    ];

    expect(findUnknownInternalLinks(docs)).toEqual([]);
  });

  it("reports a link to a path that is no page", () => {
    const docs = [
      doc("home", "Read [the guide](/home/getting-started/no-such-page)."),
    ];

    expect(findUnknownInternalLinks(docs)).toEqual([
      { file: "home.mdx", path: "/home/getting-started/no-such-page" },
    ]);
  });
});
