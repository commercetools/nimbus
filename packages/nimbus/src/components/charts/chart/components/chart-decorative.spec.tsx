import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { ChartDecorative } from "./chart-decorative";

describe("ChartDecorative", () => {
  it("wraps the element in a decorative group", () => {
    const { container } = render(
      <svg>
        <ChartDecorative>
          <circle data-testid="mark" r={4} />
        </ChartDecorative>
      </svg>
    );
    const group = container.querySelector("g")!;
    expect(group.getAttribute("aria-hidden")).toBe("true");
    expect(group.getAttribute("pointer-events")).toBe("none");
    expect(group.getAttribute("focusable")).toBe("false");
    expect(group.hasAttribute("tabindex")).toBe(false);
    expect(group.hasAttribute("role")).toBe(false);
    expect(group.querySelector("circle")).not.toBeNull();
  });

  it("takes a link and a control inside the mark out of the tab order", () => {
    const { container } = render(
      <svg>
        <ChartDecorative>
          <a href="#x" data-testid="link">
            <circle r={4} />
          </a>
        </ChartDecorative>
      </svg>
    );
    expect(container.querySelector("a")!.getAttribute("tabindex")).toBe("-1");
  });

  it("draws nothing for null", () => {
    const { container } = render(
      <svg>
        <ChartDecorative>{null}</ChartDecorative>
      </svg>
    );
    expect(container.querySelector("g")).toBeNull();
  });
});
