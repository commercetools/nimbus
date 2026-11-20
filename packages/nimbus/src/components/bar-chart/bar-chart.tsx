import {
  BarChart as RechartsBarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import { ChartContainer } from "@/components/chart/chart-container";
import { useChartContext } from "@/components/chart/chart.context";
import { remapVerticalArrowKeys } from "@/components/chart/utils/chart-keys";
import {
  ChartActivePointTracker,
  ChartBar,
  ChartGrid,
  ChartTooltipPart,
  ChartXAxis,
  ChartYAxis,
} from "@/components/chart/components";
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
> & {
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
}: BarChartPlotProps) => {
  const { series, labelProps, valueFormatter, categoryFormatter } =
    useChartContext();
  const horizontal = orientation === "horizontal";

  return (
    <RechartsBarChart
      data={data}
      layout={horizontal ? "vertical" : "horizontal"}
      barGap={barGap}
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
      <ChartTooltipPart />
      <ChartActivePointTracker />
      {series.map((item) => (
        <ChartBar
          key={item.key}
          dataKey={item.key}
          stacked={stacked}
          highlightedIndex={highlightedIndex}
          barSize={barSize}
          barRadius={barRadius}
          showValueLabels={showValueLabels}
          showCategoryLabels={showCategoryLabels}
          categoryKey={xAxisKey}
        />
      ))}
    </RechartsBarChart>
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
 * @experimental This component is experimental and may change or be removed in future versions.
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
    ...rest
  } = props;

  const { onKeyDownCapture } = rest;

  return (
    <ChartContainer
      {...rest}
      seriesKeys={series}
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
      />
    </ChartContainer>
  );
};

BarChart.displayName = "BarChart";
