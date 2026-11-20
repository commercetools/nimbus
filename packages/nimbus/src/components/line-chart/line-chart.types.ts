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
  };
