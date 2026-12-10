// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";
import { NimbusProvider } from "../nimbus-provider/nimbus-provider";
import { CodeBlock } from "./code-block";
import { createPrismHighlighter } from "./highlighter/create-prism-highlighter";
import type { CodeHighlighter } from "./highlighter/code-highlighter.types";
import { useHighlightedLines } from "./hooks/use-highlighted-lines";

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

  it("renders an on-demand language as plain text without loading it", () => {
    const load = vi.fn();
    const highlighter = createPrismHighlighter({
      onDemand: { java: { load } },
    });
    const javaCode = 'public class A {\n  String name = "nimbus";\n}';
    const Lines = () => (
      <pre>
        {useHighlightedLines(javaCode, "java", highlighter).map(
          (line, index) => (
            <span key={index} data-types={line.flatMap((t) => t.types).join()}>
              {line.map((token) => token.content).join("")}
            </span>
          )
        )}
      </pre>
    );

    const html = renderToString(<Lines />);

    expect(html).toContain("public class A {");
    expect(html).not.toMatch(/data-types="[^"]/);
    expect(load).not.toHaveBeenCalled();
  });

  it("highlights bundled languages on the server, and not on-demand ones", () => {
    const renderContent = (blockCode: string, language: string) =>
      renderToString(
        <NimbusProvider loadFonts={false}>
          <CodeBlock.Root code={blockCode} language={language}>
            <CodeBlock.Content />
          </CodeBlock.Root>
        </NimbusProvider>
      );
    const javaHtml = renderContent("public class A {}", "java");

    expect(renderContent(code, "js")).toContain('class="token keyword"');
    expect(javaHtml).toContain("public class A {}");
    expect(javaHtml).not.toContain('class="token');
  });

  it("renders plain text and handles the rejection of an async highlighter", async () => {
    const highlighter: CodeHighlighter = {
      resolveLanguage: (language) => language,
      highlight: () => Promise.reject(new Error("grammar failed to load")),
    };
    const Lines = () => {
      const lines = useHighlightedLines(code, "x", highlighter);
      return (
        <pre>
          {lines
            .map((line) => line.map((token) => token.content).join(""))
            .join("\n")}
        </pre>
      );
    };
    const unhandled: unknown[] = [];
    const onRejection = (reason: unknown) => unhandled.push(reason);
    process.on("unhandledRejection", onRejection);

    try {
      // Effects do not run on the server, so the hook must handle the
      // rejection without one.
      const html = renderToString(<Lines />);
      // Node reports an unhandled rejection once the microtask queue is empty.
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(html).toContain("console.log(greeting);");
    } finally {
      process.off("unhandledRejection", onRejection);
    }
    expect(unhandled).toEqual([]);
  });
});
