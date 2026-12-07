import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { within, expect, waitFor, userEvent } from "storybook/test";
import java from "refractor/java";
import {
  CodeBlock,
  CodeHighlighterProvider,
  createPrismHighlighter,
  Button,
  Stack,
  type CodeHighlighter,
  type CodeLine,
} from "@commercetools/nimbus";

/**
 * Storybook metadata configuration
 * - title: determines the location in the sidebar
 * - component: references the component being documented
 *
 * Stories in this file cover the highlighting engine: grammars, aliases,
 * custom highlighters and asynchronous highlighters.
 */
const meta: Meta<typeof CodeBlock.Root> = {
  title: "Components/CodeBlock",
  component: CodeBlock.Root,
};

export default meta;
type Story = StoryObj<typeof CodeBlock.Root>;

const getCodeElement = (container: HTMLElement) =>
  container.querySelector<HTMLElement>(".nimbus-code-block__code");

/**
 * Splits code into lines of one token with the given type.
 */
const toTypedLines = (code: string, type: string): CodeLine[] =>
  code
    .split("\n")
    .map((line) => (line === "" ? [] : [{ content: line, types: [type] }]));

/**
 * An asynchronous highlighter whose results resolve only when the play
 * function calls `resolve(code)`, so a story controls the order in which
 * requests finish. Every result types its lines as `async-token`.
 */
const createDeferredHighlighter = () => {
  type Request = {
    promise: Promise<readonly CodeLine[]>;
    resolve: () => void;
  };
  const pending = new Map<string, Request[]>();
  const highlighter: CodeHighlighter = {
    resolveLanguage: (language) => language,
    highlight: (code) => {
      let resolveLines: ((lines: readonly CodeLine[]) => void) | undefined;
      const promise = new Promise<readonly CodeLine[]>((resolve) => {
        resolveLines = resolve;
      });
      const request: Request = {
        promise,
        resolve: () => resolveLines?.(toTypedLines(code, "async-token")),
      };
      // StrictMode can request the same code twice; keep every request.
      pending.set(code, [...(pending.get(code) ?? []), request]);
      return promise;
    },
  };
  return {
    highlighter,
    /** Whether a request for `code` has not been resolved yet. */
    isPending: (code: string) => pending.has(code),
    /** Resolves every pending request for `code` and waits for them. */
    resolve: async (code: string) => {
      const requests = pending.get(code) ?? [];
      pending.delete(code);
      requests.forEach((request) => request.resolve());
      await Promise.all(requests.map((request) => request.promise));
    },
  };
};

/**
 * Waits two animation frames, so React has committed every update that a
 * settled Promise scheduled.
 */
const waitForCommit = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  );

// ---------------------------------------------------------------------------
// BashHighlighting
// ---------------------------------------------------------------------------

/**
 * Shell code is highlighted by the default `bash` grammar.
 */
export const BashHighlighting: Story = {
  render: () => (
    <CodeBlock.Root code="npm install --save foo # note" language="bash">
      <CodeBlock.Content />
    </CodeBlock.Root>
  ),
  play: async ({ canvasElement, step }) => {
    await step("Shell code gets typed tokens", async () => {
      const code = getCodeElement(canvasElement);
      await expect(code?.querySelector(".token.comment")).toHaveTextContent(
        "# note"
      );
      await expect(code).toHaveTextContent("npm install --save foo # note");
    });
  },
};

// ---------------------------------------------------------------------------
// AliasResolvesLanguage
// ---------------------------------------------------------------------------

/**
 * The alias `sh` resolves to the `bash` grammar.
 */
export const AliasResolvesLanguage: Story = {
  render: () => (
    <Stack gap="400">
      <CodeBlock.Root
        code="npm install --save foo # note"
        language="sh"
        aria-label="Alias"
      >
        <CodeBlock.Content />
      </CodeBlock.Root>
      <CodeBlock.Root
        code="npm install --save foo # note"
        language="bash"
        aria-label="Language id"
      >
        <CodeBlock.Content />
      </CodeBlock.Root>
    </Stack>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("sh renders the same tokens as bash", async () => {
      const alias = getCodeElement(
        canvas.getByRole("region", { name: "Alias" })
      );
      const languageId = getCodeElement(
        canvas.getByRole("region", { name: "Language id" })
      );
      await expect(alias?.querySelectorAll(".token").length).toBeGreaterThan(0);
      await expect(alias?.innerHTML).toBe(languageId?.innerHTML);
    });
  },
};

// ---------------------------------------------------------------------------
// AdditionalLanguage
// ---------------------------------------------------------------------------

const javaHighlighter = createPrismHighlighter({ additionalLanguages: [java] });

/**
 * `createPrismHighlighter({ additionalLanguages })` adds grammars, here Java
 * from `refractor/java`, through `CodeHighlighterProvider`.
 */
export const AdditionalLanguage: Story = {
  render: () => (
    <CodeHighlighterProvider highlighter={javaHighlighter}>
      <CodeBlock.Root code="public class Greeter {}" language="java">
        <CodeBlock.Content />
      </CodeBlock.Root>
    </CodeHighlighterProvider>
  ),
  play: async ({ canvasElement, step }) => {
    await step("Java code gets typed tokens", async () => {
      const code = getCodeElement(canvasElement);
      await expect(code?.querySelector(".token.keyword")).toHaveTextContent(
        "public"
      );
    });
  },
};

// ---------------------------------------------------------------------------
// CustomHighlighter
// ---------------------------------------------------------------------------

const customHighlighter: CodeHighlighter = {
  resolveLanguage: () => "custom",
  highlight: (code) => toTypedLines(code, "custom-token"),
};

/**
 * `CodeHighlighterProvider` replaces the default engine with any object that
 * implements `CodeHighlighter`.
 */
export const CustomHighlighter: Story = {
  render: () => (
    <CodeHighlighterProvider highlighter={customHighlighter}>
      <CodeBlock.Root code={"first line\nsecond line"} language="anything">
        <CodeBlock.Content />
      </CodeBlock.Root>
    </CodeHighlighterProvider>
  ),
  play: async ({ canvasElement, step }) => {
    await step("The block uses the custom highlighter's tokens", async () => {
      const tokens = getCodeElement(canvasElement)?.querySelectorAll(
        ".token.custom-token"
      );
      await expect(tokens).toHaveLength(2);
      await expect(tokens?.[1]).toHaveTextContent("second line");
    });
  },
};

// ---------------------------------------------------------------------------
// LanguageNameIgnoresCase
// ---------------------------------------------------------------------------

const tsxSnippet = `const a = <Button variant="primary" />;`;

/**
 * Language names ignore letter case: `"TSX"` highlights like `"tsx"`. The
 * language label shows the value as given.
 */
export const LanguageNameIgnoresCase: Story = {
  render: () => (
    <Stack gap="400">
      <CodeBlock.Root code={tsxSnippet} language="TSX" aria-label="Uppercase">
        <CodeBlock.Header>
          <CodeBlock.LanguageLabel />
        </CodeBlock.Header>
        <CodeBlock.Content />
      </CodeBlock.Root>
      <CodeBlock.Root code={tsxSnippet} language="tsx" aria-label="Lowercase">
        <CodeBlock.Content />
      </CodeBlock.Root>
    </Stack>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const uppercase = canvas.getByRole("region", { name: "Uppercase" });
    const lowercase = canvas.getByRole("region", { name: "Lowercase" });

    await step("TSX renders the same tokens as tsx", async () => {
      const code = getCodeElement(uppercase);
      await expect(code?.querySelectorAll(".token").length).toBeGreaterThan(0);
      await expect(code?.innerHTML).toBe(getCodeElement(lowercase)?.innerHTML);
    });

    await step("The language label shows the language as given", async () => {
      await expect(
        uppercase.querySelector(".nimbus-code-block__languageLabel")
      ).toHaveTextContent("TSX");
    });
  },
};

// ---------------------------------------------------------------------------
// AsyncHighlighter
// ---------------------------------------------------------------------------

let slowHighlighter: ReturnType<typeof createDeferredHighlighter>;

/**
 * An asynchronous highlighter: the code is shown as plain text until the
 * Promise resolves, then as tokens.
 */
export const AsyncHighlighter: Story = {
  beforeEach: () => {
    slowHighlighter = createDeferredHighlighter();
  },
  render: () => (
    <CodeHighlighterProvider highlighter={slowHighlighter.highlighter}>
      <CodeBlock.Root code="const slow = 1;" language="any">
        <CodeBlock.Content />
      </CodeBlock.Root>
    </CodeHighlighterProvider>
  ),
  play: async ({ canvasElement, step }) => {
    const code = getCodeElement(canvasElement);

    await step("The full code is visible as plain text first", async () => {
      await expect(code?.textContent).toBe("const slow = 1;");
      await expect(code?.querySelector(".token")).toBeNull();
    });

    await step("Tokens replace the plain text when resolved", async () => {
      await slowHighlighter.resolve("const slow = 1;");
      await waitFor(() =>
        expect(code?.querySelector(".token.async-token")).toHaveTextContent(
          "const slow = 1;"
        )
      );
      await expect(code?.textContent).toBe("const slow = 1;");
    });
  },
};

// ---------------------------------------------------------------------------
// AsyncOutdatedResult
// ---------------------------------------------------------------------------

let racingHighlighter: ReturnType<typeof createDeferredHighlighter>;

const AsyncOutdatedExample = () => {
  const [code, setCode] = useState("first request");
  return (
    <CodeHighlighterProvider highlighter={racingHighlighter.highlighter}>
      <Stack gap="400" alignItems="flex-start">
        <Button onPress={() => setCode("second request")}>Change code</Button>
        <CodeBlock.Root code={code} language="any">
          <CodeBlock.Content />
        </CodeBlock.Root>
      </Stack>
    </CodeHighlighterProvider>
  );
};

/**
 * When the code changes while a request is pending, the new code shows right
 * away, and the older result is discarded even if it resolves last.
 */
export const AsyncOutdatedResult: Story = {
  beforeEach: () => {
    racingHighlighter = createDeferredHighlighter();
  },
  render: () => <AsyncOutdatedExample />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step(
      "Change the code while the first request is pending",
      async () => {
        await expect(getCodeElement(canvasElement)?.textContent).toBe(
          "first request"
        );
        await userEvent.click(
          canvas.getByRole("button", { name: "Change code" })
        );
        await expect(racingHighlighter.isPending("first request")).toBe(true);
        await expect(racingHighlighter.isPending("second request")).toBe(true);
        await expect(getCodeElement(canvasElement)?.textContent).toBe(
          "second request"
        );
      }
    );

    await step("The newer result is shown when it resolves", async () => {
      await racingHighlighter.resolve("second request");
      await waitFor(() =>
        expect(
          getCodeElement(canvasElement)?.querySelector(".token.async-token")
        ).toHaveTextContent("second request")
      );
    });

    await step("The older result, resolving later, is discarded", async () => {
      await racingHighlighter.resolve("first request");
      await waitForCommit();
      const code = getCodeElement(canvasElement);
      await expect(code?.textContent).toBe("second request");
      await expect(code?.querySelector(".token.async-token")).toHaveTextContent(
        "second request"
      );
    });
  },
};

// ---------------------------------------------------------------------------
// AsyncStreaming
// ---------------------------------------------------------------------------

let streamingHighlighter: ReturnType<typeof createDeferredHighlighter>;

const firstLine = "const a = 1;";
const appendedLine = 'const next = "streamed";';

const AsyncStreamingExample = () => {
  const [code, setCode] = useState(firstLine);
  return (
    <CodeHighlighterProvider highlighter={streamingHighlighter.highlighter}>
      <Stack gap="400" alignItems="flex-start">
        <Button
          onPress={() => setCode((previous) => `${previous}\n${appendedLine}`)}
        >
          Append line
        </Button>
        <CodeBlock.Root code={code} language="any">
          <CodeBlock.Content />
        </CodeBlock.Root>
      </Stack>
    </CodeHighlighterProvider>
  );
};

/**
 * Streamed code with an asynchronous highlighter: every update shows the new
 * code right away. Unchanged lines keep their tokens until the new result
 * arrives; new lines are plain text until then.
 */
export const AsyncStreaming: Story = {
  beforeEach: () => {
    streamingHighlighter = createDeferredHighlighter();
  },
  render: () => <AsyncStreamingExample />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const getLineElements = () =>
      Array.from(
        canvasElement.querySelectorAll<HTMLElement>(".nimbus-code-block__line")
      );

    await step("The first result highlights the first line", async () => {
      await streamingHighlighter.resolve(firstLine);
      await waitFor(() =>
        expect(
          getLineElements()[0].querySelector(".token.async-token")
        ).toHaveTextContent(firstLine)
      );
    });

    await step("An appended line shows right away, as plain text", async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Append line" })
      );
      const [first, second] = getLineElements();
      await expect(getCodeElement(canvasElement)?.textContent).toBe(
        `${firstLine}\n${appendedLine}`
      );
      await expect(first.querySelector(".token.async-token")).toHaveTextContent(
        firstLine
      );
      await expect(second).toHaveTextContent(appendedLine);
      await expect(second.querySelector(".token")).toBeNull();
    });

    await step("The new result highlights both lines", async () => {
      await streamingHighlighter.resolve(`${firstLine}\n${appendedLine}`);
      await waitFor(() =>
        expect(
          getLineElements()[1].querySelector(".token.async-token")
        ).toHaveTextContent(appendedLine)
      );
      await expect(getCodeElement(canvasElement)?.textContent).toBe(
        `${firstLine}\n${appendedLine}`
      );
    });
  },
};
