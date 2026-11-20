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
     * each other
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
  };
