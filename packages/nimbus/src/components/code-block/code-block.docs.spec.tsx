import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { CodeBlock, NimbusProvider } from "@commercetools/nimbus";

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
 * @docs-section on-demand-languages
 * @docs-title Testing Code in a Language That Loads on Demand
 * @docs-description Java, PHP and C# are highlighted after their grammar has loaded, the first time a block uses the language. The code is visible as plain text at once, so a test can find it right away. Wait for the highlighting only when the test needs it.
 * @docs-order 6
 */
describe("CodeBlock - Languages that load on demand", () => {
  const javaCode = 'public class Hello { String name = "nimbus"; }';

  it("shows the code at once and highlights it after the grammar loads", async () => {
    render(
      <NimbusProvider>
        <CodeBlock.Root code={javaCode} language="java" aria-label="Java">
          <CodeBlock.Content />
        </CodeBlock.Root>
      </NimbusProvider>
    );

    const region = screen.getByRole("region", { name: "Java" });
    expect(region).toHaveTextContent(javaCode);
    await waitFor(() =>
      expect(region.querySelector(".token.keyword")).toBeInTheDocument()
    );
  });
});
