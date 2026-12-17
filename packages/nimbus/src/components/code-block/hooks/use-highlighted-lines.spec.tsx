import { StrictMode, type ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { Syntax } from "refractor/core";
import { useHighlightedLines } from "./use-highlighted-lines";
import {
  createPrismHighlighter,
  type OnDemandLanguage,
} from "../highlighter/create-prism-highlighter";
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
  const resolve = async (
    code: string,
    lines: CodeLine[] = marked(...code.split("\n"))
  ) => {
    await act(async () => {
      pending.get(code)?.resolve(lines);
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

/**
 * Runs `run` and returns the reasons of every Promise rejection that Node
 * reports as unhandled meanwhile.
 */
const collectUnhandledRejections = async (run: () => Promise<void>) => {
  const reasons: unknown[] = [];
  const onRejection = (reason: unknown) => reasons.push(reason);
  process.on("unhandledRejection", onRejection);
  try {
    await run();
    // Node reports an unhandled rejection once the microtask queue is empty.
    await new Promise((resolve) => setTimeout(resolve, 0));
  } finally {
    process.off("unhandledRejection", onRejection);
  }
  return reasons;
};

/**
 * An on-demand language whose grammar marks the word `HEY` as a keyword.
 * Each test uses its own name, because all highlighters share one grammar
 * registry.
 */
const shoutLanguage = (name: string): OnDemandLanguage => {
  const grammar: Syntax = Object.assign(
    (prism: Parameters<Syntax>[0]) => {
      prism.languages[name] = { keyword: /\bHEY\b/ };
    },
    { displayName: name }
  );
  return { load: () => Promise.resolve({ default: grammar }) };
};

/**
 * Renders the highlighted lines, with one element per typed token, so that
 * the HTML changes when the tokens change.
 */
const Lines = ({ code, language, highlighter }: HookProps) => {
  const lines = useHighlightedLines(code, language, highlighter);
  return (
    <pre>
      {lines.map((line, lineIndex) => (
        <span key={lineIndex}>
          {line.map((token, tokenIndex) => (
            <span key={tokenIndex} className={token.types.join(" ")}>
              {token.content}
            </span>
          ))}
        </span>
      ))}
    </pre>
  );
};

/**
 * Renders `element` to HTML as a server would, runs `beforeHydration`, and
 * then hydrates that HTML. Returns the container and the errors that React
 * recovered from, such as a hydration mismatch.
 */
const hydrateServerHtml = async (
  element: ReactElement,
  beforeHydration: () => Promise<unknown>
) => {
  const container = document.createElement("div");
  container.innerHTML = renderToString(element);
  document.body.appendChild(container);
  await beforeHydration();

  const recoverableErrors: unknown[] = [];
  const root = await act(async () =>
    hydrateRoot(container, element, {
      onRecoverableError: (error) => recoverableErrors.push(error),
    })
  );
  const unmount = async () => {
    await act(async () => root.unmount());
    container.remove();
  };
  return { container, recoverableErrors, unmount };
};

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

    expect(highlighter.highlight).toHaveBeenCalledWith("a\nb\nc", "x", {
      bundledOnly: false,
    });
  });

  it("highlights with the resolved language id", () => {
    const highlighter: CodeHighlighter = {
      resolveLanguage: () => "bash",
      highlight: vi.fn(() => [] as CodeLine[]),
    };
    renderLines({ code: "ls", language: "sh", highlighter });

    expect(highlighter.highlight).toHaveBeenCalledWith("ls", "bash", {
      bundledOnly: false,
    });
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

  it("handles the rejection of a Promise that React discards", async () => {
    // A plain function, not `vi.fn`: `vi.fn` attaches its own handler to a
    // returned Promise, which would hide an unhandled rejection.
    let calls = 0;
    const highlighter: CodeHighlighter = {
      resolveLanguage: (language) => language,
      highlight: () => {
        calls += 1;
        return Promise.reject(new Error("grammar failed"));
      },
    };

    const unhandled = await collectUnhandledRejections(async () => {
      // StrictMode calls the memo twice and discards one of the Promises, so
      // no effect is run for it.
      const { result } = renderHook(
        () => useHighlightedLines("a", "x", highlighter),
        { wrapper: StrictMode }
      );
      await waitFor(() => expect(result.current).toEqual(plain("a")));
    });

    expect(calls).toBe(2);
    expect(unhandled).toEqual([]);
  });

  it("falls back to plain lines when a synchronous highlighter throws", () => {
    const highlighter: CodeHighlighter = {
      resolveLanguage: (language) => language,
      highlight: () => {
        throw new Error("engine failed");
      },
    };
    const { result } = renderLines({
      code: "a\nb",
      language: "x",
      highlighter,
    });

    expect(result.current).toEqual(plain("a", "b"));
  });

  it.each([
    { count: "fewer", lines: marked("a") },
    { count: "more", lines: marked("a", "b", "c") },
  ])(
    "falls back to plain lines when a synchronous result has $count lines than the code",
    ({ lines }) => {
      const highlighter: CodeHighlighter = {
        resolveLanguage: (language) => language,
        highlight: () => lines,
      };
      const { result } = renderLines({
        code: "a\nb",
        language: "x",
        highlighter,
      });

      expect(result.current).toEqual(plain("a", "b"));
    }
  );

  it("falls back to plain lines when an async result has another number of lines", async () => {
    const { highlighter, resolve } = createAsyncHighlighter();
    const { result, rerender } = renderLines({
      code: "a",
      language: "x",
      highlighter,
    });
    await resolve("a");

    rerender({ code: "a\nb", language: "x", highlighter });
    await resolve("a\nb", marked("a"));

    expect(result.current).toEqual(plain("a", "b"));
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

  it("hydrates code in an on-demand language whose grammar loaded meanwhile", async () => {
    const highlighter = createPrismHighlighter({
      onDemand: { hydrateone: shoutLanguage("hydrateone") },
    });
    const element = (
      <Lines code="HEY you" language="hydrateone" highlighter={highlighter} />
    );

    const { container, recoverableErrors, unmount } = await hydrateServerHtml(
      element,
      // Another block on the page loads the grammar before this block
      // hydrates.
      () => Promise.resolve(highlighter.highlight("HEY", "hydrateone"))
    );

    expect(recoverableErrors).toEqual([]);
    await waitFor(() =>
      expect(container.querySelector(".keyword")?.textContent).toBe("HEY")
    );
    await unmount();
  });

  it("hydrates Markdown with a fence in an on-demand language whose grammar loaded meanwhile", async () => {
    const highlighter = createPrismHighlighter({
      onDemand: { hydratetwo: shoutLanguage("hydratetwo") },
    });
    const element = (
      <Lines
        code={"# Title\n\n```hydratetwo\nHEY you\n```"}
        language="markdown"
        highlighter={highlighter}
      />
    );

    const { container, recoverableErrors, unmount } = await hydrateServerHtml(
      element,
      () => Promise.resolve(highlighter.highlight("HEY", "hydratetwo"))
    );

    expect(recoverableErrors).toEqual([]);
    await waitFor(() =>
      expect(container.querySelector(".keyword")?.textContent).toBe("HEY")
    );
    await unmount();
  });
});
