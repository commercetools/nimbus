import type { ChartPalette } from "@/components/chart/chart.palettes";
import type {
  ChartBaseProps,
  ChartCategoryFormatterProps,
} from "@/components/chart/chart.types";

// ============================================================
// MAIN PROPS
// ============================================================

/**
 * Props of the `BarChart` component. Chakra style props apply to the root
 * element.
 */
export type BarChartProps = ChartBaseProps &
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
     * Shows horizontal grid lines behind the bars
     * @default true
     */
    showGrid?: boolean;
    /**
     * Stacks the series on top of each other instead of placing them side by
     * side
     * @default false
     */
    stacked?: boolean;
    /**
     * Shows an axis with value labels on the left. The labels use the value
     * formatting of the chart.
     * @default false
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    showYAxis?: boolean;
    /**
     * Index (in `data`) of a data point to highlight, for example from a Select
     * outside the chart. The point gets a second signal besides color: a dashed outline and a slightly lighter fill.
     * It is a visual hint only; it does not open the tooltip and is not announced
     * to screen readers.
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    highlightedIndex?: number;
    /**
     * Direction of the bars. With `"horizontal"` the bars grow from left to
     * right, the category names are on the left, and the value axis is
     * hidden unless `showYAxis` is set. The arrow keys that move through the
     * categories are then ArrowDown and ArrowUp.
     * @default "vertical"
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    orientation?: "vertical" | "horizontal";
    /**
     * Thickness of each bar in px. Recharts chooses the size when it is not set.
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    barSize?: number;
    /**
     * Space between the bars of one group in px. Recharts uses 4 when it is not
     * set.
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    barGap?: number;
    /**
     * Corner radius of the bars in px. In a stack only the outer ends of the
     * stack are rounded.
     * @default 0
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    barRadius?: number;
    /**
     * Writes the value on each bar, formatted with `valueFormatter`.
     * @default false
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    showValueLabels?: boolean;
    /**
     * Writes the category name on each bar: inside the bar at its start for
     * horizontal bars, above the bar for vertical bars.
     * @default false
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    showCategoryLabels?: boolean;
    /**
     * Colors each bar with the `config` color of its category, the value of
     * `xAxisKey`, instead of one color for the series. Each category needs an
     * entry in `config`, and the legend lists the categories. Use it with one
     * series: with more than one, the option is ignored and a warning is logged
     * in development.
     * @default false
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    colorByCategory?: boolean;
    /**
     * Color of the bars whose value is below 0. The bar position below the zero
     * line shows the sign too, so color is not the only signal. The legend does
     * not list this color. It wins over `colorByCategory` for negative values.
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    negativePalette?: ChartPalette;
  };
