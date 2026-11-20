import type {
  ChartBaseProps,
  ChartCategoryFormatterProps,
} from "@/components/chart/chart.types";

// ============================================================
// MAIN PROPS
// ============================================================

/**
 * Props of the `AreaChart` component. Chakra style props apply to the root
 * element.
 */
export type AreaChartProps = ChartBaseProps &
  ChartCategoryFormatterProps & {
    /**
     * Key of the data field that is shown on the x axis, for example `"month"`
     */
    xAxisKey: string;
    /**
     * Data keys of the series to draw, in drawing order. Each key must exist
     * in `config`; keys that are missing there are skipped.
     */
    series: string[];
    /**
     * Shows horizontal grid lines behind the areas
     * @default true
     */
    showGrid?: boolean;
    /**
     * Stacks the series on top of each other instead of drawing them over
     * each other. With `"percent"` the series are stacked and each category
     * adds up to the full height, so the chart shows shares, not values. The Y
     * axis (see `showYAxis`) then shows percent labels, and the tooltip still
     * shows the real values.
     * @default false
     */
    stacked?: boolean | "percent";
    /**
     * Shows an axis with value labels on the left. The labels use the value
     * formatting of the chart.
     * @default false
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    showYAxis?: boolean;
    /**
     * How the lines connect their points: smooth (`"monotone"`, which never
     * overshoots the data), straight (`"linear"`) or as steps (`"step"`).
     * @default "monotone"
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    curve?: "monotone" | "linear" | "step";
    /**
     * The fill of the areas: a gradient that fades from the series color at the
     * line to almost transparent at the baseline, or one flat, lighter color.
     * @default "gradient"
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    areaFill?: "gradient" | "solid";
    /**
     * Joins the lines across missing values (`null` or `undefined`) instead of
     * leaving a gap.
     * @default false
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    connectNulls?: boolean;
  };
