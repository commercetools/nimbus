import { useRef } from "react";
import { mergeProps, useLink, useObjectRef } from "react-aria";
import { mergeRefs } from "@/utils";
import { ButtonLinkRoot } from "./button-link.slots";
import type { ButtonLinkProps } from "./button-link.types";

const PRESS_PROPS = [
  "onPress",
  "onPressStart",
  "onPressEnd",
  "onPressUp",
  "onPressChange",
] as const;

/**
 * # ButtonLink
 *
 * Navigation control that uses native link semantics and the Button visual
 * recipe (`size`, `variant`, `colorPalette`).
 *
 * @see {@link https://nimbus-documentation.vercel.app/components/inputs/buttonlink}
 * @supportsStyleProps
 */
export const ButtonLink = (props: ButtonLinkProps) => {
  const {
    ref: forwardedRef,
    children,
    allowFocusWhenDisabled,
    href,
    isDisabled: isDisabledProp,
    disabled,
    onClick: onClickProp,
    onKeyDown: onKeyDownProp,
    ...rest
  } = props;

  const localRef = useRef<HTMLAnchorElement>(null);
  const ref = useObjectRef(mergeRefs(localRef, forwardedRef));

  const isDisabled = Boolean(isDisabledProp ?? disabled);
  const softDisabled = Boolean(isDisabled && allowFocusWhenDisabled);

  const linkInput = {
    ...rest,
    href,
    elementType: "a" as const,
    ...(isDisabled ? {} : { onClick: onClickProp }),
  };
  for (const key of PRESS_PROPS) {
    delete (linkInput as Record<string, unknown>)[key];
  }

  const { linkProps } = useLink(
    softDisabled
      ? {
          ...linkInput,
          isDisabled: false,
          onClick: undefined,
        }
      : {
          ...linkInput,
          isDisabled,
        },
    ref
  );

  const suppressActivation = (event: React.SyntheticEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const suppressKeyboardActivation = (
    event: React.KeyboardEvent<HTMLAnchorElement>
  ) => {
    onKeyDownProp?.(event);
    if (event.defaultPrevented) {
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      suppressActivation(event);
    }
  };

  const disabledProps = softDisabled
    ? {
        "aria-disabled": true as const,
        onClick: suppressActivation,
        onKeyDown: suppressKeyboardActivation,
      }
    : isDisabled
      ? {
          "aria-disabled": true as const,
          tabIndex: -1,
          onClick: suppressActivation,
        }
      : {};

  const rootProps = mergeProps(
    rest,
    linkProps,
    { ref },
    disabledProps
  ) as React.ComponentProps<typeof ButtonLinkRoot>;

  return <ButtonLinkRoot {...rootProps}>{children}</ButtonLinkRoot>;
};

ButtonLink.displayName = "ButtonLink";
