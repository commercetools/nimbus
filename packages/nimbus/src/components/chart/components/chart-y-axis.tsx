import { YAxis } from "recharts";

/** Props of `Chart.YAxis` */
export type ChartYAxisProps = {
  /**
   * The number of value labels to aim for. The axis may draw a slightly
   * different number so that the labels are round numbers.
   *
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  tickCount?: number;
};

/**
 * # Chart.YAxis
 *
 * The y axis with value labels, without axis line and tick marks. Its width
 * follows the longest label, so no label is cut off at the edge of the chart.
 *
 * @example
 * ```tsx
 * <Chart.YAxis tickCount={4} />
 * ```
 *
 * @experimental This component is experimental and may change or be removed in future versions.
 */
export const ChartYAxis = ({ tickCount }: ChartYAxisProps) => (
  <YAxis
    axisLine={false}
    tickLine={false}
    tickCount={tickCount}
    // The width follows the longest label, so a label is never cut off
    width="auto"
  />
);

ChartYAxis.displayName = "Chart.YAxis";
