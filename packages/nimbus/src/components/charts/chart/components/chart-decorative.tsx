import { useLayoutEffect, useRef, type ReactElement } from "react";

/** Elements that can take focus: links, controls, and anything with a `tabindex` */
const FOCUSABLE =
  "a[href], area[href], button, input, select, textarea, summary, [tabindex], [contenteditable]";

/** Props of `ChartDecorative` */
export type ChartDecorativeProps = {
  /** The element that a render function returned, or `null` to draw nothing */
  children: ReactElement | null;
};

/**
 * # ChartDecorative
 *
 * Wraps the output of a render function prop (`renderDot`,
 * `renderCategoryLabel`) so that it is purely decorative: hidden from assistive
 * technology, without pointer events, and not focusable. `aria-hidden` does not
 * stop focus, so a link or control inside the mark gets `tabindex="-1"`. The wrapper takes no
 * `tabIndex` or `role`, so a custom mark cannot become a control or add a tab
 * stop. Information that a custom mark shows must also be available in the
 * tooltip or the legend.
 *
 * @example
 * ```tsx
 * <ChartDecorative>
 *   <circle r={4} />
 * </ChartDecorative>
 * ```
 */
export const ChartDecorative = ({ children }: ChartDecorativeProps) => {
  const ref = useRef<SVGGElement>(null);
  // Runs after every render: a render function can return new elements
  useLayoutEffect(() => {
    ref.current
      ?.querySelectorAll(FOCUSABLE)
      .forEach((element) => element.setAttribute("tabindex", "-1"));
  });
  return children === null ? null : (
    <g ref={ref} aria-hidden="true" pointerEvents="none" focusable="false">
      {children}
    </g>
  );
};

ChartDecorative.displayName = "ChartDecorative";
