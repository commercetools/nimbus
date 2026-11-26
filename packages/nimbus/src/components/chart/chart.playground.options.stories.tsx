import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import {
  BarChart,
  Box,
  Chart,
  LineChart,
  PieChart,
  Stack,
} from "@commercetools/nimbus";
import {
  channelConfig,
  channels,
  ordersByDay,
  ordersConfig,
  revenue,
  revenueConfig,
} from "./chart.playground.data";
import { still, Variant, VariantGroup } from "./chart.playground.parts";

const meta: Meta = {
  title: "Playground/Charts/Options",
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
 * The experimental options of the charts: reference marks, layout, tooltip
 * appearance, and highlighting. Each caption names the props that make the
 * chart different. Tooltips are open from the start (`defaultActiveIndex`), so
 * the page shows them.
 */
export const Options: Story = {
  render: () => (
    <Box
      maxWidth="1200px"
      marginInline="auto"
      paddingX={{ base: "400", md: "800" }}
      paddingY="800"
    >
      <Stack gap="1000">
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
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll("svg.recharts-surface").length
      ).toBeGreaterThanOrEqual(14)
    );
    const texts = Array.from(canvasElement.querySelectorAll("svg text")).map(
      (text) => text.textContent
    );
    await expect(texts).toContain("Target");
    await expect(texts).toContain("Goal range");
    await expect(texts).toContain("Campaign");
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".nimbus-chart__tooltip").length
      ).toBeGreaterThanOrEqual(6)
    );
  },
};
