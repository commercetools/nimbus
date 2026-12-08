import {
  BarChart as RechartsBarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartContainer } from "@/components/charts/chart/chart-container";
import {
  useChartContext,
  useChartTooltipProps,
} from "@/components/charts/chart/chart.context";
import { ChartTooltip } from "@/components/charts/chart/components/chart-tooltip";
import { getCategories } from "@/components/charts/chart/utils/chart-categories";
import { remapVerticalArrowKeys } from "@/components/charts/chart/utils/chart-keys";
import { ChartActivePointTracker } from "@/components/charts/chart/components/chart-active-point-tracker";
import { ChartBar } from "@/components/charts/chart/components/chart-bar";
import { ChartGrid } from "@/components/charts/chart/components/chart-grid";
import { ChartTooltipPart } from "@/components/charts/chart/components/chart-tooltip-part";
import { ChartXAxis } from "@/components/charts/chart/components/chart-x-axis";
import { ChartYAxis } from "@/components/charts/chart/components/chart-y-axis";
import type { BarChartProps } from "./bar-chart.types";

type BarChartPlotProps = Pick<
  BarChartProps,
  | "data"
  | "xAxisKey"
  | "stacked"
  | "highlightedIndex"
  | "orientation"
  | "barSize"
  | "barGap"
  | "barRadius"
  | "showValueLabels"
  | "showCategoryLabels"
  | "colorByCategory"
  | "negativePalette"
> & {
  /** The data keys to draw (with `colorByCategory`, the context holds categories) */
  barKeys: readonly string[];
  showGrid: boolean;
  showYAxis: boolean;
};

/**
 * The Recharts chart. It reads the resolved series, the animation setting and
 * the accessible name from the surrounding `ChartContainer`.
 */
const BarChartPlot = ({
  data,
  xAxisKey,
  stacked,
  showGrid,
  showYAxis,
  highlightedIndex,
  orientation = "vertical",
  barSize,
  barGap,
  barRadius,
  showValueLabels,
  showCategoryLabels,
  colorByCategory,
  negativePalette,
  barKeys,
}: BarChartPlotProps) => {
  const { labelProps, valueFormatter, categoryFormatter, showTooltip } =
    useChartContext();
  const tooltipProps = useChartTooltipProps();
  const horizontal = orientation === "horizontal";
  const aboveLabels =
    Number(Boolean(showValueLabels)) + Number(Boolean(showCategoryLabels));
  const labelMargin =
    stacked || aboveLabels === 0
      ? undefined
      : horizontal
        ? showValueLabels
          ? { top: 5, right: 40, bottom: 5, left: 5 }
          : undefined
        : { top: 5 + aboveLabels * 22, right: 5, bottom: 5, left: 5 };

  return (
    <RechartsBarChart
      data={data}
      layout={horizontal ? "vertical" : "horizontal"}
      barGap={barGap}
      // Labels outside the bars (above, or to the right) need room beyond the
      // plot: a bar that reaches the axis maximum would clip them
      margin={labelMargin}
      {...labelProps}
    >
      {horizontal ? (
        <>
          {showGrid && <CartesianGrid horizontal={false} />}
          {/* The value axis is hidden unless `showYAxis` is set */}
          <XAxis
            type="number"
            hide={!showYAxis}
            axisLine={false}
            tickLine={false}
            tickFormatter={
              valueFormatter
                ? (value) => valueFormatter(Number(value))
                : undefined
            }
          />
          <YAxis
            type="category"
            dataKey={xAxisKey}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
            // The width follows the longest name, so no name is cut off
            width="auto"
            tickFormatter={
              categoryFormatter
                ? (value) => categoryFormatter(String(value))
                : undefined
            }
          />
        </>
      ) : (
        <>
          {showGrid && <ChartGrid />}
          <ChartXAxis dataKey={xAxisKey} />
          {showYAxis && <ChartYAxis />}
        </>
      )}
      {colorByCategory ? (
        // The categories are the series, so the tooltip finds the row by `nameKey`
        showTooltip && (
          <Tooltip
            content={<ChartTooltip nameKey={xAxisKey} />}
            {...tooltipProps}
          />
        )
      ) : (
        <ChartTooltipPart />
      )}
      <ChartActivePointTracker />
      {barKeys.map((key) => (
        <ChartBar
          key={key}
          dataKey={key}
          stacked={stacked}
          highlightedIndex={highlightedIndex}
          barSize={barSize}
          barRadius={barRadius}
          showValueLabels={showValueLabels}
          showCategoryLabels={showCategoryLabels}
          categoryKey={xAxisKey}
          colorByCategory={colorByCategory}
          negativePalette={negativePalette}
        />
      ))}
    </RechartsBarChart>
  );
};

/** Warns once that `colorByCategory` needs exactly one series */
let warnedColorByCategory = false;
const warnColorByCategory = () => {
  if (process.env.NODE_ENV === "production" || warnedColorByCategory) return;
  warnedColorByCategory = true;
  console.warn(
    "[Nimbus] BarChart: `colorByCategory` needs exactly one series and is ignored."
  );
};

/**
 * # BarChart
 *
 * Compares values across categories with vertical bars. Pass the rows as
 * `data`, the x axis field as `xAxisKey`, the data keys to draw as `series`,
 * and the label and color of each series in `config`. Series sit side by side,
 * or on top of each other with `stacked`. The legend is shown for two or more
 * series.
 *
 * @example
 * ```tsx
 * <BarChart
 *   aria-label="Visitors per month"
 *   data={[
 *     { month: "Jan", desktop: 186, mobile: 80 },
 *     { month: "Feb", desktop: 305, mobile: 200 },
 *   ]}
 *   xAxisKey="month"
 *   series={["desktop", "mobile"]}
 *   config={{
 *     desktop: { label: "Desktop", palette: "ctviolet" },
 *     mobile: { label: "Mobile", palette: "orange" },
 *   }}
 * />
 * ```
 *
 * @supportsStyleProps
 *
 * @beta This component is in beta and may change in future minor versions.
 */
export const BarChart = (props: BarChartProps) => {
  const {
    xAxisKey,
    series,
    showGrid = true,
    showYAxis = false,
    stacked = false,
    highlightedIndex,
    orientation,
    barSize,
    barGap,
    barRadius,
    showValueLabels,
    showCategoryLabels,
    colorByCategory,
    negativePalette,
    ...rest
  } = props;

  const { onKeyDownCapture } = rest;
  // With one series per category, the categories are the series of the chart
  const useCategories = colorByCategory === true && series.length === 1;
  if (colorByCategory && series.length !== 1) warnColorByCategory();
  const seriesKeys = useCategories
    ? getCategories(rest.data, xAxisKey)
    : series;

  return (
    <ChartContainer
      {...rest}
      seriesKeys={seriesKeys}
      // Horizontal bars move through the categories with ArrowDown and ArrowUp
      onKeyDownCapture={(event) => {
        onKeyDownCapture?.(event);
        if (orientation === "horizontal") remapVerticalArrowKeys(event);
      }}
    >
      <BarChartPlot
        data={rest.data}
        xAxisKey={xAxisKey}
        stacked={stacked}
        showGrid={showGrid}
        showYAxis={showYAxis}
        highlightedIndex={highlightedIndex}
        orientation={orientation}
        barSize={barSize}
        barGap={barGap}
        barRadius={barRadius}
        showValueLabels={showValueLabels}
        showCategoryLabels={showCategoryLabels}
        colorByCategory={useCategories}
        negativePalette={negativePalette}
        barKeys={series}
      />
    </ChartContainer>
  );
};

BarChart.displayName = "BarChart";
