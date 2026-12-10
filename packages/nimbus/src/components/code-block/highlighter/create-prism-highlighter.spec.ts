import { describe, it, expect, vi } from "vitest";
import type { Syntax } from "refractor/core";
import {
  createPrismHighlighter,
  defaultCodeLanguages,
  onDemandCodeLanguages,
  type OnDemandLanguage,
} from "./create-prism-highlighter";
import type { CodeLine } from "./code-highlighter.types";

/**
 * The prism highlighter is synchronous for loaded languages; this narrows the
 * return type.
 */
const highlightSync = (
  code: string,
  language: string,
  highlighter = createPrismHighlighter(),
  options?: { bundledOnly?: boolean }
): readonly CodeLine[] => {
  const result = highlighter.highlight(code, language, options);
  if (result instanceof Promise) throw new Error("Expected a sync result");
  return result;
};

const joinLines = (lines: readonly CodeLine[]): string =>
  lines.map((line) => line.map((token) => token.content).join("")).join("\n");

const hasTypedToken = (lines: readonly CodeLine[]): boolean =>
  lines.some((line) => line.some((token) => token.types.length > 0));

/**
 * An on-demand language whose grammar marks the word `HEY` as a keyword.
 * Each test uses its own name, because all highlighters share one grammar
 * registry.
 */
const loadGrammar = (name: string): OnDemandLanguage => {
  const grammar: Syntax = Object.assign(
    (prism: Parameters<Syntax>[0]) => {
      prism.languages[name] = { keyword: /\bHEY\b/ };
    },
    { displayName: name }
  );
  return { load: vi.fn(() => Promise.resolve({ default: grammar })) };
};

describe("createPrismHighlighter", () => {
  it("lists the default languages", () => {
    expect(defaultCodeLanguages).toEqual([
      "tsx",
      "typescript",
      "javascript",
      "jsx",
      "json",
      "css",
      "markup",
      "bash",
      "yaml",
      "graphql",
      "diff",
      "sql",
      "markdown",
      "http",
    ]);
  });

  it.each([
    ["tsx", 'const a = <Button variant="primary">Hi</Button>;\n\nexport {};'],
    ["json", '{\n  "a": [1, true, null],\n  "b": "x"\n}'],
    ["bash", "npm install \\\n  --save foo # note\necho $HOME"],
    ["markdown", "# Title\n\n```js\nconst a = 1;\n```\n"],
    ["diff", "- old\n+ new\n  same"],
    ["brainfuck", "++[>+<-]\n"],
  ])("reproduces the input lines for %s", (language, code) => {
    expect(joinLines(highlightSync(code, language))).toBe(code);
  });

  it("splits a multi-line block comment into one token per line", () => {
    const lines = highlightSync("/* one\n two\n three */", "javascript");

    expect(lines).toHaveLength(3);
    for (const line of lines) {
      expect(line).toHaveLength(1);
      expect(line[0].types).toContain("comment");
      expect(line[0].content).not.toMatch(/[\r\n]/);
    }
  });

  it("keeps the token types of all ancestor elements", () => {
    const [line] = highlightSync("<div />", "tsx");
    const bracket = line.find((token) => token.content === "<");

    expect(bracket?.types).toEqual(["tag", "tag", "punctuation"]);
  });

  it("splits CRLF and CR line breaks", () => {
    expect(highlightSync("a\r\nb\rc", "javascript")).toHaveLength(3);
    expect(highlightSync("a\r\nb\rc", "plaintext")).toHaveLength(3);
  });

  it("highlights shell code", () => {
    const lines = highlightSync("npm install --save foo # note", "bash");

    expect(hasTypedToken(lines)).toBe(true);
  });

  it.each([
    ["ts", "typescript"],
    ["js", "javascript"],
    ["html", "markup"],
    ["xml", "markup"],
    ["svg", "markup"],
    ["sh", "bash"],
    ["shell", "bash"],
    ["zsh", "bash"],
    ["console", "bash"],
    ["terminal", "bash"],
    ["curl", "bash"],
    ["yml", "yaml"],
    ["md", "markdown"],
    ["gql", "graphql"],
  ])("resolves the alias %s to %s", (alias, language) => {
    expect(createPrismHighlighter().resolveLanguage(alias)).toBe(language);
  });

  it("highlights an alias with the grammar of its language", () => {
    const code = "npm install --save foo # note";

    expect(highlightSync(code, "sh")).toEqual(highlightSync(code, "bash"));
  });

  it.each([
    ["TSX", "tsx"],
    ["Json", "json"],
    ["JavaScript", "javascript"],
    ["YML", "yaml"],
    ["Sh", "bash"],
    ["HTML", "markup"],
  ])("resolves %s like its lowercase form, to %s", (language, languageId) => {
    const highlighter = createPrismHighlighter();

    expect(highlighter.resolveLanguage(language)).toBe(languageId);
    expect(highlighter.resolveLanguage(language.toLowerCase())).toBe(
      languageId
    );
  });

  it("highlights a language name in any letter case", () => {
    const code = "const a = <Button />;";

    expect(highlightSync(code, "TSX")).toEqual(highlightSync(code, "tsx"));
  });

  it.each(["PlainText", "TEXT", "Txt"])(
    "treats the plain-text name %s as plain text",
    (language) => {
      const highlighter = createPrismHighlighter();

      expect(highlighter.resolveLanguage(language)).toBeUndefined();
      expect(highlightSync("const a = 1;", language, highlighter)).toEqual([
        [{ content: "const a = 1;", types: [] }],
      ]);
    }
  );

  it.each(["plaintext", "text", "txt", "brainfuck", ""])(
    "returns plain tokens for the language %j",
    (language) => {
      const highlighter = createPrismHighlighter();
      const lines = highlightSync("const a = 1;", language, highlighter);

      expect(highlighter.resolveLanguage(language)).toBeUndefined();
      expect(lines).toEqual([[{ content: "const a = 1;", types: [] }]]);
    }
  );

  it("returns one empty line for empty code", () => {
    expect(highlightSync("", "tsx")).toEqual([[]]);
    expect(highlightSync("", "plaintext")).toEqual([[]]);
  });

  it("lists the on-demand languages", () => {
    expect(Object.keys(onDemandCodeLanguages)).toEqual([
      "csharp",
      "java",
      "php",
    ]);
  });

  it.each(Object.entries(onDemandCodeLanguages))(
    "lists the id and aliases of the %s grammar",
    async (languageId, language) => {
      const { default: grammar } = await language.load();

      expect(grammar.displayName).toBe(languageId);
      expect([...(language.aliases ?? [])].sort()).toEqual(
        [...(grammar.aliases ?? [])].sort()
      );
    }
  );

  it.each([
    ["java", "java"],
    ["Java", "java"],
    ["php", "php"],
    ["csharp", "csharp"],
    ["cs", "csharp"],
    ["DotNet", "csharp"],
  ])(
    "resolves the on-demand language %s to %s before it is loaded",
    (language, languageId) => {
      expect(createPrismHighlighter().resolveLanguage(language)).toBe(
        languageId
      );
    }
  );

  it.each([
    ["java", 'public class A {\n  String name = "nimbus";\n}'],
    ["php", '<?php\necho "nimbus";'],
    ["csharp", 'var name = "nimbus";\nConsole.WriteLine(name);'],
  ])("loads and highlights %s", async (language, code) => {
    const highlighter = createPrismHighlighter();
    const lines = await highlighter.highlight(code, language);

    expect(joinLines(lines)).toBe(code);
    expect(hasTypedToken(lines)).toBe(true);
    // Once loaded, the language is highlighted synchronously.
    expect(highlightSync(code, language, highlighter)).toEqual(lines);
  });

  it("returns a Promise while a grammar loads, and sync lines afterwards", async () => {
    const highlighter = createPrismHighlighter({
      onDemand: { shoutone: loadGrammar("shoutone") },
    });

    const pending = highlighter.highlight("HEY you", "shoutone");

    expect(pending).toBeInstanceOf(Promise);
    expect(hasTypedToken(await pending)).toBe(true);
    expect(hasTypedToken(highlightSync("HEY", "shoutone", highlighter))).toBe(
      true
    );
  });

  it("loads a grammar once for several highlights", async () => {
    const language = loadGrammar("shouttwo");
    const highlighter = createPrismHighlighter({
      onDemand: { shouttwo: language },
    });

    await Promise.all([
      highlighter.highlight("HEY", "shouttwo"),
      highlighter.highlight("HEY you", "shouttwo"),
    ]);

    expect(language.load).toHaveBeenCalledTimes(1);
  });

  it("loads a grammar again after a failed load", async () => {
    const language = loadGrammar("shoutthree");
    vi.mocked(language.load).mockRejectedValueOnce(new Error("offline"));
    const highlighter = createPrismHighlighter({
      onDemand: { shoutthree: language },
    });

    await expect(highlighter.highlight("HEY", "shoutthree")).rejects.toThrow(
      "offline"
    );
    const lines = await highlighter.highlight("HEY", "shoutthree");

    expect(hasTypedToken(lines)).toBe(true);
    expect(language.load).toHaveBeenCalledTimes(2);
  });

  it("loads a grammar again after its registration failed", async () => {
    const language = loadGrammar("shoutfour");
    // A module without a grammar function: registering it throws.
    vi.mocked(language.load).mockResolvedValueOnce({
      default: {} as Syntax,
    });
    const highlighter = createPrismHighlighter({
      onDemand: { shoutfour: language },
    });

    await expect(highlighter.highlight("HEY", "shoutfour")).rejects.toThrow();
    const lines = await highlighter.highlight("HEY", "shoutfour");

    expect(hasTypedToken(lines)).toBe(true);
    expect(language.load).toHaveBeenCalledTimes(2);
  });

  it("returns plain lines for an on-demand language with bundledOnly", async () => {
    const language = loadGrammar("shoutfive");
    const highlighter = createPrismHighlighter({
      onDemand: { shoutfive: language },
    });

    expect(
      highlightSync("HEY", "shoutfive", highlighter, { bundledOnly: true })
    ).toEqual([[{ content: "HEY", types: [] }]]);
    expect(language.load).not.toHaveBeenCalled();

    // Also when the grammar has loaded.
    await highlighter.highlight("HEY", "shoutfive");

    expect(
      highlightSync("HEY", "shoutfive", highlighter, { bundledOnly: true })
    ).toEqual([[{ content: "HEY", types: [] }]]);
  });

  it("highlights a bundled language with bundledOnly", () => {
    const code = "const a = 1;";

    expect(
      highlightSync(code, "tsx", createPrismHighlighter(), {
        bundledOnly: true,
      })
    ).toEqual(highlightSync(code, "tsx"));
  });

  it("loads the grammar of a Markdown fence in an on-demand language", async () => {
    const language = loadGrammar("shoutsix");
    const highlighter = createPrismHighlighter({
      onDemand: { shoutsix: language },
    });
    const code = "# Title\n\n```shoutsix\nHEY you\n```";

    const pending = highlighter.highlight(code, "markdown");

    expect(pending).toBeInstanceOf(Promise);
    const lines = await pending;
    expect(joinLines(lines)).toBe(code);
    expect(lines[3]).toContainEqual({
      content: "HEY",
      types: ["code", "code-block", "language-shoutsix", "keyword"],
    });
    expect(highlightSync(code, "markdown", highlighter)).toEqual(lines);
    expect(language.load).toHaveBeenCalledTimes(1);
  });

  it.each(["java", "C#", "cs", "dotnet", "php"])(
    "highlights a Markdown fence named %s",
    async (fence) => {
      const code = "```" + fence + "\nclass A { }\n```";
      const lines = await createPrismHighlighter().highlight(code, "markdown");

      expect(joinLines(lines)).toBe(code);
      expect(lines[1].some((token) => token.types.includes("keyword"))).toBe(
        true
      );
    }
  );

  it("returns plain lines for Markdown with an on-demand fence with bundledOnly", async () => {
    const language = loadGrammar("shoutseven");
    const highlighter = createPrismHighlighter({
      onDemand: { shoutseven: language },
    });
    const code = "# Title\n```shoutseven\nHEY\n```";
    const plainLines = [
      [{ content: "# Title", types: [] }],
      [{ content: "```shoutseven", types: [] }],
      [{ content: "HEY", types: [] }],
      [{ content: "```", types: [] }],
    ];

    expect(
      highlightSync(code, "markdown", highlighter, { bundledOnly: true })
    ).toEqual(plainLines);
    expect(language.load).not.toHaveBeenCalled();

    // Also when the grammar of the fence has loaded.
    await highlighter.highlight("HEY", "shoutseven");

    expect(
      highlightSync(code, "markdown", highlighter, { bundledOnly: true })
    ).toEqual(plainLines);
  });

  it("highlights Markdown with a bundled fence with bundledOnly", () => {
    const code = "# Title\n```js\nconst a = 1;\n```";

    expect(
      highlightSync(code, "markdown", createPrismHighlighter(), {
        bundledOnly: true,
      })
    ).toEqual(highlightSync(code, "markdown"));
  });

  it("does not change global objects", async () => {
    const globalKeys = Object.keys(globalThis);
    // `shouteight` is loaded for the first time here; `java` may have been
    // loaded by an earlier test.
    await createPrismHighlighter({
      onDemand: { shouteight: loadGrammar("shouteight") },
    }).highlight("HEY", "shouteight");
    await createPrismHighlighter().highlight("public class A {}", "java");

    expect(Object.keys(globalThis)).toEqual(globalKeys);
    expect("Prism" in globalThis).toBe(false);
  });

  it("does not throw for an unterminated string", () => {
    const code = 'const a = "open\nconst b = 1;';

    expect(joinLines(highlightSync(code, "tsx"))).toBe(code);
  });
});
