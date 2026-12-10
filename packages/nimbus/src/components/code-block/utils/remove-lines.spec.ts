import { describe, it, expect } from "vitest";
import { removeLines } from "./remove-lines";

describe("removeLines", () => {
  it("returns the code unchanged without line indexes", () => {
    expect(removeLines("a\r\nb\n", new Set())).toBe("a\r\nb\n");
  });

  it("removes the lines at the given indexes", () => {
    expect(removeLines("npm whoami\nalice", new Set([1]))).toBe("npm whoami");
    expect(removeLines("a\nb\nc\nd", new Set([1, 3]))).toBe("a\nc");
    expect(removeLines("a\nb\nc", new Set([0]))).toBe("b\nc");
  });

  it("keeps the line break that followed each kept line", () => {
    expect(removeLines("a\r\nb\nc\rd", new Set([1]))).toBe("a\r\nc\rd");
  });

  it("keeps a final line break only when the code has one", () => {
    expect(removeLines("a\nb\n", new Set([1]))).toBe("a\n");
    expect(removeLines("a\r\nb\r\n", new Set([1]))).toBe("a\r\n");
    expect(removeLines("a\nb", new Set([1]))).toBe("a");
  });

  it("keeps empty lines that are not removed", () => {
    expect(removeLines("a\n\nb", new Set([0]))).toBe("\nb");
    expect(removeLines("a\n\n", new Set([0]))).toBe("\n");
  });

  it("ignores indexes outside the code", () => {
    expect(removeLines("a\nb", new Set([-1, 2, 10]))).toBe("a\nb");
  });

  it("returns an empty string when every line is removed", () => {
    expect(removeLines("a\nb\n", new Set([0, 1]))).toBe("");
    expect(removeLines("", new Set([0]))).toBe("");
  });
});
