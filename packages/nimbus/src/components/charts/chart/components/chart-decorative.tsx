import type { ReactElement } from "react";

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
 * technology, without pointer events, and not focusable. The wrapper takes no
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
export const ChartDecorative = ({ children }: ChartDecorativeProps) =>
  children === null ? null : (
    <g aria-hidden="true" pointerEvents="none" focusable="false">
      {children}
    </g>
  );

ChartDecorative.displayName = "ChartDecorative";
