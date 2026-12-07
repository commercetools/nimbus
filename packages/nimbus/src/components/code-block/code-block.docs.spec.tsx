import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useMemo, useState } from "react";
import java from "refractor/java";
import {
  CodeBlock,
  CodeHighlighterProvider,
  NimbusProvider,
  createPrismHighlighter,
  type CodeHighlighter,
} from "@commercetools/nimbus";

// ---------------------------------------------------------------------------
// Sample code
// ---------------------------------------------------------------------------

const longCode = Array.from(
  { length: 12 },
  (_, index) => `const value${index + 1} = ${index + 1};`
).join("\n");

// ---------------------------------------------------------------------------
// Consumer integration examples
// ---------------------------------------------------------------------------

/**
 * @docs-section find-code-block
 * @docs-title Find a Code Block in Your Test
 * @docs-description Query a code block by its role and name. A block is a `region` when `CodeBlock.Root` has an `aria-label` or the block contains a `CodeBlock.Title`. A title is detected after the first render, so use a `findBy` query for it.
 * @docs-order 1
 */
describe("CodeBlock - Find a code block", () => {
  it("finds a block by its aria-label", () => {
    render(
      <NimbusProvider>
        <CodeBlock.Root
          code="npm install @commercetools/nimbus"
          language="bash"
          aria-label="Installation command"
        >
          <CodeBlock.Content />
        </CodeBlock.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("region", { name: "Installation command" })
    ).toHaveTextContent("npm install @commercetools/nimbus");
  });

  it("finds a block by its title", async () => {
    render(
      <NimbusProvider>
        <CodeBlock.Root code="name: nimbus" language="yaml">
          <CodeBlock.Header>
            <CodeBlock.Title>config.yaml</CodeBlock.Title>
          </CodeBlock.Header>
          <CodeBlock.Content />
        </CodeBlock.Root>
      </NimbusProvider>
    );

    expect(
      await screen.findByRole("region", { name: "config.yaml" })
    ).toHaveTextContent("name: nimbus");
  });
});

/**
 * @docs-section copy
 * @docs-title Copying Code
 * @docs-description Use `onCopy` to update your app after a successful copy, for example to count copies. Use `text` on `CodeBlock.CopyTrigger` to copy a value that is different from the shown code.
 * @docs-order 2
 */
describe("CodeBlock - Copy", () => {
  it("copies the code and updates the app state", async () => {
    const user = userEvent.setup();
    const code = "npm install @commercetools/nimbus";

    const CopyCounter = () => {
      const [count, setCount] = useState(0);

      return (
        <>
          <CodeBlock.Root code={code} language="bash" aria-label="Install">
            <CodeBlock.Content>
              <CodeBlock.Actions>
                <CodeBlock.CopyTrigger
                  onCopy={() => setCount((previous) => previous + 1)}
                />
              </CodeBlock.Actions>
            </CodeBlock.Content>
          </CodeBlock.Root>
          <output data-testid="copy-count">{count}</output>
        </>
      );
    };

    render(
      <NimbusProvider>
        <CopyCounter />
      </NimbusProvider>
    );

    expect(screen.getByTestId("copy-count")).toHaveTextContent("0");

    await user.click(screen.getByRole("button", { name: "Copy code" }));

    await waitFor(() =>
      expect(screen.getByTestId("copy-count")).toHaveTextContent("1")
    );
    expect(await navigator.clipboard.readText()).toBe(code);
  });

  it("copies the text prop instead of the shown code", async () => {
    const user = userEvent.setup();
    const handleCopy = vi.fn();

    render(
      <NimbusProvider>
        <CodeBlock.Root code="API_KEY=***" language="bash" aria-label="Key">
          <CodeBlock.Content>
            <CodeBlock.Actions>
              <CodeBlock.CopyTrigger
                text="API_KEY=real-value"
                onCopy={handleCopy}
              />
            </CodeBlock.Actions>
          </CodeBlock.Content>
        </CodeBlock.Root>
      </NimbusProvider>
    );

    await user.click(screen.getByRole("button", { name: "Copy code" }));

    await waitFor(() => expect(handleCopy).toHaveBeenCalledTimes(1));
    expect(await navigator.clipboard.readText()).toBe("API_KEY=real-value");
  });
});

/**
 * @docs-section copy-commands
 * @docs-title Copying Commands Without Their Output
 * @docs-description When `CodeBlock.Root` has `outputLines`, the copy button copies only the other lines, which are the commands. The prompt is never copied.
 * @docs-order 3
 */
describe("CodeBlock - Copy commands without output", () => {
  it("copies only the command", async () => {
    const user = userEvent.setup();
    const handleCopy = vi.fn();

    render(
      <NimbusProvider>
        <CodeBlock.Root
          code={"npm install @commercetools/nimbus\nadded 42 packages in 3s"}
          language="bash"
          prompt="$"
          outputLines={[2]}
          aria-label="Install with output"
        >
          <CodeBlock.Content>
            <CodeBlock.Actions>
              <CodeBlock.CopyTrigger onCopy={handleCopy} />
            </CodeBlock.Actions>
          </CodeBlock.Content>
        </CodeBlock.Root>
      </NimbusProvider>
    );

    await user.click(screen.getByRole("button", { name: "Copy code" }));

    await waitFor(() => expect(handleCopy).toHaveBeenCalledTimes(1));
    expect(await navigator.clipboard.readText()).toBe(
      "npm install @commercetools/nimbus"
    );
  });
});

/**
 * @docs-section controlled-expand
 * @docs-title Controlling the Collapsed State
 * @docs-description Keep the expanded state in your app with `isExpanded` and `onExpandedChange`. A function as children of `CodeBlock.ExpandTrigger` receives `{ isExpanded }` and returns the label.
 * @docs-order 4
 */
describe("CodeBlock - Controlled expand", () => {
  it("updates the app state when the user expands the block", async () => {
    const user = userEvent.setup();

    const ControlledBlock = () => {
      const [showAll, setShowAll] = useState(false);

      return (
        <>
          <CodeBlock.Root
            code={longCode}
            language="js"
            maxLines={3}
            isExpanded={showAll}
            onExpandedChange={setShowAll}
            aria-label="Long code"
          >
            <CodeBlock.Content />
            <CodeBlock.ExpandTrigger>
              {({ isExpanded }) =>
                isExpanded ? "Collapse code" : "Expand code"
              }
            </CodeBlock.ExpandTrigger>
          </CodeBlock.Root>
          <output data-testid="expanded-state">
            {showAll ? "expanded" : "collapsed"}
          </output>
        </>
      );
    };

    render(
      <NimbusProvider>
        <ControlledBlock />
      </NimbusProvider>
    );

    expect(screen.getByTestId("expanded-state")).toHaveTextContent("collapsed");

    await user.click(screen.getByRole("button", { name: "Expand code" }));

    expect(screen.getByTestId("expanded-state")).toHaveTextContent("expanded");
    expect(
      screen.getByRole("button", { name: "Collapse code" })
    ).toBeInTheDocument();
  });

  it("calls onExpandedChange with the requested state", async () => {
    const user = userEvent.setup();
    const handleExpandedChange = vi.fn();

    render(
      <NimbusProvider>
        <CodeBlock.Root
          code={longCode}
          language="js"
          maxLines={3}
          isExpanded={false}
          onExpandedChange={handleExpandedChange}
          aria-label="Long code"
        >
          <CodeBlock.Content />
          <CodeBlock.ExpandTrigger />
        </CodeBlock.Root>
      </NimbusProvider>
    );

    await user.click(screen.getByRole("button", { name: "Show more" }));

    expect(handleExpandedChange).toHaveBeenCalledWith(true);
  });
});

/**
 * @docs-section download
 * @docs-title Downloading Code
 * @docs-description `CodeBlock.DownloadTrigger` downloads the code as a file. Set `fileName`, and optionally `mimeType` and `text`. Use `onDownload` to react when a download starts. jsdom does not implement object URLs or file downloads, so the test replaces them.
 * @docs-order 5
 */
describe("CodeBlock - Download", () => {
  // jsdom does not implement object URLs; keep the originals to restore them.
  const { createObjectURL, revokeObjectURL } = URL;

  afterEach(() => {
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
    vi.restoreAllMocks();
  });

  it("starts a download with the file name and the code", async () => {
    const user = userEvent.setup();
    const handleDownload = vi.fn();
    const createObjectURLMock = vi.fn<(blob: Blob) => string>(
      () => "blob:mock"
    );
    const downloadedNames: string[] = [];

    // jsdom does not implement object URLs or file navigation.
    URL.createObjectURL = createObjectURLMock;
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      downloadedNames.push(this.download);
    });

    render(
      <NimbusProvider>
        <CodeBlock.Root code={"name: nimbus\nversion: 1"} language="yaml">
          <CodeBlock.Header>
            <CodeBlock.Title>config.yaml</CodeBlock.Title>
            <CodeBlock.Actions>
              <CodeBlock.DownloadTrigger
                fileName="config.yaml"
                onDownload={handleDownload}
              />
            </CodeBlock.Actions>
          </CodeBlock.Header>
          <CodeBlock.Content />
        </CodeBlock.Root>
      </NimbusProvider>
    );

    await user.click(screen.getByRole("button", { name: "Download code" }));

    expect(handleDownload).toHaveBeenCalledTimes(1);
    expect(downloadedNames).toEqual(["config.yaml"]);
    const blob = createObjectURLMock.mock.calls[0][0];
    expect(blob.type).toBe("text/plain;charset=utf-8");
  });
});

/**
 * @docs-section additional-languages
 * @docs-title Adding Languages With createPrismHighlighter
 * @docs-description Create your own highlighter once, with `additionalLanguages` and `aliases`, and give it to your code blocks with `CodeHighlighterProvider`. Use `resolveLanguage` to check whether a highlighter supports a language. Your app needs `refractor` as a dependency to import extra grammars.
 * @docs-order 6
 */
describe("CodeBlock - Additional languages", () => {
  // Create highlighters once, outside of render.
  const highlighter = createPrismHighlighter({
    additionalLanguages: [java],
    aliases: { jsonc: "json" },
  });

  const javaCode = 'public class Hello { String name = "nimbus"; }';

  it("checks which languages a highlighter supports", () => {
    expect(highlighter.resolveLanguage("java")).toBe("java");
    expect(highlighter.resolveLanguage("jsonc")).toBe("json");
    expect(highlighter.resolveLanguage("sh")).toBe("bash");
    expect(createPrismHighlighter().resolveLanguage("java")).toBeUndefined();
  });

  it("highlights the added language inside a provider", () => {
    render(
      <NimbusProvider>
        <CodeHighlighterProvider highlighter={highlighter}>
          <CodeBlock.Root code={javaCode} language="java" aria-label="Java">
            <CodeBlock.Content />
          </CodeBlock.Root>
        </CodeHighlighterProvider>
      </NimbusProvider>
    );

    expect(
      screen
        .getByRole("region", { name: "Java" })
        .querySelector(".token.keyword")
    ).toBeInTheDocument();
  });

  it("creates the highlighter once with useMemo", () => {
    const Example = () => {
      const memoized = useMemo(
        () => createPrismHighlighter({ additionalLanguages: [java] }),
        []
      );
      return (
        <CodeHighlighterProvider highlighter={memoized}>
          <CodeBlock.Root code={javaCode} language="java" aria-label="Memo">
            <CodeBlock.Content />
          </CodeBlock.Root>
        </CodeHighlighterProvider>
      );
    };

    render(
      <NimbusProvider>
        <Example />
      </NimbusProvider>
    );

    expect(
      screen
        .getByRole("region", { name: "Memo" })
        .querySelector(".token.keyword")
    ).toBeInTheDocument();
  });
});

/**
 * @docs-section custom-highlighter
 * @docs-title Using a Custom Highlighter
 * @docs-description Implement the `CodeHighlighter` type to use another engine. `highlight` may return a Promise. The code shows as plain text until the first result is ready. Use the token type names from the "Token types that get colors" list.
 * @docs-order 7
 */
describe("CodeBlock - Custom highlighter", () => {
  const asyncHighlighter: CodeHighlighter = {
    resolveLanguage: (language) => language,
    highlight: async (code) =>
      code
        .split("\n")
        .map((line) =>
          line === "" ? [] : [{ content: line, types: ["keyword"] }]
        ),
  };

  it("shows plain text first and tokens after the Promise resolves", async () => {
    render(
      <NimbusProvider>
        <CodeHighlighterProvider highlighter={asyncHighlighter}>
          <CodeBlock.Root code="a = 1" language="any" aria-label="Async">
            <CodeBlock.Content />
          </CodeBlock.Root>
        </CodeHighlighterProvider>
      </NimbusProvider>
    );

    const region = screen.getByRole("region", { name: "Async" });
    expect(region).toHaveTextContent("a = 1");
    await waitFor(() =>
      expect(region.querySelector(".token.keyword")).toBeInTheDocument()
    );
  });
});
