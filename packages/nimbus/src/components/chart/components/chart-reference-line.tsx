import { ReferenceLine } from "recharts";
import { chartLabelHalo } from "../utils/chart-label-halo";

/** Props of `Chart.ReferenceLine` */
export type ChartReferenceLineProps = {
  /** Draws a horizontal line at this value of the Y axis, in data units */
  y?: number;
  /**
   * Draws a vertical line at this category (or value) of the X axis. It must
   * be a value that the X axis shows.
   */
  x?: string | number;
  /**
   * The text next to the line, for example `"Target"`. It is required, so the
   * meaning of the line is never only a dash or a color.
   */
  label: string;
};

/**
 * # Chart.ReferenceLine
 *
 * A dashed line at a fixed value, for example a target or a limit, with a
 * visible text label. Give `y` for a horizontal line or `x` for a vertical
 * line. Colors come from Nimbus tokens. A line outside the range of the axis
 * is not drawn.
 *
 * @example
 * ```tsx
 * <Chart.ReferenceLine y={250} label="Target" />
 * ```
 *
 * @experimental This component is experimental and may change or be removed in future versions.
 */
export const ChartReferenceLine = ({
  y,
  x,
  label,
}: ChartReferenceLineProps) => (
  <ReferenceLine
    y={y}
    x={x}
    stroke="var(--nimbus-colors-neutral-9)"
    strokeDasharray="4 4"
    label={{ value: label, position: "insideTopRight", ...chartLabelHalo }}
  />
);

ChartReferenceLine.displayName = "Chart.ReferenceLine";
