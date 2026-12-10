import type { Meta, StoryObj } from "@storybook/react-vite";
import { within, expect, waitFor } from "storybook/test";
import { CodeBlock, Stack } from "@commercetools/nimbus";

/**
 * Storybook metadata configuration
 * - title: determines the location in the sidebar
 * - component: references the component being documented
 *
 * Stories in this file cover highlighting: grammars in the bundle, grammars
 * that load on demand, aliases and letter case.
 */
const meta: Meta<typeof CodeBlock.Root> = {
  title: "Components/CodeBlock",
  component: CodeBlock.Root,
};

export default meta;
type Story = StoryObj<typeof CodeBlock.Root>;

const getCodeElement = (container: HTMLElement) =>
  container.querySelector<HTMLElement>(".nimbus-code-block__code");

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
// OnDemandLanguage
// ---------------------------------------------------------------------------

/**
 * Java, PHP and C# load their grammar the first time a block uses them. The
 * code is visible as plain text until the grammar has loaded. `cs` is an
 * alias of `csharp`. A Markdown fence in one of these languages is
 * highlighted with that grammar.
 */
export const OnDemandLanguage: Story = {
  render: () => (
    <Stack gap="400">
      <CodeBlock.Root
        code="public class Greeter {}"
        language="java"
        aria-label="Java"
      >
        <CodeBlock.Content />
      </CodeBlock.Root>
      <CodeBlock.Root
        code={'<?php echo "nimbus";'}
        language="php"
        aria-label="PHP"
      >
        <CodeBlock.Content />
      </CodeBlock.Root>
      <CodeBlock.Root
        code={'var name = "nimbus";'}
        language="cs"
        aria-label="C# alias"
      >
        <CodeBlock.Content />
      </CodeBlock.Root>
      <CodeBlock.Root
        code={"# Greeter\n\n```java\npublic class Greeter {}\n```"}
        language="markdown"
        aria-label="Markdown with a Java fence"
      >
        <CodeBlock.Content />
      </CodeBlock.Root>
    </Stack>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const getCode = (name: string) =>
      getCodeElement(canvas.getByRole("region", { name }));

    await step("The code of every block is visible", async () => {
      await expect(getCode("Java")).toHaveTextContent(
        "public class Greeter {}"
      );
      await expect(getCode("PHP")).toHaveTextContent('<?php echo "nimbus";');
      await expect(getCode("C# alias")).toHaveTextContent(
        'var name = "nimbus";'
      );
    });

    await step(
      "Every block gets typed tokens after its grammar loads",
      async () => {
        await waitFor(() =>
          expect(
            getCode("Java")?.querySelector(".token.keyword")
          ).toHaveTextContent("public")
        );
        await waitFor(() =>
          expect(
            getCode("PHP")?.querySelectorAll(".token").length
          ).toBeGreaterThan(0)
        );
        await waitFor(() =>
          expect(
            getCode("C# alias")?.querySelector(".token.keyword")
          ).toHaveTextContent("var")
        );
        await waitFor(() =>
          expect(
            getCode("Markdown with a Java fence")?.querySelector(
              ".token.language-java.keyword"
            )
          ).toHaveTextContent("public")
        );
      }
    );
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
