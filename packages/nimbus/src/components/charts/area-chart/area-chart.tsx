import { AreaChart as RechartsAreaChart } from "recharts";
import { ChartStackModeProvider } from "@/components/charts/chart/components/chart-stack-mode";
import { ChartContainer } from "@/components/charts/chart/chart-container";
import {
  useChartClick,
  useChartContext,
} from "@/components/charts/chart/chart.context";
import { ChartActivePointTracker } from "@/components/charts/chart/components/chart-active-point-tracker";
import { ChartArea } from "@/components/charts/chart/components/chart-area";
import { ChartGrid } from "@/components/charts/chart/components/chart-grid";
import { ChartTooltipPart } from "@/components/charts/chart/components/chart-tooltip-part";
import { ChartXAxis } from "@/components/charts/chart/components/chart-x-axis";
import { ChartYAxis } from "@/components/charts/chart/components/chart-y-axis";
import type { AreaChartProps } from "./area-chart.types";

type AreaChartPlotProps = Pick<
  AreaChartProps,
  "data" | "xAxisKey" | "stacked" | "curve" | "areaFill" | "connectNulls"
> & {
  showGrid: boolean;
  showYAxis: boolean;
};

/**
 * The Recharts chart. It reads the resolved series, the animation setting and
 * the accessible name from the surrounding `ChartContainer`.
 */
const AreaChartPlot = ({
  data,
  xAxisKey,
  stacked,
  showGrid,
  showYAxis,
  curve,
  areaFill,
  connectNulls,
}: AreaChartPlotProps) => {
  const { series, labelProps } = useChartContext();
  const handleClick = useChartClick();

  // The margin gives the first and last x axis label room at the chart edge.
  // `preserveStartEnd` always draws the first and last label, even when a
  // long label would cross the edge (the default interval drops it, and
  // `interval={0}` cuts it off). Middle labels that would overlap are dropped.
  return (
    <RechartsAreaChart
      data={data}
      {...labelProps}
      onClick={handleClick}
      margin={{ left: 12, right: 12, top: 5, bottom: 5 }}
      stackOffset={stacked === "percent" ? "expand" : undefined}
    >
      <ChartStackModeProvider
        value={stacked === "percent" ? "percent" : "none"}
      >
        {showGrid && <ChartGrid />}
        <ChartXAxis dataKey={xAxisKey} />
        {showYAxis && <ChartYAxis />}
        <ChartTooltipPart />
        <ChartActivePointTracker />
        {series.map((item) => (
          <ChartArea
            key={item.key}
            dataKey={item.key}
            stacked={Boolean(stacked)}
            curve={curve}
            areaFill={areaFill}
            connectNulls={connectNulls}
          />
        ))}
      </ChartStackModeProvider>
    </RechartsAreaChart>
  );
};

/**
 * # AreaChart
 *
 * Shows how values change along an ordered x axis, with a smooth line and a
 * filled area per series. The fill fades from the series color at the line to
 * almost transparent at the baseline. Pass the rows as `data`, the x axis
 * field as `xAxisKey`, the data keys to draw as `series`, and the label and
 * color of each series in `config`. Use `stacked` to add the series up. The
 * legend is shown for two or more series.
 *
 * @example
 * ```tsx
 * <AreaChart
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
export const AreaChart = (props: AreaChartProps) => {
  const {
    xAxisKey,
    series,
    showGrid = true,
    showYAxis = false,
    stacked = false,
    curve,
    areaFill,
    connectNulls,
    ...rest
  } = props;

  return (
    <ChartContainer {...rest} seriesKeys={series}>
      <AreaChartPlot
        data={rest.data}
        xAxisKey={xAxisKey}
        stacked={stacked}
        showGrid={showGrid}
        showYAxis={showYAxis}
        curve={curve}
        areaFill={areaFill}
        connectNulls={connectNulls}
      />
    </ChartContainer>
  );
};

AreaChart.displayName = "AreaChart";
