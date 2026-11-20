import type { ReactElement, ReactNode } from "react";
import type { HTMLChakraProps } from "@chakra-ui/react/styled-system";
import type { ChartPalette } from "./chart.palettes";

// ============================================================
// SLOT PROPS
// ============================================================

export type ChartRootSlotProps = Omit<HTMLChakraProps<"div">, "translate"> & {
  [key: `data-${string}`]: string;
  translate?: "yes" | "no";
};
export type ChartPlotSlotProps = HTMLChakraProps<"div">;
export type ChartCenterSlotProps = HTMLChakraProps<"div">;
export type ChartLegendSlotProps = HTMLChakraProps<"ul">;
export type ChartLegendItemSlotProps = HTMLChakraProps<"li">;
export type ChartLegendSwatchSlotProps = HTMLChakraProps<"span">;
export type ChartTooltipSlotProps = HTMLChakraProps<"div">;
export type ChartTooltipLabelSlotProps = HTMLChakraProps<"div">;
export type ChartTooltipItemSlotProps = HTMLChakraProps<"div">;
export type ChartTooltipValueSlotProps = HTMLChakraProps<"span">;
export type ChartEmptySlotProps = HTMLChakraProps<"div">;

// ============================================================
// HELPER TYPES
// ============================================================

/**
 * Name of a chart color palette. Only palettes whose solid color works with
 * white text are chart palettes. A series uses the palette solid (step 9),
 * which has a light and a dark value.
 */
export type { ChartPalette };

/**
 * A data point of a chart, as passed to `onActiveDataPointChange` and
 * `onDataPointClick`.
 *
 * @experimental This type is experimental and may change or be removed in future versions.
 */
export type ChartDataPoint<TDatum extends object = object> = {
  /** Position of the row in the `data` array of the chart */
  index: number;
  /** The row of `data` itself */
  datum: TDatum;
  /**
   * The series that was clicked, for `BarChart`, `PieChart` and `RadialChart`
   * (for pie and radial charts, the category name). Only set for pointer
   * clicks, not when a point is activated with Space.
   */
  seriesKey?: string;
};

/**
 * Label and color of one series (or category) of a chart.
 */
export type ChartConfigEntry = {
  /**
   * Human-readable name of the series. Shown in the legend and the tooltip.
   */
  label: string;
  /**
   * Color palette of the series. When omitted, the series gets the palette
   * of the default order that matches its position: the first series gets
   * the first palette, the second series the second, and so on. A chart with
   * more than 11 series reuses the order from the start.
   */
  palette?: ChartPalette;
  /**
   * An icon for the series, shown in the legend and the tooltip instead of the
   * color swatch, in the series color. The text label always stays, so the
   * icon is never the only signal. The icon is hidden from assistive
   * technology. Use an icon that inherits the text color (`currentColor`).
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  icon?: ReactNode;
};

/**
 * Maps each data key (a series key, or a category name for pie and radial
 * charts) to its label and color.
 *
 * @example
 * ```ts
 * const config: ChartConfig = {
 *   desktop: { label: "Desktop", palette: "ctviolet" },
 *   mobile: { label: "Mobile" },
 * };
 * ```
 */
export type ChartConfig = Record<string, ChartConfigEntry>;

// ============================================================
// MAIN PROPS
// ============================================================

/**
 * Accessible name of a chart: a label, or the id of a visible element that
 * holds the name, for example a heading above the chart.
 */
export type ChartLabelProps =
  | {
      /**
       * Accessible name of the chart. Describe what the chart shows,
       * for example "Visitors per month".
       */
      "aria-label": string;
      "aria-labelledby"?: never;
    }
  | {
      /**
       * Id of the element that names the chart, for example a visible heading
       */
      "aria-labelledby": string;
      "aria-label"?: never;
    };

/** Mark in front of each tooltip row */
export type ChartTooltipIndicator = "swatch" | "line" | "dashed" | "none";

/** Position of the legend relative to the plot */
export type ChartLegendPosition = "top" | "bottom";

/** One series entry that `renderTooltipContent` receives */
export type ChartTooltipContentItem = {
  /** Data key of the series (or category name for pie and radial charts) */
  key: string;
  /** Label of the series, from `config` */
  label: string;
  /** Color of the series, a CSS value */
  color: string;
  /** The value of the active data point for this series */
  value: number;
};

/** What `renderTooltipContent` receives */
export type ChartTooltipContentProps = {
  /** The label of the active data point, an empty string when there is none or it is hidden */
  label: string;
  /** One entry for each series of the active data point */
  items: readonly ChartTooltipContentItem[];
};

/**
 * Props for the legend and the tooltip. Every chart and `Chart.Root` accepts
 * them.
 */
export type ChartTooltipOptionProps = {
  /**
   * Draws your own content in the tooltip box, instead of the label and the
   * rows. Screen readers still hear the default text for the active data
   * point, and your content is hidden from assistive technology. So do not put
   * anything in it that is not also in the data.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  renderTooltipContent?: (props: ChartTooltipContentProps) => ReactElement;
  /**
   * The mark in front of each tooltip row: a color `"swatch"`, a `"line"`, a
   * `"dashed"` line, or `"none"`. The series label always stays, so color is
   * not the only signal. An `icon` in `config` replaces the mark, unless it is
   * `"none"`. The text that a screen reader announces does not change.
   * @default "swatch"
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  tooltipIndicator?: ChartTooltipIndicator;
  /**
   * Shows the label (the category) at the top of the tooltip. With `false` the
   * label is hidden, but a screen reader still announces it.
   * @default true
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  showTooltipLabel?: boolean;
  /**
   * Shows the cursor (the highlight of the active category) while the tooltip
   * is active.
   * @default true
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  showTooltipCursor?: boolean;
  /**
   * Puts the legend above or below the plot.
   * @default "bottom"
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  legendPosition?: ChartLegendPosition;
};

/**
 * Props that every chart shares. Chakra style props apply to the root element.
 */
export type ChartBaseProps = Omit<
  ChartRootSlotProps,
  "children" | "aria-label" | "aria-labelledby" | "asChild"
> & {
  /**
   * Ref forwarded to the root element
   */
  ref?: React.Ref<HTMLDivElement>;
  /**
   * The rows to draw, as objects or interface-typed records. An empty array
   * shows the empty state.
   */
  data: readonly object[];
  /**
   * Label and color of each series or category, by data key
   */
  config: ChartConfig;
  /**
   * Shows a skeleton instead of the chart
   * @default false
   */
  isLoading?: boolean;
  /**
   * Shows a tooltip with the values of the active data point
   * @default true
   */
  showTooltip?: boolean;
  /**
   * Shows the legend of a chart with a single series. A chart with two or
   * more series or categories always shows its legend, because color must
   * not be the only way to tell series apart.
   * @default false
   */
  showLegend?: boolean;
  /**
   * Turns the draw animation on or off. When not set, the animation is off
   * if the user prefers reduced motion, and on otherwise.
   */
  isAnimationActive?: boolean;
  /**
   * Formats every number that the chart shows: the tooltip, the labels of the
   * Y axis, and the text that a screen reader announces. Without it, the
   * tooltip and the announced text use the default number format of the user's
   * locale, and the Y axis shows the plain number.
   * @experimental This prop is experimental and may change or be removed in future versions.
   * @example
   * ```tsx
   * valueFormatter={(value) => `$${value}`}
   * ```
   */
  valueFormatter?: (value: number) => string;
  /**
   * Called when the active data point changes, by pointer or keyboard
   * (ArrowLeft and ArrowRight). It is called with `undefined` when the pointer
   * or focus leaves the chart, or the tooltip is closed with Enter or Escape.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  onActiveDataPointChange?: (point: ChartDataPoint | undefined) => void;
  /**
   * Called when the user clicks a data point, or presses Space while a data
   * point is active. Enter keeps showing and hiding the tooltip. Space only
   * calls `preventDefault` when this prop is set.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  onDataPointClick?: (point: ChartDataPoint) => void;
  /**
   * Index (in `data`) of the data point whose tooltip is open before any
   * interaction. It is announced to screen readers. Without it, the tooltip
   * starts closed.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  defaultActiveIndex?: number;
} & ChartTooltipOptionProps &
  ChartLabelProps;

/**
 * Formatting of category labels. Only charts with an X axis or a category axis
 * accept these props, because only their tooltip has a label: `BarChart`,
 * `LineChart`, `AreaChart`, `RadarChart` and `Chart.Root`. The tooltips of
 * `PieChart` and `RadialChart` have no label.
 */
export type ChartCategoryFormatterProps = {
  /**
   * Formats the label at the top of the tooltip, for example to turn a date
   * key into a readable date. It also changes the label in the text that a
   * screen reader announces. It does not change the labels of the axes; use
   * `categoryFormatter` for those.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  tooltipLabelFormatter?: (label: string) => string;

  /**
   * Formats the category labels on the X axis (or on the spokes of a radar
   * chart). The first and last label are still always drawn. It does not
   * change the tooltip label; use `tooltipLabelFormatter` for that.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  categoryFormatter?: (value: string) => string;
};

/**
 * Props of the internal `ChartContainer`
 */
/**
 * Content in the middle of a donut or a radial ring. Only `PieChart` and
 * `RadialChart` accept these props.
 */
export type ChartCenterProps = {
  /**
   * Content in the middle of the chart, for example a total and a caption. For
   * `PieChart` it needs `innerRadius`, so there is a hole to show it in. Text
   * in it takes the Nimbus text color. It is hidden from assistive technology:
   * set `centerLabel` for a text that a screen reader announces.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  centerContent?: ReactNode;
  /**
   * A text that describes the content in the middle, for example
   * `"1,125 visitors in total"`. It is added to the accessible description of
   * the chart group, so a screen reader announces it with the chart name.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  centerLabel?: string;
};

export type ChartContainerProps = ChartBaseProps &
  ChartCategoryFormatterProps &
  ChartCenterProps & {
    /**
     * Data keys of the series or categories that the chart draws, in drawing
     * order. Keys that are missing in `config` are skipped.
     */
    seriesKeys: readonly string[];
    /**
     * The Recharts chart. It is drawn inside a responsive container.
     */
    children: ReactElement;
  };

/**
 * Props of `Chart.Root`, the root of a composed chart. Chakra style props
 * apply to the root element.
 */
export type ChartRootProps = ChartBaseProps &
  ChartCategoryFormatterProps & {
    /**
     * Data keys of the series, in drawing order. They are listed in the legend
     * and the tooltip. A series part (`Chart.Bar`, `Chart.Line`, `Chart.Area`)
     * draws only when its `dataKey` is in this list; keys that are missing in
     * `config` are skipped.
     * @default the keys of `config`, in order
     */
    series?: string[];
    /**
     * One `Chart.Plot`
     */
    children: ReactElement;
  };
