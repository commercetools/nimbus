import type {
  ChartBaseProps,
  ChartCenterProps,
} from "@/components/chart/chart.types";

// ============================================================
// MAIN PROPS
// ============================================================

/**
 * Props of the `RadialChart` component. Chakra style props apply to the root
 * element.
 */
export type RadialChartProps = ChartBaseProps &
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
    /**
     * Size of the hole in the middle, as a percent of the outer radius. Use a
     * value from `0` to `95`. Values outside that range are set to the nearest
     * limit.
     * @default 20
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    innerRadius?: number;
    /**
     * Where the rings start, in degrees clockwise from 12 o'clock.
     * @default 0
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    startAngle?: number;
    /**
     * Where a full ring ends, in degrees clockwise from 12 o'clock. A sweep
     * (`endAngle` minus `startAngle`) larger than 360 degrees is limited to 360
     * degrees. A smaller sweep draws partial rings, for example `startAngle` 270
     * and `endAngle` 450 for half circles that open downwards.
     * @default 360
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    endAngle?: number;
    /**
     * Corner radius of the ring ends in px. Without it the ends are square.
     * @default 0
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    cornerRadius?: number;
    /**
     * Draws circle grid lines behind the rings.
     * @default false
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    showGrid?: boolean;
    /**
     * Writes a label at the start of each ring, in the text color of the ring
     * color.
     * @default false
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    showLabels?: boolean;
    /**
     * What the label shows: the value (formatted with `valueFormatter`) or the
     * category name.
     * @default "value"
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    labelContent?: "value" | "name";
    /**
     * How neighboring rings are set apart. `"stroke"` draws a 2 px line in the
     * background color between them. With `"none"` no line is drawn, so
     * neighboring ring colors touch: check that they stay apart, and let labels
     * or the legend carry the meaning.
     * @default "stroke"
     * @experimental This prop is experimental and may change or be removed in future versions.
     */
    separator?: "stroke" | "none";
  };
