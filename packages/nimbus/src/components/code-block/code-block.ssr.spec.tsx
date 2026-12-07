// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, it, expect } from "vitest";
import { NimbusProvider } from "../nimbus-provider/nimbus-provider";
import { CodeBlock } from "./code-block";

const code = `const greeting = "Hello";\nconsole.log(greeting);\nexport {};`;

/**
 * Renders a block with every part to an HTML string, as a server would.
 */
const renderBlock = (props: { "aria-label"?: string; withTitle?: boolean }) =>
  renderToString(
    <NimbusProvider loadFonts={false}>
      <CodeBlock.Root
        code={code}
        language="js"
        showLineNumbers
        prompt=">"
        outputLines={[2]}
        maxLines={2}
        aria-label={props["aria-label"]}
      >
        <CodeBlock.Header>
          {props.withTitle && <CodeBlock.Title>greeting.js</CodeBlock.Title>}
          <CodeBlock.LanguageLabel />
          <CodeBlock.Actions>
            <CodeBlock.CopyTrigger />
            <CodeBlock.DownloadTrigger fileName="greeting.js" />
          </CodeBlock.Actions>
        </CodeBlock.Header>
        <CodeBlock.Content />
        <CodeBlock.ExpandTrigger />
        <CodeBlock.Footer>Runs in Node 20</CodeBlock.Footer>
      </CodeBlock.Root>
    </NimbusProvider>
  );

/**
 * Returns the opening tag of the root `section`. The emitted CSS mentions
 * attributes in selectors, so the checks look at the element itself.
 */
const getSectionTag = (html: string) => html.match(/<section\b[^>]*>/)?.[0];

describe("CodeBlock - server rendering", () => {
  it("renders every part without a DOM", () => {
    // The node environment has no `window` or `document`; touching either
    // during render would throw.
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");

    const html = renderBlock({ withTitle: true });

    expect(html).toContain("greeting.js");
    expect(html).toContain("Copy code");
    expect(html).toContain("Download code");
    expect(html).toContain("Show more");
    expect(html).toContain("Runs in Node 20");
    expect(html).toMatch(/<pre\b[^>]*tabindex="0"/);
  });

  it("renders a region named by aria-label", () => {
    const sectionTag = getSectionTag(renderBlock({ "aria-label": "Example" }));

    expect(sectionTag).toBeDefined();
    expect(sectionTag).toContain('role="region"');
    expect(sectionTag).toContain('aria-label="Example"');
  });

  it("renders no region when only CodeBlock.Title names the block", () => {
    // Known limitation: the Title is detected after mount, so the server
    // HTML has no region. Set `aria-label` on Root when that matters.
    const html = renderBlock({ withTitle: true });
    const sectionTag = getSectionTag(html);

    expect(html).toContain("greeting.js");
    expect(sectionTag).toBeDefined();
    expect(sectionTag).not.toContain('role="region"');
    expect(sectionTag).not.toContain("aria-labelledby");
  });
});
