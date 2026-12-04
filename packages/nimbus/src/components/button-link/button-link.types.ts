import type { ButtonProps } from "../button/button.types";

type ButtonOnlyProps =
  | "onPress"
  | "onPressStart"
  | "onPressEnd"
  | "onPressUp"
  | "onPressChange"
  | "type"
  | "as"
  | "asChild"
  | "slot"
  | "allowFocusWhenDisabled"
  | "excludeFromTabOrder";

export type ButtonLinkRootSlotProps = Omit<
  ButtonProps,
  ButtonOnlyProps | "ref" | "href"
>;

export type ButtonLinkProps = ButtonLinkRootSlotProps & {
  /**
   * Destination URL.
   */
  href: string;
  target?: HTMLAnchorElement["target"];
  rel?: HTMLAnchorElement["rel"];
  download?: HTMLAnchorElement["download"];
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLAnchorElement>;
  onFocus?: React.FocusEventHandler<HTMLAnchorElement>;
  onBlur?: React.FocusEventHandler<HTMLAnchorElement>;
  /**
   * When `true` together with `isDisabled`, the link stays focusable and
   * hoverable (for tooltips) while navigation is suppressed.
   *
   * @default false
   */
  allowFocusWhenDisabled?: boolean;
  /**
   * Ref forwarding to the anchor element.
   */
  ref?: React.Ref<HTMLAnchorElement>;
  /**
   * Data attributes for testing or custom metadata.
   */
  [key: `data-${string}`]: unknown;
};
