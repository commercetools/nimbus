import { useId } from "react";
import { useNumberFormatter } from "react-aria";
import {
  Cell,
  LabelList,
  PolarAngleAxis,
  PolarGrid,
  RadialBar,
  Sector,
  RadialBarChart as RechartsRadialBarChart,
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
import { ChartActivePointTracker } from "@/components/charts/chart/components/chart-active-point-tracker";
import { ChartTooltip } from "@/components/charts/chart/components/chart-tooltip";
import { toRechartsAngles } from "@/components/charts/chart/utils/chart-angles";
import { getChartContrastColor } from "@/components/charts/chart/utils/chart-config";
import type { RadialChartProps } from "./radial-chart.types";

type RadialChartPlotProps = Pick<
  RadialChartProps,
  | "data"
  | "nameKey"
  | "maxValue"
  | "highlightedIndex"
  | "innerRadius"
  | "startAngle"
  | "endAngle"
  | "cornerRadius"
  | "showGrid"
  | "showLabels"
  | "labelContent"
  | "separator"
> & {
  /** The single value key of the plain chart */
  valueKey: string;
};

/** The allowed range of the `innerRadius` prop, in percent of the outer radius */
const DEFAULT_INNER_RADIUS = 20;
const MIN_INNER_RADIUS = 0;
const MAX_INNER_RADIUS = 95;

/** What Recharts passes to the `content` function of a `LabelList` on a ring */
type RingLabelProps = {
  index?: number;
  value?: number | string;
  viewBox?: {
    cx: number;
    cy: number;
    innerRadius: number;
    outerRadius: number;
    startAngle: number;
    endAngle: number;
  };
};

/** The `maxValue` to use. A value that is not a finite number above 0 is ignored. */
const usableMaxValue = (maxValue: number | undefined) =>
  maxValue !== undefined && Number.isFinite(maxValue) && maxValue > 0
    ? maxValue
    : undefined;

/**
 * The Recharts chart. It reads the resolved categories, the animation setting
 * and the accessible name from the surrounding `ChartContainer`.
 */
const RadialChartPlot = ({
  data,
  nameKey,
  valueKey,
  maxValue,
  highlightedIndex,
  innerRadius = DEFAULT_INNER_RADIUS,
  startAngle = 0,
  endAngle = 360,
  cornerRadius,
  showGrid = false,
  showLabels = false,
  labelContent = "value",
  separator = "stroke",
}: RadialChartPlotProps) => {
  const { series, isAnimationActive, showTooltip, labelProps, valueFormatter } =
    useChartContext();
  const numberFormatter = useNumberFormatter();
  const labelPathId = useId();
  const angles = toRechartsAngles(startAngle, endAngle);
  const clampedInnerRadius = Math.min(
    MAX_INNER_RADIUS,
    Math.max(MIN_INNER_RADIUS, innerRadius)
  );
  const handleClick = useChartItemClick((row) =>
    String((row as Record<string, unknown>)[nameKey])
  );

  // Rows whose category is not in `config` are not drawn
  const rings = data.flatMap((row, index) => {
    const item = series.find((s) => s.key === getCategory(row, nameKey));
    return item ? [{ row, item, index }] : [];
  });
  const tooltipProps = useChartTooltipProps(rings.map(({ index }) => index));

  // The largest value is a full circle. A numeric domain from 0 to that value
  // keeps Recharts from rounding the maximum up to the next "nice" tick. When
  // all values are 0 the domain is [0, 1], so it keeps a width.
  const max = Math.max(
    0,
    ...rings
      .map(({ row }) => Number((row as Record<string, unknown>)[valueKey]))
      .filter(Number.isFinite)
  );

  // With `maxValue`, a value above it is clamped to it, so the domain stays
  // 0 to `maxValue`. Recharts would widen the domain to the largest value. The
  // tooltip reads the real value from the data row (`valueKey` of `ChartTooltip`).
  const limit = usableMaxValue(maxValue);
  const plottedValue =
    limit === undefined
      ? valueKey
      : (row: Record<string, unknown>) =>
          Math.min(Number(row[valueKey]), limit);

  // The label of a ring: the category name or the real value (not the
  // clamped one that is plotted with `maxValue`)
  const ringLabel = (index: number) => {
    const ring = rings[index];
    if (!ring) return "";
    if (labelContent === "name") return ring.item.label;
    const value = Number((ring.row as Record<string, unknown>)[valueKey]);
    return valueFormatter
      ? valueFormatter(value)
      : numberFormatter.format(value);
  };

  // The label follows its ring: the text runs along the middle of the ring
  // from the start of the ring, in the contrast color of the ring color.
  // Recharts gives the geometry of the ring in `viewBox`.
  const renderRingLabel = (props: RingLabelProps) => {
    const { viewBox, index } = props;
    const ring = index === undefined ? undefined : rings[index];
    if (!viewBox || index === undefined || !ring) return <g />;
    const radius = (viewBox.innerRadius + viewBox.outerRadius) / 2;
    const direction = viewBox.endAngle < viewBox.startAngle ? -1 : 1;
    // Start a little after the start of the ring: 6 px of arc
    const pad = (6 / radius) * (180 / Math.PI);
    const sweep = Math.min(
      Math.abs(viewBox.endAngle - viewBox.startAngle) - pad,
      359.9
    );
    const point = (degrees: number) => {
      const radians = (degrees * Math.PI) / 180;
      return `${viewBox.cx + radius * Math.cos(radians)} ${
        viewBox.cy - radius * Math.sin(radians)
      }`;
    };
    const from = viewBox.startAngle + direction * pad;
    const to = from + direction * Math.max(sweep, 0);
    // A negative direction is clockwise on the screen (SVG sweep flag 1)
    const path = `M ${point(from)} A ${radius} ${radius} 0 ${
      sweep > 180 ? 1 : 0
    } ${direction < 0 ? 1 : 0} ${point(to)}`;
    const pathId = `${labelPathId}-${index}`;
    return (
      <g>
        <path id={pathId} d={path} fill="none" stroke="none" />
        <text
          dominantBaseline="central"
          className="recharts-label recharts-radial-bar-label-text"
          style={{ fill: getChartContrastColor(ring.item.color) }}
        >
          <textPath href={`#${pathId}`}>{ringLabel(index)}</textPath>
        </text>
      </g>
    );
  };

  return (
    <RechartsRadialBarChart
      data={rings.map(({ row }) => row)}
      innerRadius={`${clampedInnerRadius}%`}
      outerRadius="100%"
      // Recharts measures angles counterclockwise from 3 o'clock. The default
      // (0 to 360) is 90 to -270: it starts at the top and grows clockwise.
      startAngle={angles.startAngle}
      endAngle={angles.endAngle}
      {...labelProps}
    >
      {showGrid && <PolarGrid gridType="circle" />}
      {showTooltip && (
        <Tooltip
          content={<ChartTooltip nameKey={nameKey} valueKey={valueKey} />}
          {...tooltipProps}
        />
      )}
      <ChartActivePointTracker />
      <PolarAngleAxis
        type="number"
        domain={[0, limit ?? (max > 0 ? max : 1)]}
        tick={false}
        axisLine={false}
      />
      <RadialBar
        dataKey={plottedValue}
        background={{ fill: "var(--nimbus-colors-neutral-4)" }}
        cornerRadius={cornerRadius}
        isAnimationActive={isAnimationActive}
        // A highlighted ring gets a dashed outline. The shape must not set a
        // string `fill`: it would change the tooltip color.
        shape={
          highlightedIndex === undefined
            ? undefined
            : (props) => (
                <Sector
                  {...props}
                  {...(rings[props.index]?.index === highlightedIndex
                    ? {
                        stroke: "var(--nimbus-colors-fg)",
                        strokeDasharray: "4 2",
                      }
                    : {})}
                />
              )
        }
        onClick={
          handleClick
            ? (_entry, index) => handleClick({ payload: rings[index]?.row })
            : undefined
        }
      >
        {rings.map(({ item }, index) => (
          <Cell
            key={`${item.key}-${index}`}
            fill={item.color}
            stroke={separator === "none" ? "none" : "var(--nimbus-colors-bg)"}
            strokeWidth={separator === "none" ? 0 : 2}
          />
        ))}
        {showLabels && (
          <LabelList
            position="insideStart"
            content={renderRingLabel as never}
          />
        )}
      </RadialBar>
    </RechartsRadialBarChart>
  );
};

type RadialMultiPlotProps = Pick<
  RadialChartProps,
  | "data"
  | "nameKey"
  | "valueLabels"
  | "stacked"
  | "maxValue"
  | "highlightedIndex"
  | "innerRadius"
  | "startAngle"
  | "endAngle"
  | "cornerRadius"
  | "showGrid"
  | "separator"
> & {
  /** The value keys, one series (and color) each */
  valueKeys: readonly string[];
};

/** One value key of a multi-value radial chart: a `RadialBar` per key */
const RadialSegment = ({
  dataKey,
  stacked,
  isFirst,
  highlightedIndex,
  cornerRadius,
  separator,
}: Pick<RadialMultiPlotProps, "highlightedIndex" | "cornerRadius"> & {
  dataKey: string;
  stacked: boolean;
  isFirst: boolean;
  separator: "stroke" | "none";
}) => {
  const { data, series, isAnimationActive } = useChartContext();
  const handleClick = useChartItemClick(dataKey);
  const item = series.find((s) => s.key === dataKey);
  if (!item) return null;
  return (
    <RadialBar
      dataKey={dataKey}
      stackId={stacked ? "stack" : undefined}
      fill={item.color}
      stroke={separator === "none" ? "none" : "var(--nimbus-colors-bg)"}
      strokeWidth={separator === "none" ? 0 : 2}
      // One gray track per ring, drawn once
      background={isFirst ? { fill: "var(--nimbus-colors-neutral-4)" } : false}
      cornerRadius={cornerRadius}
      isAnimationActive={isAnimationActive}
      // A highlighted ring gets a dashed outline. The shape must not set a
      // string `fill`: it would change the tooltip color.
      shape={
        highlightedIndex === undefined
          ? undefined
          : (props) => (
              <Sector
                {...props}
                {...(props.index === highlightedIndex
                  ? {
                      stroke: "var(--nimbus-colors-fg)",
                      strokeDasharray: "4 2",
                    }
                  : {})}
              />
            )
      }
      onClick={
        handleClick
          ? (_entry, index) => handleClick({ payload: data[index] })
          : undefined
      }
    />
  );
};

/**
 * The Recharts chart for an array `valueKey`. Each row is a ring (or a group of
 * rings); the colors come from the value keys.
 */
const RadialMultiPlot = ({
  data,
  nameKey,
  valueKeys,
  valueLabels,
  stacked = false,
  maxValue,
  highlightedIndex,
  innerRadius = DEFAULT_INNER_RADIUS,
  startAngle = 0,
  endAngle = 360,
  cornerRadius,
  showGrid = false,
  separator = "stroke",
}: RadialMultiPlotProps) => {
  const { showTooltip, labelProps } = useChartContext();
  const tooltipProps = useChartTooltipProps();
  const angles = toRechartsAngles(startAngle, endAngle);
  const clampedInnerRadius = Math.min(
    MAX_INNER_RADIUS,
    Math.max(MIN_INNER_RADIUS, innerRadius)
  );

  // The full circle is the largest row total (stacked) or the largest value
  const values = (row: object) =>
    valueKeys.map((key) => Number((row as Record<string, unknown>)[key]));
  const sizes = data.map((row) =>
    stacked
      ? values(row)
          .filter(Number.isFinite)
          .reduce((sum, value) => sum + value, 0)
      : Math.max(0, ...values(row).filter(Number.isFinite))
  );
  const max = Math.max(0, ...sizes);
  const limit = usableMaxValue(maxValue);

  return (
    <RechartsRadialBarChart
      data={data}
      innerRadius={`${clampedInnerRadius}%`}
      outerRadius="100%"
      startAngle={angles.startAngle}
      endAngle={angles.endAngle}
      {...labelProps}
    >
      {showGrid && <PolarGrid gridType="circle" />}
      {showTooltip && (
        <Tooltip
          content={
            <ChartTooltip labelKey={nameKey} valueLabels={valueLabels} />
          }
          {...tooltipProps}
        />
      )}
      <ChartActivePointTracker />
      <PolarAngleAxis
        type="number"
        domain={[0, limit ?? (max > 0 ? max : 1)]}
        tick={false}
        axisLine={false}
      />
      {valueKeys.map((key, index) => (
        <RadialSegment
          key={key}
          dataKey={key}
          stacked={stacked}
          isFirst={index === 0}
          highlightedIndex={highlightedIndex}
          cornerRadius={cornerRadius}
          separator={separator}
        />
      ))}
    </RechartsRadialBarChart>
  );
};

/**
 * # RadialChart
 *
 * Compares categories with concentric arcs, one ring per row of `data`, each
 * on a light gray track. Name the field that holds the category with `nameKey` and the field
 * that holds its value with `valueKey`. Each category takes its label and color
 * from the `config` entry with the same name. Rings are separated by a 2 px
 * stroke in the background color. The legend is shown for two or more
 * categories.
 *
 * @example
 * ```tsx
 * <RadialChart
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
export const RadialChart = (props: RadialChartProps) => {
  const {
    nameKey,
    valueKey,
    valueLabels,
    stacked,
    maxValue,
    highlightedIndex,
    innerRadius,
    startAngle,
    endAngle,
    cornerRadius,
    showGrid,
    showLabels,
    labelContent,
    separator,
    ...rest
  } = props;
  const valueKeys = typeof valueKey === "string" ? [valueKey] : [...valueKey];
  if (valueKeys.length === 0) {
    console.warn(
      "Nimbus RadialChart: `valueKey` is an empty array. Nothing is drawn."
    );
    return null;
  }

  // Several value keys: the colors come from the value keys
  if (valueKeys.length >= 2) {
    return (
      <ChartContainer {...rest} seriesKeys={valueKeys}>
        <RadialMultiPlot
          data={rest.data}
          nameKey={nameKey}
          valueKeys={valueKeys}
          valueLabels={valueLabels}
          stacked={stacked}
          maxValue={maxValue}
          highlightedIndex={highlightedIndex}
          innerRadius={innerRadius}
          startAngle={startAngle}
          endAngle={endAngle}
          cornerRadius={cornerRadius}
          showGrid={showGrid}
          separator={separator}
        />
      </ChartContainer>
    );
  }

  // Each distinct value of `nameKey` is a category, in data order
  const categories = getCategories(rest.data, nameKey);

  return (
    <ChartContainer {...rest} seriesKeys={categories}>
      <RadialChartPlot
        data={rest.data}
        nameKey={nameKey}
        valueKey={valueKeys[0]}
        maxValue={maxValue}
        highlightedIndex={highlightedIndex}
        innerRadius={innerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        cornerRadius={cornerRadius}
        showGrid={showGrid}
        showLabels={showLabels}
        labelContent={labelContent}
        separator={separator}
      />
    </ChartContainer>
  );
};

RadialChart.displayName = "RadialChart";
