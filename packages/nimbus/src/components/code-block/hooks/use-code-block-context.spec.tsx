import type { ReactNode } from "react";
import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import { NimbusProvider } from "@commercetools/nimbus";
import { useCodeBlockContext } from "./use-code-block-context";
import { CodeBlockRoot } from "../components/code-block.root";
import type { CodeBlockRootProps } from "../code-block.types";

const renderInRoot = (
  code: string,
  rootProps: Omit<CodeBlockRootProps, "code"> = {}
) =>
  renderHook(() => useCodeBlockContext("Content"), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <NimbusProvider>
        <CodeBlockRoot code={code} language="bash" {...rootProps}>
          {children}
        </CodeBlockRoot>
      </NimbusProvider>
    ),
  });

describe("useCodeBlockContext", () => {
  it("throws an error that names the part outside CodeBlock.Root", () => {
    expect(() => renderHook(() => useCodeBlockContext("Content"))).toThrow(
      "CodeBlock.Content must be used inside CodeBlock.Root"
    );
  });

  it("returns the Root context inside CodeBlock.Root", () => {
    const { result } = renderHook(() => useCodeBlockContext("Content"), {
      wrapper: ({ children }) => (
        <NimbusProvider>
          <CodeBlockRoot code={"a\nb\n"} language="js">
            {children}
          </CodeBlockRoot>
        </NimbusProvider>
      ),
    });

    expect(result.current.code).toBe("a\nb\n");
    expect(result.current.lines).toHaveLength(2);
  });

  it("provides the line options with their defaults", () => {
    const { result } = renderInRoot("a\nb");

    expect(result.current).toMatchObject({
      showLineNumbers: false,
      startLineNumber: 1,
      highlightedLines: undefined,
      addedLines: undefined,
      removedLines: undefined,
      highlightedWords: undefined,
      prompt: undefined,
      wrapLongLines: false,
    });
    expect(result.current.outputLineIndexes.size).toBe(0);
  });

  it("provides the line options of CodeBlock.Root", () => {
    const { result } = renderInRoot("a\nb\nc", {
      showLineNumbers: true,
      startLineNumber: 5,
      highlightedLines: [5],
      addedLines: [6],
      removedLines: [7],
      highlightedWords: ["a"],
      prompt: "$",
      wrapLongLines: true,
    });

    expect(result.current).toMatchObject({
      showLineNumbers: true,
      startLineNumber: 5,
      highlightedLines: [5],
      addedLines: [6],
      removedLines: [7],
      highlightedWords: ["a"],
      prompt: "$",
      wrapLongLines: true,
    });
  });

  it("copies the full code without output lines", () => {
    const { result } = renderInRoot("npm whoami\nalice\n");

    expect(result.current.getCopyText()).toBe("npm whoami\nalice\n");
  });

  it("copies the code without the output lines", () => {
    const { result } = renderInRoot("npm whoami\nalice\nnpm test\nok", {
      outputLines: [2, 4],
    });

    expect([...result.current.outputLineIndexes]).toEqual([1, 3]);
    expect(result.current.getCopyText()).toBe("npm whoami\nnpm test");
  });

  it("resolves the output lines with startLineNumber", () => {
    const { result } = renderInRoot("npm whoami\nalice", {
      startLineNumber: 10,
      outputLines: [11, 12, 9],
    });

    expect([...result.current.outputLineIndexes]).toEqual([1]);
    expect(result.current.getCopyText()).toBe("npm whoami");
  });

  it("copies the full code when every line is an output line", () => {
    const { result } = renderInRoot("added 3 packages\naudited 4 packages", {
      outputLines: [[1, 2]],
    });

    expect(result.current.getCopyText()).toBe(
      "added 3 packages\naudited 4 packages"
    );
  });

  it("copies the full code when every line of CRLF code is an output line", () => {
    const { result } = renderInRoot("added 3 packages\r\naudited\r\n", {
      outputLines: [1, 2],
    });

    expect(result.current.getCopyText()).toBe(
      "added 3 packages\r\naudited\r\n"
    );
  });

  it("leaves out the output lines when only a blank line is left", () => {
    const { result } = renderInRoot("\nalice", { outputLines: [2] });

    expect(result.current.getCopyText()).toBe("");
  });
});
