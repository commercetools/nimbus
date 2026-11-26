import { ReferenceArea } from "recharts";
import { chartLabelHalo } from "../utils/chart-label-halo";

/** Props of `Chart.ReferenceArea` */
export type ChartReferenceAreaProps = {
  /** Lower edge of the area on the Y axis, in data units */
  y1?: number;
  /** Upper edge of the area on the Y axis, in data units */
  y2?: number;
  /** First category (or value) of the area on the X axis */
  x1?: string | number;
  /** Last category (or value) of the area on the X axis */
  x2?: string | number;
  /**
   * The text in the area, for example `"Goal range"`. It is required, so the
   * meaning of the area is never only a color.
   */
  label: string;
};

/**
 * # Chart.ReferenceArea
 *
 * A shaded area behind the series, for example a goal range, with a visible
 * text label. Give a range on the Y axis (`y1`, `y2`), on the X axis (`x1`,
 * `x2`), or both. Colors come from Nimbus tokens.
 *
 * @example
 * ```tsx
 * <Chart.ReferenceArea y1={200} y2={300} label="Goal range" />
 * ```
 *
 * @experimental This component is experimental and may change or be removed in future versions.
 */
export const ChartReferenceArea = ({
  y1,
  y2,
  x1,
  x2,
  label,
}: ChartReferenceAreaProps) => (
  <ReferenceArea
    y1={y1}
    y2={y2}
    x1={x1}
    x2={x2}
    fill="var(--nimbus-colors-neutral-9)"
    fillOpacity={0.12}
    stroke="none"
    label={{ value: label, position: "insideTop", ...chartLabelHalo }}
  />
);

ChartReferenceArea.displayName = "Chart.ReferenceArea";
