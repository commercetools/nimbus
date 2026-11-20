import type { ChartLineProps } from "@/components/chart/components/chart-line";
import type {
  ChartBaseProps,
  ChartCategoryFormatterProps,
} from "@/components/chart/chart.types";

// ============================================================
// MAIN PROPS
// ============================================================

/**
 * Props of the `LineChart` component. Chakra style props apply to the root
 * element.
 */
export type LineChartProps = ChartBaseProps &
  ChartCategoryFormatterProps & {
    /**
     * Key of the data field that is shown on the x axis, for example `"month"`
     */
    xAxisKey: string;
    /**
     * Data keys of the series to draw, in drawing order. Each key must exist
     * in `config`; keys that are missing there are skipped. With more than 3
     * series, each line also gets a dash pattern (six patterns in total; with more than 6 series the patterns repeat), so color is not the
     * only way to tell the lines apart.
     */
    series: string[];
    /**
     * Shows horizontal grid lines behind the lines
     * @default true
     */
    showGrid?: boolean;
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
    curve?: ChartLineProps["curve"];
    /**
     * Draws a dot at each data point.
     * @default false
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    showDots?: boolean;
    /**
     * Radius of the dots in px. Used with `showDots`.
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    dotSize?: number;
    /**
     * Draws your own mark at each data point instead of the default dot. The
     * mark is purely decorative: Nimbus hides it from assistive technology and
     * gives it no pointer events and no focus. Do not use color as the only
     * signal, and show any information of the mark in the tooltip or the legend
     * too. Return `null` to draw nothing at a point.
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    renderDot?: ChartLineProps["renderDot"];
    /**
     * Joins the lines across missing values (`null` or `undefined`) instead of
     * leaving a gap.
     * @default false
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    connectNulls?: boolean;
    /**
     * Writes the value above each point, formatted with `valueFormatter`.
     * @default false
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    showValueLabels?: boolean;
    /**
     * Writes the category name above each point.
     * @default false
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    showCategoryLabels?: boolean;
  };
