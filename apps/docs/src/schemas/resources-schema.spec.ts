import { describe, expect, it } from "vitest";
import { mdxDocumentSchema as appSchema } from "./mdx-document";
import { mdxDocumentSchema as buildSchema } from "../../../../packages/nimbus-docs-build/src/schemas/mdx-document";

type Resource = { label: string; link: string };

const document = (resources?: Resource[]) => ({
  meta: {
    id: "Components-Select",
    title: "Select",
    description: "A dropdown list of options.",
    order: 1,
    repoPath: "select.mdx",
    menu: ["Components", "Inputs", "Select"],
    route: "components/inputs/select",
    tags: [],
    toc: [],
    ...(resources ? { resources } : {}),
  },
  mdx: "",
});

describe.each([
  ["nimbus-docs-build", buildSchema],
  ["apps/docs", appSchema],
])("%s mdx-document schema: resources", (_name, schema) => {
  it("defaults resources to an empty list", () => {
    expect(schema.parse(document()).meta.resources).toEqual([]);
  });

  it("keeps resources in the written order", () => {
    const resources = [
      {
        label: "React Aria Select",
        link: "https://react-spectrum.adobe.com/react-aria/Select.html",
      },
      {
        label: "ARIA Listbox Pattern",
        link: "https://www.w3.org/WAI/ARIA/apg/patterns/listbox/",
      },
    ];
    expect(schema.parse(document(resources)).meta.resources).toEqual(resources);
  });

  it("rejects a link that is not an absolute URL", () => {
    const result = schema.safeParse(
      document([{ label: "Select", link: "/components/inputs/select" }])
    );
    expect(result.success).toBe(false);
  });

  it("rejects an empty label", () => {
    const result = schema.safeParse(
      document([{ label: "", link: "https://example.com" }])
    );
    expect(result.success).toBe(false);
  });
});
