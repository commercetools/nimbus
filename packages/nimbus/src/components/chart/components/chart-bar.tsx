import { useNumberFormatter } from "react-aria";
import { Bar, Cell, LabelList, Rectangle, useChartLayout } from "recharts";
import { useChartContext, useChartItemClick } from "../chart.context";
import type { ChartPalette } from "../chart.palettes";
import {
  getChartContrastColor,
  getChartPaletteColor,
} from "../utils/chart-config";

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
  /**
   * Thickness of each bar in px. Recharts chooses the size when it is not set.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  barSize?: number;
  /**
   * Corner radius of the bars in px. In a stack only the outer ends of the
   * stack are rounded (this assumes that the stacked bars are the first and
   * the last of `series`).
   * @default 0
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  barRadius?: number;
  /**
   * Writes the value on each bar, formatted with `valueFormatter` of
   * `Chart.Root` when it is set.
   * @default false
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  showValueLabels?: boolean;
  /**
   * Writes the category name on each bar. Set `categoryKey` too.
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
  /**
   * Colors each bar with the `config` color of its category, the value of
   * `categoryKey`, instead of one color for the series. The `series` of
   * `Chart.Root` must then list the categories (not the data key), so the
   * legend shows them. Use it with a single series. Set `categoryKey` too.
   * @default false
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  colorByCategory?: boolean;
  /**
   * Color of the bars whose value is below 0. The bar position below the zero
   * line shows the sign too, so color is not the only signal. The legend does
   * not list this color. It wins over `colorByCategory` for negative values.
   * @experimental This prop is experimental and may change or be removed in future versions.
   */
  negativePalette?: ChartPalette;
};

/**
 * Corner radius of one bar. A stacked bar rounds only the ends of the whole
 * stack: Recharts takes the corners as top left, top right, bottom right and
 * bottom left. The first series is at the bottom (or at the left in a
 * horizontal chart), the last series is at the top (or at the right).
 */
const cornerRadius = (
  radius: number,
  stacked: boolean,
  position: number,
  count: number,
  horizontalBars: boolean
): number | [number, number, number, number] => {
  if (!stacked || count < 2) return radius;
  const first = position === 0;
  const last = position === count - 1;
  if (horizontalBars) {
    return [
      first ? radius : 0,
      last ? radius : 0,
      last ? radius : 0,
      first ? radius : 0,
    ];
  }
  return [
    last ? radius : 0,
    last ? radius : 0,
    first ? radius : 0,
    first ? radius : 0,
  ];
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
  barSize,
  barRadius,
  showValueLabels = false,
  showCategoryLabels = false,
  categoryKey,
  colorByCategory = false,
  negativePalette,
}: ChartBarProps) => {
  const { data, series, isAnimationActive, valueFormatter } = useChartContext();
  const handleClick = useChartItemClick(dataKey);
  const numberFormatter = useNumberFormatter();
  // Recharts calls the layout of horizontal bars "vertical"
  const horizontalBars = useChartLayout() === "vertical";
  const position = series.findIndex((s) => s.key === dataKey);
  const item = series[position];
  // With `colorByCategory` the series are categories, not the data key
  if (!item && !colorByCategory) return null;
  const baseColor = item?.color ?? "var(--nimbus-colors-neutral-9)";
  const contrastColor = getChartContrastColor(baseColor);
  const perRow = colorByCategory || negativePalette !== undefined;
  // The color of one bar: below zero, then its category, then the series
  const rowColor = (row: object): string => {
    const record = row as Record<string, unknown>;
    if (negativePalette !== undefined && Number(record[dataKey]) < 0) {
      return getChartPaletteColor(negativePalette);
    }
    if (colorByCategory && categoryKey !== undefined) {
      const category = series.find(
        (s) => s.key === String(record[categoryKey])
      );
      if (category) return category.color;
    }
    return baseColor;
  };
  const formatValue = (value: unknown) =>
    typeof value === "number"
      ? valueFormatter
        ? valueFormatter(value)
        : numberFormatter.format(value)
      : String(value);
  return (
    <Bar
      dataKey={dataKey}
      fill={baseColor}
      stroke="var(--nimbus-colors-bg)"
      strokeWidth={2}
      stackId={stacked ? "stack" : undefined}
      barSize={barSize}
      radius={
        barRadius === undefined
          ? undefined
          : cornerRadius(
              barRadius,
              stacked && !colorByCategory,
              position,
              series.length,
              horizontalBars
            )
      }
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
    >
      {perRow &&
        data.map((row, index) => <Cell key={index} fill={rowColor(row)} />)}
      {showCategoryLabels && categoryKey !== undefined && horizontalBars && (
        <LabelList
          // Inside a horizontal bar, at its start, in the text color of that
          // bar's color
          content={
            ((props: {
              x?: number;
              y?: number;
              height?: number;
              index?: number;
            }) => {
              const row = data[props.index ?? -1] as
                Record<string, unknown> | undefined;
              if (!row) return <g />;
              return (
                <text
                  x={(props.x ?? 0) + 8}
                  y={(props.y ?? 0) + (props.height ?? 0) / 2}
                  dominantBaseline="central"
                  className="recharts-label"
                  style={{ fill: getChartContrastColor(rowColor(row)) }}
                >
                  {String(row[categoryKey])}
                </text>
              );
            }) as never
          }
        />
      )}
      {showCategoryLabels && categoryKey !== undefined && !horizontalBars && (
        <LabelList
          dataKey={categoryKey}
          // On vertical bars the name sits above the bar, and above the value
          // when there is one. In a stack it sits inside the segment.
          position={stacked ? "insideTop" : "top"}
          offset={stacked ? 8 : showValueLabels ? 22 : 6}
          fill={stacked ? contrastColor : undefined}
        />
      )}
      {showValueLabels && (
        <LabelList
          dataKey={dataKey}
          position={stacked ? "center" : horizontalBars ? "right" : "top"}
          formatter={formatValue}
          fill={stacked ? contrastColor : undefined}
        />
      )}
    </Bar>
  );
};

ChartBar.displayName = "Chart.Bar";
