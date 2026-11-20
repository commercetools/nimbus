import type { ReactElement } from "react";
import { useNumberFormatter } from "react-aria";
import { LabelList, Line } from "recharts";
import { useChartContext } from "../chart.context";
import { ChartDecorative } from "./chart-decorative";

/** Number of series up to which every line is solid and color is enough */
export const MAX_SOLID_SERIES = 3;

/**
 * Dash patterns for charts with many series, in order. The first line is
 * solid. At a 2 px stroke the patterns differ in dash length, gap length or
 * rhythm: long dashes, short dots, a dash-dot cycle, very long dashes, and a
 * dot-dot-dash cycle. Each of the six is told apart from the others by more
 * than color. The list repeats after its last entry.
 */
export const LINE_DASH_PATTERNS: readonly (string | undefined)[] = [
  undefined,
  "8 4",
  "2 4",
  "10 3 2 3",
  "14 4",
  "2 2 8 2 2 6",
];

/** Props of `Chart.Line` */
export type ChartLineProps = {
  /** Data key of the series. It must be one of the `series` of `Chart.Root`. */
  dataKey: string;
  /**
   * Dash pattern of the line, for example `"8 4"`. Set it to give a line a
   * second signal besides color. The line is solid by default.
   */
  strokeDasharray?: string;
  /**
   * How the line connects its points: smooth (`"monotone"`, which never
   * overshoots the data), straight (`"linear"`) or as steps (`"step"`).
   * @default "monotone"
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  curve?: "monotone" | "linear" | "step";
  /**
   * Draws a dot at each data point.
   * @default false
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  showDots?: boolean;
  /**
   * Radius of the dots in px. Used with `showDots`.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  dotSize?: number;
  /**
   * Draws your own mark at each data point instead of the default dot. The
   * mark is purely decorative: Nimbus hides it from assistive technology and
   * gives it no pointer events and no focus. Do not use color as the only
   * signal, and show any information of the mark in the tooltip or the legend
   * too. Return `null` to draw nothing at a point.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  renderDot?: (point: ChartDotPoint) => ReactElement | null;
  /**
   * Joins the line across missing values (`null` or `undefined`) instead of
   * leaving a gap.
   * @default false
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  connectNulls?: boolean;
  /**
   * Writes the value above each point, formatted with `valueFormatter` of
   * `Chart.Root` when it is set.
   * @default false
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  showValueLabels?: boolean;
  /**
   * Writes the category name above each point. Set `categoryKey` too.
   * @default false
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  showCategoryLabels?: boolean;
  /**
   * Key of the data field that holds the category name, for example `"month"`.
   * Used by `showCategoryLabels`.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  categoryKey?: string;
};

/**
 * What `renderDot` receives for one data point.
 *
 * @experimental This type is experimental and may change or be removed in future versions.
 */
export type ChartDotPoint = {
  /** Horizontal position of the point in the chart, in px */
  x: number;
  /** Vertical position of the point in the chart, in px */
  y: number;
  /** Position of the row in `data` */
  index: number;
  /** The row of `data` itself */
  datum: object;
  /** Color of the series, a CSS value */
  color: string;
  /** Data key of the series */
  seriesKey: string;
};

/**
 * # Chart.Line
 *
 * Draws a series as a smooth line. Color, label and animation come from
 * `Chart.Root`. A line is solid unless you set `strokeDasharray`.
 *
 * @example
 * ```tsx
 * <Chart.Line dataKey="trend" />
 * ```
 */
export const ChartLine = ({
  dataKey,
  strokeDasharray,
  curve = "monotone",
  showDots = false,
  dotSize,
  renderDot,
  connectNulls = false,
  showValueLabels = false,
  showCategoryLabels = false,
  categoryKey,
}: ChartLineProps) => {
  const { series, isAnimationActive, valueFormatter } = useChartContext();
  const numberFormatter = useNumberFormatter();
  const index = series.findIndex((s) => s.key === dataKey);
  if (index === -1) return null;
  const color = series[index].color;
  const formatValue = (value: unknown) =>
    typeof value === "number"
      ? valueFormatter
        ? valueFormatter(value)
        : numberFormatter.format(value)
      : String(value);
  const dot = renderDot
    ? // Recharts calls the function for each point. The wrapper makes the
      // mark decorative.
      (props: {
        cx?: number;
        cy?: number;
        index?: number;
        payload?: object;
      }) => (
        <ChartDecorative key={props.index}>
          {renderDot({
            x: props.cx ?? 0,
            y: props.cy ?? 0,
            index: props.index ?? 0,
            datum: props.payload ?? {},
            color,
            seriesKey: dataKey,
          })}
        </ChartDecorative>
      )
    : showDots
      ? {
          fill: color,
          stroke: "var(--nimbus-colors-bg)",
          strokeWidth: 1,
          ...(dotSize === undefined ? {} : { r: dotSize }),
        }
      : false;
  return (
    <Line
      dataKey={dataKey}
      // The default is "monotone", not "natural": natural interpolation can
      // overshoot and draw below the data minimum (even below zero), which
      // shows values that are not in the data. Monotone never overshoots.
      type={curve}
      stroke={color}
      strokeWidth={2}
      strokeDasharray={strokeDasharray}
      dot={dot as never}
      connectNulls={connectNulls}
      isAnimationActive={isAnimationActive}
    >
      {showCategoryLabels && categoryKey !== undefined && (
        <LabelList
          dataKey={categoryKey}
          position="top"
          offset={showValueLabels ? 22 : 8}
        />
      )}
      {showValueLabels && (
        <LabelList dataKey={dataKey} position="top" formatter={formatValue} />
      )}
    </Line>
  );
};

ChartLine.displayName = "Chart.Line";
