import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ButtonLink, NimbusProvider } from "@commercetools/nimbus";
import type { NimbusRouterConfig } from "../nimbus-provider/nimbus-provider.types";

const mockRouter: NimbusRouterConfig = {
  navigate: vi.fn(),
};

/**
 * @docs-section basic-rendering
 * @docs-title Basic Rendering Tests
 * @docs-description Verify ButtonLink renders as a native link with button styling props
 * @docs-order 1
 */
describe("ButtonLink - Basic rendering", () => {
  it("renders as a link with href", () => {
    render(
      <NimbusProvider>
        <ButtonLink href="/cart" variant="outline" size="xs">
          Go to cart
        </ButtonLink>
      </NimbusProvider>
    );

    const link = screen.getByRole("link", { name: /go to cart/i });
    expect(link).toHaveAttribute("href", "/cart");
    expect(link).not.toHaveAttribute("role", "button");
    expect(link.tagName).toBe("A");
  });

  it("does not use the native disabled attribute", () => {
    render(
      <NimbusProvider>
        <ButtonLink href="/cart" isDisabled variant="outline">
          Go to cart
        </ButtonLink>
      </NimbusProvider>
    );

    const link = screen.getByRole("link", { name: /go to cart/i });
    expect(link).not.toHaveAttribute("disabled");
  });
});

/**
 * @docs-section disabled
 * @docs-title Disabled Link Tests
 * @docs-description Disabled links keep href but block navigation
 * @docs-order 2
 */
describe("ButtonLink - Disabled", () => {
  it("sets aria-disabled and removes the link from tab order", () => {
    render(
      <NimbusProvider>
        <ButtonLink href="https://example.com" isDisabled>
          Frozen
        </ButtonLink>
      </NimbusProvider>
    );

    const link = screen.getByRole("link", { name: /frozen/i });
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).toHaveAttribute("tabIndex", "-1");
    expect(link).toHaveAttribute("href", "https://example.com");
  });

  it("prevents navigation when disabled", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <NimbusProvider router={mockRouter}>
        <ButtonLink href="/cart" isDisabled onClick={handleClick}>
          Go to cart
        </ButtonLink>
      </NimbusProvider>
    );

    const link = screen.getByRole("link", { name: /go to cart/i });
    await user.click(link);

    expect(handleClick).not.toHaveBeenCalled();
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });
});

/**
 * @docs-section keyboard
 * @docs-title Keyboard Navigation Tests
 * @docs-order 3
 */
describe("ButtonLink - Keyboard", () => {
  it("is focusable when enabled", async () => {
    const user = userEvent.setup();

    render(
      <NimbusProvider>
        <ButtonLink href="/page">Focusable</ButtonLink>
      </NimbusProvider>
    );

    const link = screen.getByRole("link");
    await user.tab();

    expect(link).toHaveFocus();
  });
});
