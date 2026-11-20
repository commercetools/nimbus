import type {
  ChartBaseProps,
  ChartCenterProps,
} from "@/components/chart/chart.types";

// ============================================================
// MAIN PROPS
// ============================================================

/**
 * Props of the `PieChart` component. Chakra style props apply to the root
 * element.
 */
export type PieChartProps = ChartBaseProps &
  ChartCenterProps & {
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
     * example `"visitors"`. The size of a slice is its value divided by the sum
     * of all values.
     *
     * Pass an array of two or more keys to draw one ring per key, from the
     * center out, for example `["desktop", "mobile"]`. Slices still take their
     * color from the category, and the tooltip shows one row per ring. Labels
     * (`showLabels`) are drawn on the outer ring only. The keyboard still moves
     * through the categories, one step per category.
     * @experimental The array form is experimental and may change or be removed in future versions.
     */
    valueKey: string | readonly string[];
    /**
     * Names of the rings when `valueKey` is an array, by value key, for example
     * `{ desktop: "Desktop", mobile: "Mobile" }`. A ring without a name shows
     * its key in the tooltip.
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    valueLabels?: Record<string, string>;
    /**
     * Size of the hole in the middle of the pie, as a percent of the outer radius
     * of the pie. Use a value from `0` to `95`: `0` (the default) draws a full pie,
     * and a larger value makes a bigger hole. Values below `0` are set to `0`, and
     * values above `95` are set to `95`. Slices keep their 2 px stroke in the
     * background color.
     *
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    innerRadius?: number;
    /**
     * Index (in `data`) of a data point to highlight, for example from a Select
     * outside the chart. The point gets a second signal besides color: the slice is drawn 10 px larger.
     * It is a visual hint only; it does not open the tooltip and is not announced
     * to screen readers.
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    highlightedIndex?: number;
    /**
     * Where the first slice starts, in degrees clockwise from 12 o'clock. Without
     * `startAngle` and `endAngle` the pie starts at 3 o'clock and runs
     * counterclockwise, as before (`startAngle` 90 and `endAngle` -270). With
     * only one of them set, the other keeps its default.
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    startAngle?: number;
    /**
     * Where the last slice ends, in degrees clockwise from 12 o'clock. A sweep
     * (`endAngle` minus `startAngle`) larger than 360 degrees is limited to 360
     * degrees. A smaller sweep draws a partial pie, for example `startAngle` 270
     * and `endAngle` 450 for a half circle that opens downwards.
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    endAngle?: number;
    /**
     * Writes a label on each slice. Without `labelContent`, `labelPosition` and
     * `showLabelLines` it shows the value outside the slice with a leader line.
     * @default false
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    showLabels?: boolean;
    /**
     * What the label shows: the value (formatted with `valueFormatter`), the
     * category name, or the share of the total as a percent.
     * @default "value"
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    labelContent?: "value" | "name" | "percent";
    /**
     * Where the label sits: outside the slice, or inside it in the text color of
     * the slice color. Labels inside narrow slices can overlap.
     * @default "outside"
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    labelPosition?: "outside" | "inside";
    /**
     * Draws a leader line from each outside label to its slice. It has no effect
     * on labels inside the slices.
     * @default true
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    showLabelLines?: boolean;
    /**
     * How neighboring slices are set apart. `"stroke"` draws a 2 px line in the
     * background color between them. With `"none"` no line is drawn, so
     * neighboring slice colors touch: check that they stay apart, and let labels
     * or the legend carry the meaning.
     * @default "stroke"
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    separator?: "stroke" | "none";
  };
