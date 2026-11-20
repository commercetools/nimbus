import { Tooltip } from "recharts";
import { useChartContext, useChartTooltipProps } from "../chart.context";
import { ChartTooltip } from "./chart-tooltip";

/**
 * # Chart.Tooltip
 *
 * The tooltip of the active data point, with the label, color and value of
 * each series. It is announced by screen readers. It draws nothing when
 * `showTooltip` of `Chart.Root` is `false`.
 *
 * @example
 * ```tsx
 * <Chart.Tooltip />
 * ```
 */
export const ChartTooltipPart = () => {
  const { showTooltip } = useChartContext();
  const tooltipProps = useChartTooltipProps();
  if (!showTooltip) return null;
  return <Tooltip content={<ChartTooltip />} {...tooltipProps} />;
};

ChartTooltipPart.displayName = "Chart.Tooltip";
