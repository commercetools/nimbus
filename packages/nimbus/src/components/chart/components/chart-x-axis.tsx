import { XAxis } from "recharts";
import { useChartContext } from "../chart.context";

/** Props of `Chart.XAxis` */
export type ChartXAxisProps = {
  /** Key of the data field that is shown on the x axis, for example `"month"` */
  dataKey: string;
  /**
   * Shows the axis line.
   * @default false
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  showAxisLine?: boolean;
  /**
   * Shows the tick marks.
   * @default false
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  showTickLine?: boolean;
};

/**
 * # Chart.XAxis
 *
 * The x axis. The axis line and the tick marks are hidden unless you set
 * `showAxisLine` or `showTickLine`. The first and last label are
 * always drawn; middle labels that would overlap are dropped.
 *
 * @example
 * ```tsx
 * <Chart.XAxis dataKey="month" />
 * ```
 */
export const ChartXAxis = ({
  dataKey,
  showAxisLine = false,
  showTickLine = false,
}: ChartXAxisProps) => {
  const { categoryFormatter } = useChartContext();
  return (
    // `preserveStartEnd` always draws the first and last x axis label; middle
    // labels that would overlap are dropped.
    <XAxis
      dataKey={dataKey}
      axisLine={showAxisLine}
      tickLine={showTickLine}
      interval="preserveStartEnd"
      tickFormatter={
        categoryFormatter
          ? (value) => categoryFormatter(String(value))
          : undefined
      }
    />
  );
};

ChartXAxis.displayName = "Chart.XAxis";
