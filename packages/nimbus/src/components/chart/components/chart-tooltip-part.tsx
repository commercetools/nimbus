import { Tooltip } from "recharts";
import { useChartContext, useChartTooltipProps } from "../chart.context";
import type { ChartTooltipOptionProps } from "../chart.types";
import { ChartTooltip } from "./chart-tooltip";

/** Props of `Chart.Tooltip`. They override the same props of `Chart.Root`. */
export type ChartTooltipPartProps = Pick<
  ChartTooltipOptionProps,
  | "renderTooltipContent"
  | "tooltipIndicator"
  | "showTooltipLabel"
  | "showTooltipCursor"
>;

/**
 * # Chart.Tooltip
 *
 * The tooltip of the active data point, with the label, color and value of
 * each series. It is announced by screen readers. It draws nothing when
 * `showTooltip` of `Chart.Root` is `false`. The appearance props
 * (`tooltipIndicator`, `showTooltipLabel`, `showTooltipCursor`) and
 * `renderTooltipContent` also work on `Chart.Root`.
 *
 * @example
 * ```tsx
 * <Chart.Tooltip />
 * ```
 */
export const ChartTooltipPart = ({
  renderTooltipContent,
  tooltipIndicator,
  showTooltipLabel,
  showTooltipCursor,
}: ChartTooltipPartProps) => {
  const { showTooltip } = useChartContext();
  const tooltipProps = useChartTooltipProps();
  if (!showTooltip) return null;
  return (
    <Tooltip
      content={
        <ChartTooltip
          renderTooltipContent={renderTooltipContent}
          tooltipIndicator={tooltipIndicator}
          showTooltipLabel={showTooltipLabel}
        />
      }
      {...tooltipProps}
      cursor={
        showTooltipCursor === undefined
          ? tooltipProps.cursor
          : showTooltipCursor
            ? undefined
            : false
      }
    />
  );
};

ChartTooltipPart.displayName = "Chart.Tooltip";
