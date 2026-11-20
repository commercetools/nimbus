import { Bar, Rectangle } from "recharts";
import { useChartContext, useChartItemClick } from "../chart.context";

/** Props of `Chart.Bar` */
export type ChartBarProps = {
  /** Data key of the series. It must be one of the `series` of `Chart.Root`. */
  dataKey: string;
  /**
   * Stacks this series on top of the other stacked series
   * @default false
   */
  stacked?: boolean;
  /**
   * Index (in `data`) of a row to highlight with a dashed outline and a
   * slightly lighter fill. Visual only: it does not open the tooltip and is
   * not announced.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  highlightedIndex?: number;
};

/**
 * # Chart.Bar
 *
 * Draws a series as vertical bars. Color, label and animation come from
 * `Chart.Root`. Adjacent bars are separated by a stroke in the background color.
 *
 * @example
 * ```tsx
 * <Chart.Bar dataKey="orders" />
 * ```
 */
export const ChartBar = ({
  dataKey,
  stacked = false,
  highlightedIndex,
}: ChartBarProps) => {
  const { data, series, isAnimationActive } = useChartContext();
  const handleClick = useChartItemClick(dataKey);
  const item = series.find((s) => s.key === dataKey);
  if (!item) return null;
  return (
    <Bar
      dataKey={dataKey}
      fill={item.color}
      stroke="var(--nimbus-colors-bg)"
      strokeWidth={2}
      stackId={stacked ? "stack" : undefined}
      isAnimationActive={isAnimationActive}
      onClick={handleClick}
      // The shape must not set a string `fill`: it would change the tooltip color
      shape={
        highlightedIndex === undefined
          ? undefined
          : (props) => (
              <Rectangle
                {...props}
                {...(data.indexOf(props.payload as object) === highlightedIndex
                  ? {
                      fillOpacity: 0.8,
                      stroke: "var(--nimbus-colors-fg)",
                      strokeDasharray: "4 2",
                      strokeWidth: 2,
                    }
                  : {})}
              />
            )
      }
    />
  );
};

ChartBar.displayName = "Chart.Bar";
