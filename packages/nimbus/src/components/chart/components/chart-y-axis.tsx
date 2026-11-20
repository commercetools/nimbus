import { useNumberFormatter } from "react-aria";
import { YAxis } from "recharts";
import { useChartContext } from "../chart.context";
import { useChartStackMode } from "./chart-stack-mode";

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
export const ChartYAxis = ({ tickCount }: ChartYAxisProps) => {
  const { valueFormatter } = useChartContext();
  // With percent stacking the axis runs from 0 to 1, so its labels are percents
  const percent = useChartStackMode() === "percent";
  const percentFormatter = useNumberFormatter({ style: "percent" });
  return (
    <YAxis
      axisLine={false}
      tickLine={false}
      tickCount={tickCount}
      // The width follows the longest label, so a label is never cut off
      width="auto"
      tickFormatter={
        percent
          ? (value) => percentFormatter.format(Number(value))
          : valueFormatter
            ? (value) => valueFormatter(Number(value))
            : undefined
      }
    />
  );
};

ChartYAxis.displayName = "Chart.YAxis";
