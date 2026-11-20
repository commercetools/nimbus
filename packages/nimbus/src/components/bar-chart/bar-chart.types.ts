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
  };
