import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { CodeSnippet, NimbusProvider } from "@commercetools/nimbus";

const renderWithProvider = (ui: React.ReactElement) =>
  render(<NimbusProvider>{ui}</NimbusProvider>);

const longCode = Array.from({ length: 10 }, (_, i) => `line ${i + 1}`).join(
  "\n"
);

/**
 * @docs-section find-snippet
 * @docs-title Find a Snippet in Your Test
 * @docs-description Query a snippet by its role and name. A snippet with a `title` or an `aria-label` is a region.
 * @docs-order 1
 */
describe("CodeSnippet - Find a snippet", () => {
  it("finds the snippet by its title", () => {
    renderWithProvider(
      <CodeSnippet title="button.tsx" language="tsx" code="const a = 1;" />
    );

    expect(
      screen.getByRole("region", { name: "button.tsx" })
    ).toHaveTextContent("const a = 1;");
  });

  it("finds the snippet by its aria-label", () => {
    renderWithProvider(
      <CodeSnippet
        aria-label="Install step"
        language="bash"
        showLanguage={false}
        code="npm install @commercetools/nimbus"
      />
    );

    expect(
      screen.getByRole("region", { name: "Install step" })
    ).toHaveTextContent("npm install @commercetools/nimbus");
  });
});

/**
 * @docs-section copy
 * @docs-title Copy the Code
 * @docs-description The copy button writes the code to the clipboard and calls `onCopy` once after a successful copy.
 * @docs-order 2
 */
describe("CodeSnippet - Copy", () => {
  it("copies the code and calls onCopy", async () => {
    const user = userEvent.setup();
    const handleCopy = vi.fn();
    const code = "const greeting = 'hello';";

    renderWithProvider(
      <CodeSnippet
        title="greeting.js"
        language="js"
        code={code}
        onCopy={handleCopy}
      />
    );

    await user.click(screen.getByRole("button", { name: "Copy code" }));

    await waitFor(() => expect(handleCopy).toHaveBeenCalledTimes(1));
    expect(await navigator.clipboard.readText()).toBe(code);
  });
});

/**
 * @docs-section controlled-expand
 * @docs-title Control the Expanded State
 * @docs-description With `maxLines`, long code starts collapsed. Use `isExpanded` and `onExpandedChange` to keep the state in your app, for example to expand the snippet from your own button.
 * @docs-order 3
 */
describe("CodeSnippet - Controlled expand", () => {
  const ControlledSnippet = () => {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
      <NimbusProvider>
        <button type="button" onClick={() => setIsExpanded(true)}>
          Show all lines
        </button>
        <CodeSnippet
          title="list.txt"
          language="text"
          code={longCode}
          maxLines={3}
          isExpanded={isExpanded}
          onExpandedChange={setIsExpanded}
        />
        <output data-testid="expanded-state">
          {isExpanded ? "expanded" : "collapsed"}
        </output>
      </NimbusProvider>
    );
  };

  it("updates the app state when the user expands the snippet", async () => {
    const user = userEvent.setup();
    render(<ControlledSnippet />);

    expect(screen.getByTestId("expanded-state")).toHaveTextContent("collapsed");

    await user.click(screen.getByRole("button", { name: "Show more" }));

    expect(screen.getByTestId("expanded-state")).toHaveTextContent("expanded");
    expect(
      screen.getByRole("button", { name: "Show less" })
    ).toBeInTheDocument();
  });

  it("expands the snippet from a button in your app", async () => {
    const user = userEvent.setup();
    render(<ControlledSnippet />);

    await user.click(screen.getByRole("button", { name: "Show all lines" }));

    expect(screen.getByTestId("expanded-state")).toHaveTextContent("expanded");
    expect(
      screen.getByRole("button", { name: "Show less" })
    ).toBeInTheDocument();
  });
});
