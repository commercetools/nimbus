import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentType } from "react";
import { composeStories } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import {
  AreaChart,
  BarChart,
  Box,
  Chart,
  LineChart,
  PieChart,
  RadarChart,
  RadialChart,
  Stack,
} from "@commercetools/nimbus";
import {
  channelConfig,
  channels,
  conversion,
  conversionConfig,
  ordersByDay,
  ordersConfig,
  revenue,
  revenueConfig,
  satisfaction,
  satisfactionConfig,
  warehouseConfig,
  warehouses,
} from "./chart.playground.data";
import * as coverage from "./chart.variants-coverage.stories";
import { still, Variant, VariantGroup } from "./chart.playground.parts";

/**
 * Every chart type with its options. `Overview` shows the options side by side
 * in groups. One page for each chart type then shows the 70 variants of the
 * charts .com/charts) that Nimbus can draw, built with
 * Nimbus props only. Those charts are the stories of
 * `chart.variants-coverage.stories.tsx`, so the pages and the tests always show
 * the same charts.
 *
 * Where Nimbus differs from on purpose: area charts keep the `monotone`
 * curve where uses `natural`, and series colors that are not palette
 * names are not supported.
 */
const meta: Meta = {
  title: "Playground/Charts/Variants",
};

export default meta;

type Story = StoryObj;

/** A chart of orders per weekday built from the Chart parts, with room for extra parts */
const OrdersChart = ({
  label,
  children,
  ...rootProps
}: {
  label: string;
  children?: React.ReactNode;
} & Partial<React.ComponentProps<typeof BarChart>>) => (
  <Chart.Root
    aria-label={label}
    data={ordersByDay}
    config={ordersConfig}
    series={["desktop", "mobile"]}
    {...still}
    {...(rootProps as object)}
  >
    <Chart.Plot>
      <Chart.Grid />
      <Chart.XAxis dataKey="day" />
      <Chart.YAxis />
      <Chart.Tooltip />
      <Chart.Bar dataKey="desktop" />
      <Chart.Bar dataKey="mobile" />
      {children}
    </Chart.Plot>
  </Chart.Root>
);

/**
 * The charts with their options, in groups: single series with a legend, no
 * grid, stacked and grouped bars, many lines, shapes and labels, reference
 * marks, layout, tooltip appearance, highlight, loading and empty states.
 * Tooltips are open from the start (`defaultActiveIndex`), so the page shows
 * them.
 */
export const Overview: Story = {
  render: () => (
    <Box
      maxWidth="1200px"
      marginInline="auto"
      paddingX={{ base: "400", md: "800" }}
      paddingY="800"
    >
      <Stack gap="1000">
        <VariantGroup
          title="Bar"
          lead="Grouped by default, stacked with a prop."
        >
          <Variant caption="Grouped (default)">
            <BarChart
              aria-label="Orders per weekday by device, grouped"
              data={ordersByDay}
              xAxisKey="day"
              series={["desktop", "mobile"]}
              config={ordersConfig}
            />
          </Variant>
          <Variant caption="stacked">
            <BarChart
              aria-label="Orders per weekday by device, stacked"
              data={ordersByDay}
              xAxisKey="day"
              series={["desktop", "mobile", "tablet"]}
              config={ordersConfig}
              stacked
            />
          </Variant>
          <Variant caption="One series, showLegend, showGrid={false}">
            <BarChart
              aria-label="Desktop orders per weekday"
              data={ordersByDay}
              xAxisKey="day"
              series={["desktop"]}
              config={ordersConfig}
              showLegend
              showGrid={false}
            />
          </Variant>
        </VariantGroup>

        <VariantGroup
          title="Line and area"
          lead="Smooth curves that never go below the lowest value."
        >
          <Variant caption="Line, two series">
            <LineChart
              aria-label="Revenue per month, online and in the shops"
              data={revenue}
              xAxisKey="month"
              series={["online", "shops"]}
              config={revenueConfig}
            />
          </Variant>
          <Variant caption="Line, four series: each also gets a dash pattern">
            <LineChart
              aria-label="Conversion rate per week by traffic source"
              data={conversion}
              xAxisKey="week"
              series={["search", "email", "social", "direct"]}
              config={conversionConfig}
            />
          </Variant>
          <Variant caption="Area, one series, showTooltip={false}">
            <AreaChart
              aria-label="Online revenue per month"
              data={revenue}
              xAxisKey="month"
              series={["online"]}
              config={revenueConfig}
              showTooltip={false}
            />
          </Variant>
        </VariantGroup>

        <VariantGroup
          title="Pie, radar and radial"
          lead="Shapes are separated by a stroke in the background color."
        >
          <Variant caption="Pie">
            <PieChart
              aria-label="Share of revenue by sales channel"
              data={channels}
              nameKey="channel"
              valueKey="share"
              config={channelConfig}
            />
          </Variant>
          <Variant caption="Radar, one series, showLegend">
            <RadarChart
              aria-label="Customer satisfaction per topic"
              data={satisfaction}
              xAxisKey="topic"
              series={["store"]}
              config={satisfactionConfig}
              showLegend
            />
          </Variant>
          <Variant caption="Radial">
            <RadialChart
              aria-label="Orders shipped on time per warehouse"
              data={warehouses}
              nameKey="warehouse"
              valueKey="shipped"
              config={warehouseConfig}
            />
          </Variant>
        </VariantGroup>

        <VariantGroup
          title="States and parts"
          lead="Loading and empty states, and a chart composed from the Chart parts."
        >
          <Variant caption="isLoading">
            <BarChart
              aria-label="Orders per weekday, loading"
              data={ordersByDay}
              xAxisKey="day"
              series={["desktop"]}
              config={ordersConfig}
              isLoading
            />
          </Variant>
          <Variant caption="Empty data">
            <LineChart
              aria-label="Revenue per month, no data"
              data={[]}
              xAxisKey="month"
              series={["online"]}
              config={revenueConfig}
            />
          </Variant>
          <Variant caption="Chart parts: two stacked areas">
            <Chart.Root
              aria-label="Revenue per month, composed from parts"
              data={revenue}
              config={revenueConfig}
            >
              <Chart.Plot>
                <Chart.Grid />
                <Chart.XAxis dataKey="month" />
                <Chart.Tooltip />
                <Chart.Area dataKey="online" stacked />
                <Chart.Area dataKey="shops" stacked />
              </Chart.Plot>
            </Chart.Root>
          </Variant>
        </VariantGroup>

        <VariantGroup
          title="Shape and labels"
          lead="Rounded corners, curves, dots, value labels and a hole in the pie."
        >
          <Variant caption="barRadius and showValueLabels">
            <BarChart
              aria-label="Desktop orders per weekday with value labels"
              data={ordersByDay}
              xAxisKey="day"
              series={["desktop"]}
              config={ordersConfig}
              barRadius={6}
              showValueLabels
              {...still}
            />
          </Variant>
          <Variant caption="curve='step' and showDots">
            <LineChart
              aria-label="Revenue per month as steps with dots"
              data={revenue}
              xAxisKey="month"
              series={["online"]}
              config={revenueConfig}
              curve="step"
              showDots
              {...still}
            />
          </Variant>
          <Variant caption="orientation='horizontal'">
            <BarChart
              aria-label="Desktop orders per weekday as horizontal bars"
              data={ordersByDay}
              xAxisKey="day"
              series={["desktop"]}
              config={ordersConfig}
              orientation="horizontal"
              {...still}
            />
          </Variant>
          <Variant caption="innerRadius and showLabels">
            <PieChart
              aria-label="Share of revenue by sales channel as a donut with labels"
              data={channels}
              nameKey="channel"
              valueKey="share"
              config={channelConfig}
              innerRadius={60}
              showLabels
              {...still}
            />
          </Variant>
          <Variant caption="gridShape='circle'">
            <RadarChart
              aria-label="Customer satisfaction per topic with a circle grid"
              data={satisfaction}
              xAxisKey="topic"
              series={["store", "market"]}
              config={satisfactionConfig}
              gridShape="circle"
              {...still}
            />
          </Variant>
          <Variant caption="stacked='percent'">
            <AreaChart
              aria-label="Revenue per month, share of online and shops"
              data={revenue}
              xAxisKey="month"
              series={["online", "shops"]}
              config={revenueConfig}
              stacked="percent"
              showYAxis
              {...still}
            />
          </Variant>
        </VariantGroup>

        <VariantGroup
          title="Reference marks"
          lead="Each mark has a text label, so its meaning is never only a color or a dash."
        >
          <Variant caption="Chart.ReferenceLine y and Chart.ReferenceArea y1, y2">
            <OrdersChart label="Orders per weekday with a target and a goal range">
              <Chart.ReferenceArea y1={140} y2={200} label="Goal range" />
              <Chart.ReferenceLine y={150} label="Target" />
            </OrdersChart>
          </Variant>
          <Variant caption="Chart.ReferenceLine x at a category">
            <Chart.Root
              aria-label="Revenue per month with a campaign marker"
              data={revenue}
              config={revenueConfig}
              series={["online"]}
              {...still}
            >
              <Chart.Plot>
                <Chart.Grid />
                <Chart.XAxis dataKey="month" />
                <Chart.Tooltip />
                <Chart.Line dataKey="online" />
                <Chart.ReferenceLine x="Nov" label="Campaign" />
              </Chart.Plot>
            </Chart.Root>
          </Variant>
        </VariantGroup>

        <VariantGroup
          title="Layout"
          lead="Where the legend sits, which grid lines show, and the lines of the axes."
        >
          <Variant caption="legendPosition='top'">
            <BarChart
              aria-label="Orders per weekday by device, legend on top"
              data={ordersByDay}
              xAxisKey="day"
              series={["desktop", "mobile"]}
              config={ordersConfig}
              legendPosition="top"
              {...still}
            />
          </Variant>
          <Variant caption="Chart.Grid vertical, horizontal={false}">
            <Chart.Root
              aria-label="Orders per weekday, vertical grid lines"
              data={ordersByDay}
              config={ordersConfig}
              series={["desktop"]}
              {...still}
            >
              <Chart.Plot>
                <Chart.Grid vertical horizontal={false} />
                <Chart.XAxis dataKey="day" />
                <Chart.Bar dataKey="desktop" />
              </Chart.Plot>
            </Chart.Root>
          </Variant>
          <Variant caption="showAxisLine, showTickLine and Chart.Plot margin">
            <Chart.Root
              aria-label="Orders per weekday, axis lines and a taller top margin"
              data={ordersByDay}
              config={ordersConfig}
              series={["desktop"]}
              {...still}
            >
              <Chart.Plot margin={{ top: 40 }}>
                <Chart.XAxis dataKey="day" showAxisLine showTickLine />
                <Chart.YAxis showAxisLine showTickLine />
                <Chart.Bar dataKey="desktop" />
              </Chart.Plot>
            </Chart.Root>
          </Variant>
        </VariantGroup>

        <VariantGroup
          title="Tooltip appearance"
          lead="The text a screen reader hears does not change with these props."
        >
          <Variant caption="tooltipIndicator='line'">
            <OrdersChart
              label="Orders per weekday, tooltip with a line mark"
              defaultActiveIndex={4}
              tooltipIndicator="line"
            />
          </Variant>
          <Variant caption="tooltipIndicator='dashed'">
            <OrdersChart
              label="Orders per weekday, tooltip with a dashed mark"
              defaultActiveIndex={4}
              tooltipIndicator="dashed"
            />
          </Variant>
          <Variant caption="tooltipIndicator='none'">
            <OrdersChart
              label="Orders per weekday, tooltip without a mark"
              defaultActiveIndex={4}
              tooltipIndicator="none"
            />
          </Variant>
          <Variant caption="showTooltipLabel={false}">
            <OrdersChart
              label="Orders per weekday, tooltip without a label"
              defaultActiveIndex={4}
              showTooltipLabel={false}
            />
          </Variant>
          <Variant caption="showTooltipCursor={false}">
            <OrdersChart
              label="Orders per weekday, tooltip without a cursor"
              defaultActiveIndex={4}
              showTooltipCursor={false}
            />
          </Variant>
          <Variant caption="renderTooltipContent: the total of the day">
            <OrdersChart
              label="Orders per weekday, tooltip with the total"
              defaultActiveIndex={4}
              renderTooltipContent={({ label, items }) => (
                <div>
                  {label}: {items.reduce((sum, item) => sum + item.value, 0)}{" "}
                  orders in total
                </div>
              )}
            />
          </Variant>
        </VariantGroup>

        <VariantGroup
          title="Highlight and callbacks"
          lead="One data point drawn with a second signal besides color."
        >
          <Variant caption="BarChart highlightedIndex={5}">
            <BarChart
              aria-label="Orders per weekday, Saturday highlighted"
              data={ordersByDay}
              xAxisKey="day"
              series={["desktop"]}
              config={ordersConfig}
              highlightedIndex={5}
              {...still}
            />
          </Variant>
          <Variant caption="PieChart highlightedIndex={0}">
            <PieChart
              aria-label="Share of revenue by sales channel, first channel highlighted"
              data={channels}
              nameKey="channel"
              valueKey="share"
              config={channelConfig}
              highlightedIndex={0}
              {...still}
            />
          </Variant>
          <Variant caption="LineChart defaultActiveIndex={6}">
            <LineChart
              aria-label="Revenue per month, July tooltip open"
              data={revenue}
              xAxisKey="month"
              series={["online", "shops"]}
              config={revenueConfig}
              defaultActiveIndex={6}
              {...still}
            />
          </Variant>
        </VariantGroup>
      </Stack>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvasElement.querySelectorAll("svg.recharts-surface").length
    ).toBeGreaterThanOrEqual(30);
    await expect(canvas.getByText("No data to display")).toBeInTheDocument();
  },
};

// ============================================================
// The variants, one page for each chart type
// ============================================================

const composed = composeStories(coverage) as unknown as Record<
  string,
  ComponentType
>;

/** "AreaStackedExpand" becomes "Stacked expand" for the prefix "Area" */
const caption = (name: string, prefix: string) => {
  const words = name
    .slice(prefix.length)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase();
  return words ? words[0].toUpperCase() + words.slice(1) : "Default";
};

const namesOf = (prefix: string) =>
  Object.keys(composed).filter((name) => name.startsWith(prefix));

const Gallery = ({
  prefix,
  title,
  lead,
}: {
  prefix: string;
  title: string;
  lead: string;
}) => (
  <Box
    maxWidth="1400px"
    marginInline="auto"
    paddingX={{ base: "400", md: "800" }}
    paddingY="800"
  >
    <VariantGroup title={title} lead={lead} minChildWidth="640px">
      {namesOf(prefix).map((name) => {
        const Chart = composed[name];
        return (
          <Stack key={name} gap="300" minWidth="0">
            <Chart />
            <Box
              textAlign="center"
              color="fg.subtle"
              textStyle="sm"
              data-variant={name}
            >
              {title} · {caption(name, prefix)}
            </Box>
          </Stack>
        );
      })}
    </VariantGroup>
  </Box>
);

/** Plays: the page draws one chart for each coverage story of the type */
const drawsAll =
  (prefix: string): NonNullable<Story["play"]> =>
  async ({ canvasElement }) => {
    const count = namesOf(prefix).length;
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll("svg.recharts-surface").length
      ).toBeGreaterThanOrEqual(count)
    );
    await expect(canvasElement.querySelectorAll("[data-variant]").length).toBe(
      count
    );
  };

export const Area: Story = {
  render: () => (
    <Gallery
      prefix="Area"
      title="Area"
      lead="Default, stacked, legend, linear, step, percent, gradient, axes, icons and a filter."
    />
  ),
  play: drawsAll("Area"),
};

export const Bar: Story = {
  render: () => (
    <Gallery
      prefix="Bar"
      title="Bar"
      lead="Stacked, horizontal, labels, negative values, active bar, multiple, mixed and a switch."
    />
  ),
  play: drawsAll("Bar"),
};

export const Line: Story = {
  render: () => (
    <Gallery
      prefix="Line"
      title="Line"
      lead="Curves, dots, custom dots, labels and a switch."
    />
  ),
  play: drawsAll("Line"),
};

export const Pie: Story = {
  render: () => (
    <Gallery
      prefix="Pie"
      title="Pie"
      lead="Legend, donut, text in the hole, active slice, labels, separators and rings."
    />
  ),
  play: drawsAll("Pie"),
};

export const Radar: Story = {
  render: () => (
    <Gallery
      prefix="Radar"
      title="Radar"
      lead="Dots, lines only, grid shapes and fills, custom labels, radius axis, legend and icons."
    />
  ),
  play: drawsAll("Radar"),
};

export const Radial: Story = {
  render: () => (
    <Gallery
      prefix="Radial"
      title="Radial"
      lead="Rings with a track, labels, grid, text in the middle, short sweep and stacked."
    />
  ),
  play: drawsAll("Radial"),
};

export const Tooltip: Story = {
  render: () => (
    <Gallery
      prefix="Tooltip"
      title="Tooltip"
      lead="Indicators, labels, cursor, formatters, icons and custom content."
    />
  ),
  play: drawsAll("Tooltip"),
};
