import { createRecipeContext } from "@chakra-ui/react/styled-system";
import shouldForwardProp from "@emotion/is-prop-valid";

import { system } from "@/theme";

import type { ButtonLinkRootSlotProps } from "./button-link.types";

/**
 * React Aria-specific event props that should NOT be forwarded to DOM elements.
 */
const REACT_ARIA_EVENT_PROPS = [
  "onPress",
  "onPressStart",
  "onPressEnd",
  "onPressChange",
  "onPressUp",
  "onFocusChange",
  "onHoverStart",
  "onHoverEnd",
  "onHoverChange",
  "onMoveStart",
  "onMove",
  "onMoveEnd",
];

const isReactAriaEventProp = (prop: string): boolean =>
  REACT_ARIA_EVENT_PROPS.some((ariaProp) => prop.includes(ariaProp));

const { withContext } = createRecipeContext({
  key: "nimbusButton",
});

/**
 * Anchor root styled with the shared button recipe (`nimbusButton`).
 */
export const ButtonLinkRoot = withContext<
  HTMLAnchorElement,
  ButtonLinkRootSlotProps
>("a", {
  shouldForwardProp(prop, variantKeys) {
    const chakraSfp =
      !variantKeys?.includes(prop) && !system.isValidProperty(prop);
    return shouldForwardProp(prop) && chakraSfp && !isReactAriaEventProp(prop);
  },
});
