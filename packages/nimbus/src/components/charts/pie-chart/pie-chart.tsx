import { useNumberFormatter } from "react-aria";
import {
  Cell,
  Pie,
  PieChart as RechartsPieChart,
  Sector,
  Tooltip,
} from "recharts";
import { ChartContainer } from "@/components/charts/chart/chart-container";
import {
  useChartContext,
  useChartItemClick,
  useChartTooltipProps,
} from "@/components/charts/chart/chart.context";
import {
  getCategories,
  getCategory,
} from "@/components/charts/chart/utils/chart-categories";
import {
  CHART_ROW_INDEX,
  ChartActivePointTracker,
} from "@/components/charts/chart/components/chart-active-point-tracker";
import { ChartTooltip } from "@/components/charts/chart/components/chart-tooltip";
import { toRechartsAngles } from "@/components/charts/chart/utils/chart-angles";
import { getChartContrastColor } from "@/components/charts/chart/utils/chart-config";
import type { PieChartProps } from "./pie-chart.types";

type PieChartPlotProps = Pick<
  PieChartProps,
  | "data"
  | "nameKey"
  | "valueKey"
  | "valueLabels"
  | "innerRadius"
  | "highlightedIndex"
  | "startAngle"
  | "endAngle"
  | "showLabels"
  | "labelContent"
  | "labelPosition"
  | "showLabelLines"
  | "separator"
>;

/** What Recharts passes to the `label` function of a `Pie` */
type PieLabelProps = {
  cx: number;
  cy: number;
  midAngle: number;
  innerRadius: number;
  outerRadius: number;
  x: number;
  y: number;
  textAnchor: "start" | "middle" | "end" | "inherit";
  percent: number;
  value: number;
  fill: string;
  payload: object;
};

/** Today's angles: the pie starts at 3 o'clock and runs counterclockwise */
const DEFAULT_START_ANGLE = 90;
const DEFAULT_END_ANGLE = -270;

/**
 * Recharts takes both the `innerRadius` and the `outerRadius` of a pie as
 * percents of the same size: half of the smaller side of the chart. `Pie` sets
 * `outerRadius` to 80%, the same as the Recharts default, so the outer radius is
 * 0.8 of that size. The `innerRadius` prop is a percent of the outer radius, so
 * it is multiplied by this ratio before it is passed to Recharts.
 */
const OUTER_RADIUS_RATIO = 0.8;

/** The outer radius of the pie, in percent of Recharts' size */
const OUTER_PERCENT = OUTER_RADIUS_RATIO * 100;

/** How much larger (in px) a highlighted slice is drawn */
const HIGHLIGHT_GROWTH = 10;

/** The allowed range of the `innerRadius` prop, in percent of the outer radius */
const MIN_INNER_RADIUS = 0;
const MAX_INNER_RADIUS = 95;
/** The smallest thickness of a ring in a pie with several rings, in percent */
const MIN_RING_BAND = 4;

/**
 * The Recharts chart. It reads the resolved categories, the animation setting
 * and the accessible name from the surrounding `ChartContainer`.
 */
const PieChartPlot = ({
  data,
  nameKey,
  valueKey,
  valueLabels,
  innerRadius = MIN_INNER_RADIUS,
  highlightedIndex,
  startAngle = DEFAULT_START_ANGLE,
  endAngle = DEFAULT_END_ANGLE,
  showLabels = false,
  labelContent = "value",
  labelPosition = "outside",
  showLabelLines = true,
  separator = "stroke",
}: PieChartPlotProps) => {
  const { series, isAnimationActive, showTooltip, labelProps, valueFormatter } =
    useChartContext();
  const numberFormatter = useNumberFormatter();
  const percentFormatter = useNumberFormatter({ style: "percent" });
  const angles = toRechartsAngles(startAngle, endAngle);
  const handleClick = useChartItemClick((row) =>
    String((row as Record<string, unknown>)[nameKey])
  );

  const clampedInnerRadius = Math.min(
    MAX_INNER_RADIUS,
    Math.max(MIN_INNER_RADIUS, innerRadius)
  );
  // One ring per value key. A single key is the plain pie.
  const valueKeys = typeof valueKey === "string" ? [valueKey] : [...valueKey];
  const multi = valueKeys.length >= 2;
  const bandGap = 2;
  // With several rings, the hole is reduced so that each ring keeps at least
  // `MIN_RING_BAND` percent of thickness
  const innerRadiusPercent = multi
    ? Math.min(
        clampedInnerRadius * OUTER_RADIUS_RATIO,
        OUTER_PERCENT -
          valueKeys.length * MIN_RING_BAND -
          bandGap * (valueKeys.length - 1)
      )
    : clampedInnerRadius * OUTER_RADIUS_RATIO;
  const band =
    (OUTER_PERCENT - innerRadiusPercent - bandGap * (valueKeys.length - 1)) /
    valueKeys.length;
  const ringRadii = (index: number) =>
    multi
      ? {
          inner: innerRadiusPercent + index * (band + bandGap),
          outer: innerRadiusPercent + index * (band + bandGap) + band,
        }
      : { inner: innerRadiusPercent, outer: OUTER_PERCENT };

  // Rows whose category is not in `config` are not drawn
  const slices = data.flatMap((row, index) => {
    const item = series.find((s) => s.key === getCategory(row, nameKey));
    return item ? [{ row, item, index }] : [];
  });
  const tooltipProps = useChartTooltipProps(slices.map(({ index }) => index));

  const labelText = (props: PieLabelProps) => {
    if (labelContent === "percent")
      return percentFormatter.format(props.percent);
    if (labelContent === "name") {
      const key = getCategory(props.payload, nameKey);
      return series.find((s) => s.key === key)?.label ?? key;
    }
    return valueFormatter
      ? valueFormatter(props.value)
      : numberFormatter.format(props.value);
  };

  // Outside labels sit where Recharts puts them. Inside labels sit halfway
  // between the hole and the edge, in the text color of the slice color.
  const renderLabel = (props: PieLabelProps) => {
    if (labelPosition === "outside") {
      return (
        <text
          x={props.x}
          y={props.y}
          textAnchor={props.textAnchor}
          dominantBaseline="central"
          className="recharts-label recharts-pie-label-text"
        >
          {labelText(props)}
        </text>
      );
    }
    const radius = (props.innerRadius + props.outerRadius) / 2;
    const angle = (-props.midAngle * Math.PI) / 180;
    return (
      <text
        x={props.cx + radius * Math.cos(angle)}
        y={props.cy + radius * Math.sin(angle)}
        textAnchor="middle"
        dominantBaseline="central"
        className="recharts-label recharts-pie-label-text"
        style={{ fill: getChartContrastColor(props.fill) }}
      >
        {labelText(props)}
      </text>
    );
  };

  // Each copy knows its index in `data`, so that two rows with the same values
  // are told apart by the keyboard and by `onActiveDataPointChange`
  const rows = slices.map(({ row, index }) => ({
    ...row,
    [CHART_ROW_INDEX]: index,
  }));
  const renderRing = (key: string, ringIndex: number) => {
    const radii = ringRadii(ringIndex);
    // Labels are drawn on the outer ring only
    const labelled = showLabels && ringIndex === valueKeys.length - 1;
    return (
      <Pie
        key={key}
        // Several rings share the rows of the chart, so the keyboard has one
        // stop per category, not one per ring
        data={multi ? undefined : rows}
        dataKey={key}
        nameKey={nameKey}
        innerRadius={`${radii.inner}%`}
        outerRadius={`${radii.outer}%`}
        // Angles are set only when the consumer sets one, so that the default
        // output stays as it was
        {...(startAngle === DEFAULT_START_ANGLE &&
        endAngle === DEFAULT_END_ANGLE
          ? {}
          : angles)}
        label={labelled ? (renderLabel as never) : false}
        labelLine={
          labelled && labelPosition === "outside" && showLabelLines
            ? { stroke: "var(--nimbus-colors-border-emphasized)" }
            : false
        }
        isAnimationActive={isAnimationActive}
        // A highlighted slice is drawn larger. The shape must not set a string
        // `fill`: it would change the tooltip color.
        shape={
          highlightedIndex === undefined
            ? undefined
            : (props) => (
                <Sector
                  {...props}
                  outerRadius={
                    props.outerRadius +
                    (slices[props.index]?.index === highlightedIndex
                      ? HIGHLIGHT_GROWTH
                      : 0)
                  }
                />
              )
        }
        onClick={
          handleClick
            ? (_entry, index) => handleClick({ payload: slices[index]?.row })
            : undefined
        }
      >
        {slices.map(({ item }, index) => (
          <Cell
            key={`${item.key}-${index}`}
            fill={item.color}
            stroke={separator === "none" ? "none" : "var(--nimbus-colors-bg)"}
            strokeWidth={separator === "none" ? 0 : 2}
          />
        ))}
      </Pie>
    );
  };

  return (
    <RechartsPieChart {...labelProps} data={multi ? rows : undefined}>
      {showTooltip && (
        <Tooltip
          content={
            <ChartTooltip
              nameKey={nameKey}
              valueKeys={multi ? valueKeys : undefined}
              valueLabels={valueLabels}
            />
          }
          {...tooltipProps}
        />
      )}
      <ChartActivePointTracker />
      {valueKeys.map(renderRing)}
    </RechartsPieChart>
  );
};

/**
 * # PieChart
 *
 * Shows how a total is split into categories, with one slice per row of
 * `data`. Name the field that holds the category with `nameKey` and the field
 * that holds its value with `valueKey`. Each category takes its label and color
 * from the `config` entry with the same name. Slices are separated by a 2 px
 * stroke in the background color. The legend is shown for two or more
 * categories.
 *
 * @example
 * ```tsx
 * <PieChart
 *   aria-label="Visitors by browser"
 *   data={[
 *     { browser: "chrome", visitors: 275 },
 *     { browser: "safari", visitors: 200 },
 *   ]}
 *   nameKey="browser"
 *   valueKey="visitors"
 *   config={{
 *     chrome: { label: "Chrome", palette: "ctviolet" },
 *     safari: { label: "Safari", palette: "orange" },
 *   }}
 * />
 * ```
 *
 * @supportsStyleProps
 *
 * @beta This component is in beta and may change in future minor versions.
 */
export const PieChart = (props: PieChartProps) => {
  const {
    nameKey,
    valueKey,
    valueLabels,
    innerRadius,
    highlightedIndex,
    startAngle,
    endAngle,
    showLabels,
    labelContent,
    labelPosition,
    showLabelLines,
    separator,
    ...rest
  } = props;
  // An empty `valueKey` array has nothing to draw
  if (typeof valueKey !== "string" && valueKey.length === 0) {
    console.warn(
      "Nimbus PieChart: `valueKey` is an empty array. Nothing is drawn."
    );
    return null;
  }
  // Each distinct value of `nameKey` is a category, in data order
  const categories = getCategories(rest.data, nameKey);

  return (
    <ChartContainer {...rest} seriesKeys={categories}>
      <PieChartPlot
        data={rest.data}
        nameKey={nameKey}
        valueKey={valueKey}
        valueLabels={valueLabels}
        innerRadius={innerRadius}
        highlightedIndex={highlightedIndex}
        startAngle={startAngle}
        endAngle={endAngle}
        showLabels={showLabels}
        labelContent={labelContent}
        labelPosition={labelPosition}
        showLabelLines={showLabelLines}
        separator={separator}
      />
    </ChartContainer>
  );
};

PieChart.displayName = "PieChart";
