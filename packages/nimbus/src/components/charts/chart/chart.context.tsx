import { createContext, useContext, type RefObject } from "react";
import type {
  ChartConfig,
  ChartDataPoint,
  ChartTooltipOptionProps,
} from "./chart.types";
import type { ResolvedChartSeries } from "./utils/chart-config";

/**
 * Values that `ChartContainer` resolves once and shares with the chart,
 * tooltip and legend, so labels and colors always match the drawing.
 */
export type ChartContextValue = Required<
  Pick<
    ChartTooltipOptionProps,
    | "tooltipIndicator"
    | "showTooltipLabel"
    | "showTooltipCursor"
    | "legendPosition"
  >
> &
  Pick<ChartTooltipOptionProps, "renderTooltipContent"> & {
    /** The rows of the chart, for `Chart.Plot` */
    data: readonly object[];
    /** Series with resolved label and CSS color, unknown keys already removed */
    series: ResolvedChartSeries[];
    /** Whether Recharts animates the drawing (prop, else off under reduced motion) */
    isAnimationActive: boolean;
    /** Whether the chart renders its tooltip */
    showTooltip: boolean;
    /** Accessible name of the chart (`aria-label` or `aria-labelledby`), for the Recharts chart element */
    labelProps: { "aria-label"?: string; "aria-labelledby"?: string };
    /** The `config` of the chart, for the icons of the legend and the tooltip */
    config: ChartConfig;
    /** Formats every number the chart shows (`valueFormatter` of the chart) */
    valueFormatter?: (value: number) => string;
    /** Formats the category labels of the axes (`categoryFormatter` of the chart) */
    categoryFormatter?: (value: string) => string;
    /** Formats the tooltip label (`tooltipLabelFormatter` of the chart) */
    tooltipLabelFormatter?: (label: string) => string;
    /** Called when the active data point changes (`onActiveDataPointChange` of the chart) */
    onActiveDataPointChange?: (point: ChartDataPoint | undefined) => void;
    /** Called when a data point is clicked or activated with Space (`onDataPointClick` of the chart) */
    onDataPointClick?: (point: ChartDataPoint) => void;
    /** Index of the data point whose tooltip is open at the start (`defaultActiveIndex` of the chart) */
    defaultActiveIndex?: number;
    /** True after Escape, until the next pointer move or arrow key: the tooltip is hidden */
    isTooltipHidden: boolean;
    /** Hides the tooltip until the next pointer move, arrow key or Enter (Escape) */
    hideTooltip: () => void;
    /** The active data point, kept for the Space key. Written by `ChartActivePointTracker`. */
    activePointRef: RefObject<ChartDataPoint | undefined>;
    /**
     * True while a click that a bar already reported is on its way up to the
     * chart. It keeps the chart-level click from reporting the same click again.
     */
    isItemClickReportedRef: RefObject<boolean>;
    /** Sets the text of the live region that announces the active data point */
    announce: (text: string) => void;
  };

export const ChartContext = createContext<ChartContextValue | undefined>(
  undefined
);

/**
 * Hook to access the resolved series and the animation setting.
 * @returns The values from the surrounding `ChartContainer`
 * @throws Error if used outside of `ChartContainer`
 */
export const useChartContext = (): ChartContextValue => {
  const context = useContext(ChartContext);
  if (!context) {
    throw new Error(
      "Chart parts must be used within Chart.Root (useChartContext was called outside ChartContainer)"
    );
  }
  return context;
};

/**
 * Props for every Recharts `Tooltip` of a Nimbus chart: Escape hides it, and
 * `defaultActiveIndex` opens it at the start.
 * @param plottedRows The index in `data` of each row that the chart draws, in
 * drawing order. Pass it when the chart leaves rows out, so that
 * `defaultActiveIndex` (an index in `data`) opens the right row. A row that is
 * not drawn opens no tooltip.
 * @returns `active` (false while hidden, otherwise left to Recharts), `defaultIndex` and `cursor`
 */
export const useChartTooltipProps = (plottedRows?: readonly number[]) => {
  const { isTooltipHidden, defaultActiveIndex, showTooltipCursor } =
    useChartContext();
  return {
    active: isTooltipHidden ? false : undefined,
    defaultIndex:
      plottedRows === undefined || defaultActiveIndex === undefined
        ? defaultActiveIndex
        : plottedRows.indexOf(defaultActiveIndex),
    // `undefined` keeps the Recharts cursor
    cursor: showTooltipCursor ? undefined : false,
  };
};

/**
 * Click handler for one drawn item (a bar, a slice or a ring) of a chart.
 * It reports the row of the item as a `ChartDataPoint`.
 * @param seriesKey The series (or category) that the item belongs to, or a
 * function that reads it from the row
 * @returns The handler, or `undefined` when the chart has no `onDataPointClick`
 */
export const useChartItemClick = (
  seriesKey?: string | ((row: object) => string)
) => {
  const { data, onDataPointClick, isItemClickReportedRef } = useChartContext();
  if (!onDataPointClick) return undefined;
  return (entry: { payload?: unknown }) => {
    const index = data.indexOf(entry.payload as object);
    if (index === -1) return;
    const datum = data[index];
    isItemClickReportedRef.current = true;
    onDataPointClick({
      index,
      datum,
      seriesKey: typeof seriesKey === "function" ? seriesKey(datum) : seriesKey,
    });
  };
};

/**
 * Click handler for the chart as a whole (line, area, radar and composed
 * charts): it reports the active data point, unless a bar item reported this
 * click already.
 * @returns The handler, or `undefined` when the chart has no `onDataPointClick`
 */
export const useChartClick = () => {
  const { onDataPointClick, activePointRef, isItemClickReportedRef } =
    useChartContext();
  if (!onDataPointClick) return undefined;
  return () => {
    // A bar reports its click first. The same click then reaches the chart.
    if (isItemClickReportedRef.current) {
      isItemClickReportedRef.current = false;
      return;
    }
    if (activePointRef.current) onDataPointClick(activePointRef.current);
  };
};
