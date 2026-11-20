import type { ChartBaseProps } from "@/components/chart/chart.types";

// ============================================================
// MAIN PROPS
// ============================================================

/**
 * Props of the `RadialChart` component. Chakra style props apply to the root
 * element.
 */
export type RadialChartProps = ChartBaseProps & {
  /**
   * Key of the data field that holds the category name, for example
   * `"browser"`. The values of this field are the categories, in data order.
   * Each category takes its label and color from the `config` entry with the
   * same name. If two rows have the same name, both are drawn and the legend
   * lists the name once.
   */
  nameKey: string;
  /**
   * Key of the data field that holds the numeric value of each category, for
   * example `"visitors"`. The rings show relative size, not a share of a
   * total. The full circle is the largest value, unless `maxValue` is set. Every
   * other ring is drawn relative to the full circle.
   */
  valueKey: string;
  /**
   * The value of a full circle, for example `100` for a progress ring. A ring
   * with a smaller value is drawn relative to it. A ring with a larger value is
   * drawn as a full circle, and the tooltip and the live region still show its
   * real value. The value must be a number greater than 0. Any other value is
   * ignored, and the largest value is the full circle.
   *
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  maxValue?: number;
  /**
   * Index (in `data`) of a data point to highlight, for example from a Select
   * outside the chart. The point gets a second signal besides color: a dashed outline.
   * It is a visual hint only; it does not open the tooltip and is not announced
   * to screen readers.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  highlightedIndex?: number;
};
