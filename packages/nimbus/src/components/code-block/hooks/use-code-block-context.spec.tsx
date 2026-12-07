import type { ReactNode } from "react";
import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import { NimbusProvider } from "@commercetools/nimbus";
import { useCodeBlockContext } from "./use-code-block-context";
import { CodeBlockRoot } from "../components/code-block.root";

const renderInRoot = (code: string) =>
  renderHook(() => useCodeBlockContext("Content"), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <NimbusProvider>
        <CodeBlockRoot code={code} language="bash">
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

  it("copies the full code without registered output lines", () => {
    const { result } = renderInRoot("npm whoami\nalice\n");

    expect(result.current.getCopyText()).toBe("npm whoami\nalice\n");
  });

  it("copies the code without the registered output lines", () => {
    const { result } = renderInRoot("npm whoami\nalice\nnpm test\nok");

    result.current.registerOutputLines(new Set([1, 3]));

    expect(result.current.getCopyText()).toBe("npm whoami\nnpm test");
  });

  it("copies the full code again after the output lines are removed", () => {
    const { result } = renderInRoot("npm whoami\nalice");

    const unregister = result.current.registerOutputLines(new Set([1]));
    unregister();

    expect(result.current.getCopyText()).toBe("npm whoami\nalice");
  });

  it("keeps a newer registration when an older one is removed", () => {
    const { result } = renderInRoot("a\nb\nc");

    const unregisterFirst = result.current.registerOutputLines(new Set([1]));
    result.current.registerOutputLines(new Set([2]));
    unregisterFirst();

    expect(result.current.getCopyText()).toBe("a\nb");
  });
});
