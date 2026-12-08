import { describe, it, expect, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useHighlightedLines } from "./use-highlighted-lines";
import { createPrismHighlighter } from "../highlighter/create-prism-highlighter";
import type {
  CodeHighlighter,
  CodeLine,
} from "../highlighter/code-highlighter.types";

const plain = (...lines: string[]): CodeLine[] =>
  lines.map((line) => (line === "" ? [] : [{ content: line, types: [] }]));

const marked = (...lines: string[]): CodeLine[] =>
  lines.map((line) => [{ content: line, types: ["marked"] }]);

/**
 * Joins lines of tokens back into code, to compare the visible text.
 */
const toText = (lines: readonly CodeLine[]): string =>
  lines.map((line) => line.map((token) => token.content).join("")).join("\n");

/**
 * A highlighter whose results settle only when the test calls `resolve` or
 * `reject`.
 */
const createAsyncHighlighter = () => {
  const pending = new Map<
    string,
    { resolve: (lines: CodeLine[]) => void; reject: (error: Error) => void }
  >();
  const highlighter: CodeHighlighter = {
    resolveLanguage: (language) => language,
    highlight: vi.fn(
      (code: string) =>
        new Promise<readonly CodeLine[]>((resolve, reject) => {
          pending.set(code, { resolve, reject });
        })
    ),
  };
  const resolve = async (code: string) => {
    await act(async () => {
      pending.get(code)?.resolve(marked(...code.split("\n")));
    });
  };
  const reject = async (code: string) => {
    await act(async () => {
      pending.get(code)?.reject(new Error("grammar failed to load"));
    });
  };
  return { highlighter, resolve, reject };
};

type HookProps = {
  code: string;
  language?: string;
  highlighter: CodeHighlighter;
};

const renderLines = (initialProps: HookProps) =>
  renderHook(
    ({ code, language, highlighter }: HookProps) =>
      useHighlightedLines(code, language, highlighter),
    { initialProps }
  );

describe("useHighlightedLines", () => {
  const prism = createPrismHighlighter();

  it("returns highlighted lines from a synchronous highlighter", () => {
    const { result } = renderLines({
      code: "const a = 1;\n",
      language: "tsx",
      highlighter: prism,
    });

    expect(result.current).toHaveLength(1);
    expect(result.current[0][0]).toEqual({
      content: "const",
      types: ["keyword"],
    });
  });

  it("normalizes line breaks before highlighting", () => {
    const highlighter: CodeHighlighter = {
      resolveLanguage: (language) => language,
      highlight: vi.fn(() => [] as CodeLine[]),
    };
    renderLines({ code: "a\r\nb\rc\n", language: "x", highlighter });

    expect(highlighter.highlight).toHaveBeenCalledWith("a\nb\nc", "x");
  });

  it("highlights with the resolved language id", () => {
    const highlighter: CodeHighlighter = {
      resolveLanguage: () => "bash",
      highlight: vi.fn(() => [] as CodeLine[]),
    };
    renderLines({ code: "ls", language: "sh", highlighter });

    expect(highlighter.highlight).toHaveBeenCalledWith("ls", "bash");
  });

  it("returns plain lines without a language", () => {
    const { result } = renderLines({ code: "a\n\nb", highlighter: prism });

    expect(result.current).toEqual(plain("a", "", "b"));
  });

  it("returns plain lines for an unsupported language", () => {
    const { result } = renderLines({
      code: "const a",
      language: "brainfuck",
      highlighter: prism,
    });

    expect(result.current).toEqual(plain("const a"));
  });

  it("returns no lines for empty code", () => {
    const { result } = renderLines({
      code: "",
      language: "tsx",
      highlighter: prism,
    });

    expect(result.current).toEqual([]);
  });

  it("memoizes by code, language and highlighter", () => {
    const highlighter: CodeHighlighter = {
      resolveLanguage: (language) => language,
      highlight: vi.fn(() => plain("a")),
    };
    const { result, rerender } = renderLines({
      code: "a",
      language: "x",
      highlighter,
    });
    const first = result.current;

    rerender({ code: "a", language: "x", highlighter });

    expect(result.current).toBe(first);
    expect(highlighter.highlight).toHaveBeenCalledTimes(1);
  });

  it("shows plain lines until an async result arrives", async () => {
    const { highlighter, resolve } = createAsyncHighlighter();
    const { result } = renderLines({
      code: "a\nb",
      language: "x",
      highlighter,
    });

    expect(result.current).toEqual(plain("a", "b"));

    await resolve("a\nb");

    expect(result.current).toEqual(marked("a", "b"));
  });

  it("shows the new code right away while a new result is pending", async () => {
    const { highlighter, resolve } = createAsyncHighlighter();
    const { result, rerender } = renderLines({
      code: "a",
      language: "x",
      highlighter,
    });
    await resolve("a");

    rerender({ code: "b", language: "x", highlighter });

    expect(result.current).toEqual(plain("b"));

    await resolve("b");

    expect(result.current).toEqual(marked("b"));
  });

  it("reuses the tokens of unchanged lines while a result is pending", async () => {
    const { highlighter, resolve } = createAsyncHighlighter();
    const { result, rerender } = renderLines({
      code: "a\nb",
      language: "x",
      highlighter,
    });
    await resolve("a\nb");

    rerender({ code: "a\nc\nd", language: "x", highlighter });

    expect(result.current).toEqual([...marked("a"), ...plain("c", "d")]);
    expect(toText(result.current)).toBe("a\nc\nd");

    await resolve("a\nc\nd");

    expect(result.current).toEqual(marked("a", "c", "d"));
  });

  it("keeps highlighted lines while streamed lines are appended", async () => {
    const { highlighter, resolve } = createAsyncHighlighter();
    const { result, rerender } = renderLines({
      code: "a",
      language: "x",
      highlighter,
    });
    await resolve("a");

    rerender({ code: "a\nb", language: "x", highlighter });
    expect(result.current).toEqual([...marked("a"), ...plain("b")]);

    rerender({ code: "a\nb\nc", language: "x", highlighter });
    expect(result.current).toEqual([...marked("a"), ...plain("b", "c")]);
  });

  it("reuses tokens only for the same text at the same index", async () => {
    const { highlighter, resolve } = createAsyncHighlighter();
    const { result, rerender } = renderLines({
      code: "a\nb",
      language: "x",
      highlighter,
    });
    await resolve("a\nb");

    rerender({ code: "x\na\nb", language: "x", highlighter });

    expect(result.current).toEqual(plain("x", "a", "b"));
  });

  it("does not reuse tokens of another language while a result is pending", async () => {
    const { highlighter, resolve } = createAsyncHighlighter();
    const { result, rerender } = renderLines({
      code: "a",
      language: "x",
      highlighter,
    });
    await resolve("a");

    rerender({ code: "a", language: "y", highlighter });

    expect(result.current).toEqual(plain("a"));

    await resolve("a");

    expect(result.current).toEqual(marked("a"));
  });

  it("does not reuse tokens of another highlighter while a result is pending", async () => {
    const first = createAsyncHighlighter();
    const second = createAsyncHighlighter();
    const { result, rerender } = renderLines({
      code: "a",
      language: "x",
      highlighter: first.highlighter,
    });
    await first.resolve("a");

    rerender({ code: "a", language: "x", highlighter: second.highlighter });

    expect(result.current).toEqual(plain("a"));
  });

  it("falls back to plain lines when a newer async result fails", async () => {
    const { highlighter, resolve, reject } = createAsyncHighlighter();
    const { result, rerender } = renderLines({
      code: "a",
      language: "x",
      highlighter,
    });
    await resolve("a");

    rerender({ code: "a\nb", language: "x", highlighter });
    await reject("a\nb");

    expect(result.current).toEqual(plain("a", "b"));
  });

  it("does not reuse tokens of a discarded result", async () => {
    const { highlighter, resolve } = createAsyncHighlighter();
    const { result, rerender } = renderLines({
      code: "a\nb",
      language: "x",
      highlighter,
    });
    rerender({ code: "a\nc", language: "x", highlighter });

    await resolve("a\nb");

    expect(result.current).toEqual(plain("a", "c"));
  });

  it("discards outdated async results", async () => {
    const { highlighter, resolve } = createAsyncHighlighter();
    const { result, rerender } = renderLines({
      code: "a",
      language: "x",
      highlighter,
    });
    rerender({ code: "b", language: "x", highlighter });

    await resolve("b");
    await resolve("a");

    expect(result.current).toEqual(marked("b"));
  });

  it("falls back to plain lines when an async highlighter fails", async () => {
    const highlighter: CodeHighlighter = {
      resolveLanguage: (language) => language,
      highlight: () => Promise.reject(new Error("grammar failed to load")),
    };
    const { result } = renderLines({ code: "a", language: "x", highlighter });

    await waitFor(() => expect(result.current).toEqual(plain("a")));
  });

  it("returns sync results right away after an async highlighter", async () => {
    const { highlighter, resolve } = createAsyncHighlighter();
    const { result, rerender } = renderLines({
      code: "const a",
      language: "x",
      highlighter,
    });
    await resolve("const a");

    rerender({ code: "const a", language: "tsx", highlighter: prism });

    expect(result.current[0][0]).toEqual({
      content: "const",
      types: ["keyword"],
    });
  });
});
