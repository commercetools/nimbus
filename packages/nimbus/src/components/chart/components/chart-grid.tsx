import { CartesianGrid } from "recharts";

/** Props of `Chart.Grid` */
export type ChartGridProps = {
  /**
   * Shows vertical grid lines.
   * @default false
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  vertical?: boolean;
  /**
   * Shows horizontal grid lines.
   * @default true
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  horizontal?: boolean;
};

/**
 * # Chart.Grid
 *
 * Grid lines behind the series: horizontal by default. Leave it out to hide
 * the grid.
 *
 * @example
 * ```tsx
 * <Chart.Grid vertical />
 * ```
 */
export const ChartGrid = ({
  vertical = false,
  horizontal = true,
}: ChartGridProps) => (
  <CartesianGrid vertical={vertical} horizontal={horizontal} />
);

ChartGrid.displayName = "Chart.Grid";
