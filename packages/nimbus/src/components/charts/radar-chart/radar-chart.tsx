import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart as RechartsRadarChart,
  Tooltip,
} from "recharts";
import { ChartContainer } from "@/components/charts/chart/chart-container";
import {
  useChartContext,
  useChartClick,
  useChartTooltipProps,
} from "@/components/charts/chart/chart.context";
import { ChartActivePointTracker } from "@/components/charts/chart/components/chart-active-point-tracker";
import { ChartDecorative } from "@/components/charts/chart/components/chart-decorative";
import { ChartTooltip } from "@/components/charts/chart/components/chart-tooltip";
import type { RadarChartProps } from "./radar-chart.types";

/** Opacity of the polygon fill. The outline uses the full series color. */
const RADAR_FILL_OPACITY = 0.3;

type RadarChartPlotProps = Pick<
  RadarChartProps,
  | "data"
  | "xAxisKey"
  | "showDots"
  | "dotSize"
  | "polygonFillOpacity"
  | "gridShape"
  | "showRadialLines"
  | "gridFill"
  | "gridRadii"
  | "showRadiusAxis"
  | "radiusAxisAngle"
  | "renderCategoryLabel"
> & {
  showGrid: boolean;
};

/** Opacity of the grid fill */
const GRID_FILL_OPACITY = 0.2;

/**
 * The Recharts chart. It reads the resolved series, the animation setting and
 * the accessible name from the surrounding `ChartContainer`.
 */
const RadarChartPlot = ({
  data,
  xAxisKey,
  showGrid,
  showDots = false,
  dotSize,
  polygonFillOpacity = RADAR_FILL_OPACITY,
  gridShape = "polygon",
  showRadialLines = true,
  gridFill = false,
  gridRadii,
  showRadiusAxis = false,
  radiusAxisAngle = 60,
  renderCategoryLabel,
}: RadarChartPlotProps) => {
  const {
    series,
    isAnimationActive,
    showTooltip,
    labelProps,
    categoryFormatter,
    valueFormatter,
  } = useChartContext();
  const tooltipProps = useChartTooltipProps();
  const handleClick = useChartClick();

  return (
    <RechartsRadarChart data={data} {...labelProps} onClick={handleClick}>
      {showGrid && (
        <PolarGrid
          gridType={gridShape}
          radialLines={showRadialLines}
          polarRadius={gridRadii ? [...gridRadii] : undefined}
          {...(gridFill && series[0]
            ? { fill: series[0].color, fillOpacity: GRID_FILL_OPACITY }
            : {})}
        />
      )}
      <PolarAngleAxis
        dataKey={xAxisKey}
        tickFormatter={
          categoryFormatter
            ? (value) => categoryFormatter(String(value))
            : undefined
        }
        // A render function draws the label. The wrapper makes it decorative.
        tick={
          renderCategoryLabel
            ? (((props: {
                x: number;
                y: number;
                index: number;
                textAnchor: "start" | "middle" | "end";
                payload: { value: string };
              }) => (
                <ChartDecorative key={props.index}>
                  {renderCategoryLabel({
                    x: props.x,
                    y: props.y,
                    index: props.index,
                    value: categoryFormatter
                      ? categoryFormatter(String(props.payload.value))
                      : String(props.payload.value),
                    datum: data[props.index] ?? {},
                    textAnchor: props.textAnchor,
                  })}
                </ChartDecorative>
              )) as never)
            : undefined
        }
      />
      {showRadiusAxis && (
        <PolarRadiusAxis
          angle={radiusAxisAngle}
          axisLine={false}
          tickLine={false}
          tickFormatter={
            valueFormatter
              ? (value) => valueFormatter(Number(value))
              : undefined
          }
        />
      )}
      {showTooltip && <Tooltip content={<ChartTooltip />} {...tooltipProps} />}
      <ChartActivePointTracker />
      {series.map((item) => (
        <Radar
          key={item.key}
          dataKey={item.key}
          stroke={item.color}
          strokeWidth={2}
          fill={item.color}
          fillOpacity={Math.min(1, Math.max(0, polygonFillOpacity))}
          dot={
            showDots
              ? {
                  fill: item.color,
                  fillOpacity: 1,
                  ...(dotSize === undefined ? {} : { r: dotSize }),
                }
              : false
          }
          isAnimationActive={isAnimationActive}
        />
      ))}
    </RechartsRadarChart>
  );
};

/**
 * # RadarChart
 *
 * Compares several measures of one or more series on spokes around a center.
 * Each series is a polygon with a low-opacity fill and a full-color outline.
 * Pass the rows as `data`, the field that names each spoke as `xAxisKey`, the
 * data keys to draw as `series`, and the label and color of each series in
 * `config`. The legend is shown for two or more series.
 *
 * @example
 * ```tsx
 * <RadarChart
 *   aria-label="Skills by player"
 *   data={[
 *     { skill: "Speed", alpha: 120, beta: 80 },
 *     { skill: "Power", alpha: 98, beta: 130 },
 *     { skill: "Range", alpha: 86, beta: 100 },
 *   ]}
 *   xAxisKey="skill"
 *   series={["alpha", "beta"]}
 *   config={{
 *     alpha: { label: "Alpha", palette: "ctviolet" },
 *     beta: { label: "Beta", palette: "orange" },
 *   }}
 * />
 * ```
 *
 * @supportsStyleProps
 *
 * @beta This component is in beta and may change in future minor versions.
 */
export const RadarChart = (props: RadarChartProps) => {
  const {
    xAxisKey,
    series,
    showGrid = true,
    showDots,
    dotSize,
    polygonFillOpacity,
    gridShape,
    showRadialLines,
    gridFill,
    gridRadii,
    showRadiusAxis,
    radiusAxisAngle,
    renderCategoryLabel,
    ...rest
  } = props;

  return (
    <ChartContainer {...rest} seriesKeys={series}>
      <RadarChartPlot
        data={rest.data}
        xAxisKey={xAxisKey}
        showGrid={showGrid}
        showDots={showDots}
        dotSize={dotSize}
        polygonFillOpacity={polygonFillOpacity}
        gridShape={gridShape}
        showRadialLines={showRadialLines}
        gridFill={gridFill}
        gridRadii={gridRadii}
        showRadiusAxis={showRadiusAxis}
        radiusAxisAngle={radiusAxisAngle}
        renderCategoryLabel={renderCategoryLabel}
      />
    </ChartContainer>
  );
};

RadarChart.displayName = "RadarChart";
