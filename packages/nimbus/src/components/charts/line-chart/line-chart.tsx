import { LineChart as RechartsLineChart } from "recharts";
import { ChartContainer } from "@/components/charts/chart/chart-container";
import {
  useChartClick,
  useChartContext,
} from "@/components/charts/chart/chart.context";
import { ChartActivePointTracker } from "@/components/charts/chart/components/chart-active-point-tracker";
import { ChartGrid } from "@/components/charts/chart/components/chart-grid";
import {
  ChartLine,
  LINE_DASH_PATTERNS,
  MAX_SOLID_SERIES,
} from "@/components/charts/chart/components/chart-line";
import { ChartTooltipPart } from "@/components/charts/chart/components/chart-tooltip-part";
import { ChartXAxis } from "@/components/charts/chart/components/chart-x-axis";
import { ChartYAxis } from "@/components/charts/chart/components/chart-y-axis";
import type { LineChartProps } from "./line-chart.types";

type LineChartPlotProps = Pick<
  LineChartProps,
  | "data"
  | "xAxisKey"
  | "curve"
  | "showDots"
  | "dotSize"
  | "renderDot"
  | "connectNulls"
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
const LineChartPlot = ({
  data,
  xAxisKey,
  showGrid,
  showYAxis,
  curve,
  showDots,
  dotSize,
  renderDot,
  connectNulls,
  showValueLabels,
  showCategoryLabels,
}: LineChartPlotProps) => {
  const { series, labelProps } = useChartContext();
  const handleClick = useChartClick();

  // The margin gives the first and last x axis label room at the chart edge.
  // `preserveStartEnd` always draws the first and last label, even when a
  // long label would cross the edge (the default interval drops it, and
  // `interval={0}` cuts it off). Middle labels that would overlap are dropped.
  return (
    <RechartsLineChart
      data={data}
      {...labelProps}
      onClick={handleClick}
      // Labels above the points need room at the top: 22 px for each label
      // type, so a point at the axis maximum does not clip them
      margin={{
        left: 12,
        right: 12,
        top:
          5 +
          (Number(Boolean(showValueLabels)) +
            Number(Boolean(showCategoryLabels))) *
            22,
        bottom: 5,
      }}
    >
      {showGrid && <ChartGrid />}
      <ChartXAxis dataKey={xAxisKey} />
      {showYAxis && <ChartYAxis />}
      <ChartTooltipPart />
      <ChartActivePointTracker />
      {series.map((item, index) => (
        <ChartLine
          key={item.key}
          dataKey={item.key}
          curve={curve}
          showDots={showDots}
          dotSize={dotSize}
          renderDot={renderDot}
          connectNulls={connectNulls}
          showValueLabels={showValueLabels}
          showCategoryLabels={showCategoryLabels}
          categoryKey={xAxisKey}
          strokeDasharray={
            series.length > MAX_SOLID_SERIES
              ? LINE_DASH_PATTERNS[index % LINE_DASH_PATTERNS.length]
              : undefined
          }
        />
      ))}
    </RechartsLineChart>
  );
};

/**
 * # LineChart
 *
 * Shows how values change along an ordered x axis, with one smooth line per
 * series. Pass the rows as `data`, the x axis field as `xAxisKey`, the data
 * keys to draw as `series`, and the label and color of each series in
 * `config`. With more than 3 series, each line also gets a dash pattern (six patterns in total; with more than 6 series the patterns repeat),
 * so color is not the only signal. The legend is shown for two or more series.
 *
 * @example
 * ```tsx
 * <LineChart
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
export const LineChart = (props: LineChartProps) => {
  const {
    xAxisKey,
    series,
    showGrid = true,
    showYAxis = false,
    curve,
    showDots,
    dotSize,
    renderDot,
    connectNulls,
    showValueLabels,
    showCategoryLabels,
    ...rest
  } = props;

  return (
    <ChartContainer {...rest} seriesKeys={series}>
      <LineChartPlot
        data={rest.data}
        xAxisKey={xAxisKey}
        showGrid={showGrid}
        showYAxis={showYAxis}
        curve={curve}
        showDots={showDots}
        dotSize={dotSize}
        renderDot={renderDot}
        connectNulls={connectNulls}
        showValueLabels={showValueLabels}
        showCategoryLabels={showCategoryLabels}
      />
    </ChartContainer>
  );
};

LineChart.displayName = "LineChart";
