import {
  Cell,
  Pie,
  PieChart as RechartsPieChart,
  Sector,
  Tooltip,
} from "recharts";
import { ChartContainer } from "@/components/chart/chart-container";
import {
  useChartContext,
  useChartItemClick,
  useChartTooltipProps,
} from "@/components/chart/chart.context";
import {
  getCategories,
  getCategory,
} from "@/components/chart/utils/chart-categories";
import { ChartActivePointTracker } from "@/components/chart/components/chart-active-point-tracker";
import { ChartTooltip } from "@/components/chart/components/chart-tooltip";
import type { PieChartProps } from "./pie-chart.types";

type PieChartPlotProps = Pick<
  PieChartProps,
  "data" | "nameKey" | "valueKey" | "innerRadius" | "highlightedIndex"
>;

/**
 * Recharts takes both the `innerRadius` and the `outerRadius` of a pie as
 * percents of the same size: half of the smaller side of the chart. `Pie` sets
 * `outerRadius` to 80%, the same as the Recharts default, so the outer radius is
 * 0.8 of that size. The `innerRadius` prop is a percent of the outer radius, so
 * it is multiplied by this ratio before it is passed to Recharts.
 */
const OUTER_RADIUS_RATIO = 0.8;

/** How much larger (in px) a highlighted slice is drawn */
const HIGHLIGHT_GROWTH = 10;

/** The allowed range of the `innerRadius` prop, in percent of the outer radius */
const MIN_INNER_RADIUS = 0;
const MAX_INNER_RADIUS = 95;

/**
 * The Recharts chart. It reads the resolved categories, the animation setting
 * and the accessible name from the surrounding `ChartContainer`.
 */
const PieChartPlot = ({
  data,
  nameKey,
  valueKey,
  innerRadius = MIN_INNER_RADIUS,
  highlightedIndex,
}: PieChartPlotProps) => {
  const { series, isAnimationActive, showTooltip, labelProps } =
    useChartContext();
  const tooltipProps = useChartTooltipProps();
  const handleClick = useChartItemClick((row) =>
    String((row as Record<string, unknown>)[nameKey])
  );

  const clampedInnerRadius = Math.min(
    MAX_INNER_RADIUS,
    Math.max(MIN_INNER_RADIUS, innerRadius)
  );
  const innerRadiusPercent = clampedInnerRadius * OUTER_RADIUS_RATIO;

  // Rows whose category is not in `config` are not drawn
  const slices = data.flatMap((row) => {
    const item = series.find((s) => s.key === getCategory(row, nameKey));
    return item ? [{ row, item }] : [];
  });

  return (
    <RechartsPieChart {...labelProps}>
      {showTooltip && (
        <Tooltip
          content={<ChartTooltip nameKey={nameKey} />}
          {...tooltipProps}
        />
      )}
      <ChartActivePointTracker />
      <Pie
        data={slices.map(({ row }) => row)}
        dataKey={valueKey}
        nameKey={nameKey}
        innerRadius={`${innerRadiusPercent}%`}
        outerRadius="80%"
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
                    (data.indexOf(slices[props.index]?.row) === highlightedIndex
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
            stroke="var(--nimbus-colors-bg)"
            strokeWidth={2}
          />
        ))}
      </Pie>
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
 * @experimental This component is experimental and may change or be removed in future versions.
 */
export const PieChart = (props: PieChartProps) => {
  const { nameKey, valueKey, innerRadius, highlightedIndex, ...rest } = props;
  // Each distinct value of `nameKey` is a category, in data order
  const categories = getCategories(rest.data, nameKey);

  return (
    <ChartContainer {...rest} seriesKeys={categories}>
      <PieChartPlot
        data={rest.data}
        nameKey={nameKey}
        valueKey={valueKey}
        innerRadius={innerRadius}
        highlightedIndex={highlightedIndex}
      />
    </ChartContainer>
  );
};

PieChart.displayName = "PieChart";
