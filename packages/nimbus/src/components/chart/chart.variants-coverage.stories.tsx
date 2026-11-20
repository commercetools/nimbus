import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Box,
  Chart,
  BarChart,
  LineChart,
  AreaChart,
  PieChart,
  RadarChart,
  RadialChart,
} from "@commercetools/nimbus";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { findSvg, tooltipText } from "./chart.test-utils";
import type { ChartConfig, ChartTooltipOptionProps } from "./chart.types";

/**
 * One story for each variant of the charts .com/charts)
 * that Nimbus can draw, built with Nimbus props only. They show that the props
 * cover the variants. All 70 variants are here. Not snapshotted by Chromatic: the
 * charts are baselined in their own story files.
 */
const meta: Meta = {
  title: "Components/Charts/VariantsCoverage",
};

export default meta;

type Story = StoryObj;

// ------------------------------------------------------------------
// Shared data and helpers. Helper names start with `cart`, and data names
// start with the variant, so the joined file has no clashes.
// ------------------------------------------------------------------

const cartVisitorsData = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 73, mobile: 190 },
];

const cartVisitorsConfig = {
  desktop: { label: "Desktop", palette: "ctviolet" },
  mobile: { label: "Mobile", palette: "orange" },
} as const;

/** The rectangles of one bar series, in x order */
const cartBarPaths = (root: HTMLElement, seriesIndex: number) =>
  Array.from(
    root
      .querySelectorAll(".recharts-bar")
      [seriesIndex].querySelectorAll(".recharts-bar-rectangle")
  ).map((bar) => bar.querySelector("path") ?? bar);

/** The fill of each bar of the first series */
const cartFills = (root: HTMLElement) =>
  cartBarPaths(root, 0).map((bar) => bar.getAttribute("fill"));

/** Number of arcs in a bar path: one per rounded corner */
const cartArcCount = (path: Element) =>
  (path.getAttribute("d") ?? "").match(/A/g)?.length ?? 0;

/** Text of each value label or category label */
const cartLabelTexts = (root: HTMLElement) =>
  Array.from(root.querySelectorAll(".recharts-label-list text")).map(
    (text) => text.textContent
  );

/** Text of each X axis tick label */
const cartXLabels = (root: HTMLElement) =>
  Array.from(root.querySelectorAll(".recharts-xAxis-tick-labels text")).map(
    (text) => text.textContent
  );

/** Text of each Y axis tick label */
const cartYLabels = (root: HTMLElement) =>
  Array.from(root.querySelectorAll(".recharts-yAxis-tick-labels text")).map(
    (text) => text.textContent
  );

/** The filled areas (`area`) or the lines on top of them (`curve`), in series order */
const cartAreaPaths = (root: HTMLElement, kind: "area" | "curve") =>
  Array.from(
    root.querySelectorAll<SVGPathElement>(`path.recharts-area-${kind}`)
  );

/** The lines of a line chart, in series order */
const cartLineCurves = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<SVGPathElement>("path.recharts-line-curve"));

/** The [x, y] pairs of an SVG path */
const cartPathPoints = (d: string) =>
  (d.match(/-?\d+(\.\d+)?,-?\d+(\.\d+)?/g) ?? []).map((pair) =>
    pair.split(",").map(Number)
  );

const cartBox = (el: Element) => el.getBoundingClientRect();

// ------------------------------------------------------------------
// AreaChart
// ------------------------------------------------------------------

/** One series: one filled area, and no legend, because a single series has none */
export const AreaDefault: Story = {
  render: () => (
    <Box width="600px">
      <AreaChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop"]}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() =>
      expect(cartAreaPaths(canvasElement, "area")).toHaveLength(1)
    );
    await expect(canvasElement.querySelector("ul")).toBeNull();
  },
};

/** `stacked`: the second area sits on top of the first one */
export const AreaStacked: Story = {
  render: () => (
    <Box width="600px">
      <AreaChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        stacked
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() =>
      expect(cartAreaPaths(canvasElement, "area")).toHaveLength(2)
    );
    const [first, second] = cartAreaPaths(canvasElement, "area").map((area) =>
      cartBox(area)
    );
    // The second area sits above the first: its bottom edge is higher
    await expect(second.bottom).toBeLessThan(first.bottom - 10);
  },
};

/** Two series with `stacked`: the legend lists both, with no `showLegend` needed */
export const AreaLegend: Story = {
  render: () => (
    <Box width="600px">
      <AreaChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        stacked
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    const items = await within(canvasElement).findAllByRole("listitem");
    await expect(items).toHaveLength(2);
    await expect(items[0]).toHaveTextContent("Desktop");
    await expect(items[1]).toHaveTextContent("Mobile");
  },
};

/** `curve="linear"` with `areaFill="solid"`: straight segments and one flat fill */
export const AreaLinear: Story = {
  render: () => (
    <Box width="600px">
      <AreaChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop"]}
        curve="linear"
        areaFill="solid"
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() =>
      expect(cartAreaPaths(canvasElement, "curve")).toHaveLength(1)
    );
    await expect(
      cartAreaPaths(canvasElement, "curve")[0].getAttribute("d") ?? ""
    ).not.toContain("C");
    const area = cartAreaPaths(canvasElement, "area")[0];
    await expect(area.getAttribute("fill")).toBe(
      "var(--nimbus-colors-ctviolet-9)"
    );
    await expect(area.getAttribute("fill-opacity")).toBe("0.4");
  },
};

/** `stacked="percent"` without `showYAxis`: the series fill the full height, and no Y axis is drawn */
export const AreaStackedExpand: Story = {
  render: () => (
    <Box width="600px">
      <AreaChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        stacked="percent"
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() =>
      expect(cartAreaPaths(canvasElement, "curve")).toHaveLength(2)
    );
    await expect(canvasElement.querySelector(".recharts-yAxis")).toBeNull();
    // The line of the top series runs along the top grid line (the 100 % line)
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(
          ".recharts-cartesian-grid-horizontal line"
        ).length
      ).toBeGreaterThan(0)
    );
    const gridTop = Math.min(
      ...Array.from(
        canvasElement.querySelectorAll(
          ".recharts-cartesian-grid-horizontal line"
        )
      ).map((line) => cartBox(line).top)
    );
    const topLine = cartBox(cartAreaPaths(canvasElement, "curve")[1]);
    await expect(Math.abs(topLine.top - gridTop)).toBeLessThan(2);
  },
};

/** The default `areaFill` is a gradient: the area fill points to a gradient from 0.8 to 0.1 opacity */
export const AreaGradient: Story = {
  render: () => (
    <Box width="600px">
      <AreaChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop"]}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    const area = await waitFor(() => {
      const el = canvasElement.querySelector("path.recharts-area-area");
      if (!el) throw new Error("area not drawn yet");
      return el;
    });
    const fill = area.getAttribute("fill") ?? "";
    await expect(fill).toMatch(/^url\(#/);
    const gradient = canvasElement.ownerDocument.getElementById(
      fill.slice(5, -1)
    );
    const opacities = Array.from(gradient?.querySelectorAll("stop") ?? []).map(
      (stop) => stop.getAttribute("stop-opacity")
    );
    await expect(opacities).toEqual(["0.8", "0.1"]);
  },
};

const areaAxesData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];

/** Composed chart: `categoryFormatter` shortens the X axis, `Chart.YAxis` aims for 3 ticks, and solid stacked areas */
export const AreaAxes: Story = {
  render: () => (
    <Box width="600px">
      <Chart.Root
        aria-label="Visitors per month"
        data={areaAxesData}
        config={cartVisitorsConfig}
        series={["desktop", "mobile"]}
        categoryFormatter={(value) => value.slice(0, 3)}
        isAnimationActive={false}
        data-testid="chart"
      >
        <Chart.Plot>
          <Chart.Grid />
          <Chart.XAxis dataKey="month" />
          <Chart.YAxis tickCount={3} />
          <Chart.Tooltip />
          <Chart.Area dataKey="desktop" stacked areaFill="solid" />
          <Chart.Area dataKey="mobile" stacked areaFill="solid" />
        </Chart.Plot>
      </Chart.Root>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    // The first and last X labels are always drawn, and show the short name
    await waitFor(() => expect(cartXLabels(canvasElement)).toContain("Jan"));
    await expect(cartXLabels(canvasElement)).not.toContain("January");
    await waitFor(() =>
      expect(cartYLabels(canvasElement).length).toBeGreaterThan(1)
    );
  },
};

const areaInteractiveData = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "Jun", desktop: 214, mobile: 140 },
];

/** Buttons outside the chart pick how many months are shown */
const AreaInteractiveDemo = () => {
  const [months, setMonths] = useState(6);
  return (
    <Box width="600px">
      <Box display="flex" gap="200">
        <button type="button" onClick={() => setMonths(3)}>
          Last 3 months
        </button>
        <button type="button" onClick={() => setMonths(6)}>
          Last 6 months
        </button>
      </Box>
      <AreaChart
        data={areaInteractiveData.slice(-months)}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  );
};

/** The buttons outside the chart filter the rows: the X axis shows only the chosen months */
export const AreaInteractive: Story = {
  render: () => <AreaInteractiveDemo />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() => expect(cartXLabels(canvasElement)).toContain("Jan"));
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Last 3 months" })
    );
    await waitFor(() =>
      expect(cartXLabels(canvasElement)).not.toContain("Jan")
    );
    await expect(cartXLabels(canvasElement)).toContain("Apr");
  },
};

// ------------------------------------------------------------------
// BarChart
// ------------------------------------------------------------------

/** One series: one bar per row, and no legend */
export const BarDefault: Story = {
  render: () => (
    <Box width="600px">
      <BarChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop"]}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() => expect(cartBarPaths(canvasElement, 0)).toHaveLength(4));
    await expect(canvasElement.querySelector("ul")).toBeNull();
  },
};

/** `stacked` with `barRadius`: the series sit on each other, and only the outer ends of each stack are rounded */
export const BarStacked: Story = {
  render: () => (
    <Box width="600px">
      <BarChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        stacked
        barRadius={4}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() => expect(cartBarPaths(canvasElement, 1)).toHaveLength(4));
    // Both series of a column start at the same x position
    await expect(
      Math.round(cartBox(cartBarPaths(canvasElement, 0)[0]).left)
    ).toBe(Math.round(cartBox(cartBarPaths(canvasElement, 1)[0]).left));
    // Each series rounds two corners: the bottom series its bottom, the top series its top
    await expect(
      [0, 1].map((series) =>
        cartArcCount(cartBarPaths(canvasElement, series)[0])
      )
    ).toEqual([2, 2]);
  },
};

const barHorizontalData = [
  { month: "January", visitors: 186 },
  { month: "February", visitors: 305 },
  { month: "March", visitors: 237 },
  { month: "April", visitors: 73 },
];

const barHorizontalConfig = {
  visitors: { label: "Visitors", palette: "ctviolet" },
} as const;

/** `orientation="horizontal"`: bars grow to the right, the names on the left are shortened, and the corners are rounded */
export const BarHorizontal: Story = {
  render: () => (
    <Box width="600px">
      <BarChart
        data={barHorizontalData}
        config={barHorizontalConfig}
        xAxisKey="month"
        series={["visitors"]}
        orientation="horizontal"
        categoryFormatter={(value) => value.slice(0, 3)}
        barRadius={5}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() =>
      expect(cartYLabels(canvasElement)).toEqual(["Jan", "Feb", "Mar", "Apr"])
    );
    await expect(cartArcCount(cartBarPaths(canvasElement, 0)[0])).toBe(4);
  },
};

/** `showValueLabels` writes the value above each bar */
export const BarLabel: Story = {
  render: () => (
    <Box width="600px">
      <BarChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        showValueLabels
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() => expect(cartLabelTexts(canvasElement)).toHaveLength(8));
    await expect(cartLabelTexts(canvasElement)).toContain("186");
  },
};

/** Horizontal bars with the category name inside each bar, at its start, and the value at its end */
export const BarLabelCustom: Story = {
  render: () => (
    <Box width="600px">
      <BarChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop"]}
        orientation="horizontal"
        showCategoryLabels
        showValueLabels
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    // Four category names and four values
    await waitFor(() => expect(cartLabelTexts(canvasElement)).toHaveLength(8));
    // The category name of the first row sits inside its bar, at the start
    const bar = cartBox(cartBarPaths(canvasElement, 0)[0]);
    const category = Array.from(
      canvasElement.querySelectorAll(".recharts-label-list text")
    ).find((text) => text.textContent === "Jan")!;
    await expect(cartBox(category).left).toBeGreaterThanOrEqual(bar.left);
    await expect(cartBox(category).right).toBeLessThanOrEqual(bar.right);
  },
};

const barNegativeData = [
  { month: "Jan", desktop: 186 },
  { month: "Feb", desktop: -80 },
  { month: "Mar", desktop: 237 },
  { month: "Apr", desktop: -120 },
];

const barNegativeConfig = {
  desktop: { label: "Desktop", palette: "ctviolet" },
} as const;

/** `negativePalette` colors the bars below zero, `showCategoryLabels` names each bar, and `showGrid={false}` removes the grid */
export const BarNegative: Story = {
  render: () => (
    <Box width="600px">
      <BarChart
        data={barNegativeData}
        config={barNegativeConfig}
        xAxisKey="month"
        series={["desktop"]}
        negativePalette="red"
        showCategoryLabels
        showGrid={false}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() => expect(cartBarPaths(canvasElement, 0)).toHaveLength(4));
    await expect(cartFills(canvasElement)).toEqual([
      "var(--nimbus-colors-ctviolet-9)",
      "var(--nimbus-colors-red-9)",
      "var(--nimbus-colors-ctviolet-9)",
      "var(--nimbus-colors-red-9)",
    ]);
    await expect(cartLabelTexts(canvasElement)).toEqual([
      "Jan",
      "Feb",
      "Mar",
      "Apr",
    ]);
  },
};

/** `highlightedIndex` gives one bar a dashed outline and a lighter fill; the tooltip still follows the keyboard */
export const BarActive: Story = {
  render: () => (
    <Box width="600px">
      <BarChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop"]}
        highlightedIndex={2}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() => expect(cartBarPaths(canvasElement, 0)).toHaveLength(4));
    await expect(
      cartBarPaths(canvasElement, 0).map((bar) =>
        Boolean(bar.getAttribute("stroke-dasharray"))
      )
    ).toEqual([false, false, true, false]);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
    );
  },
};

/** Buttons outside the chart switch the series; the bars take the color of the chosen series */
const BarInteractiveDemo = () => {
  const [seriesKey, setSeriesKey] = useState("desktop");
  return (
    <Box width="600px">
      <Box display="flex" gap="200">
        <button type="button" onClick={() => setSeriesKey("desktop")}>
          Desktop
        </button>
        <button type="button" onClick={() => setSeriesKey("mobile")}>
          Mobile
        </button>
      </Box>
      <BarChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={[seriesKey]}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  );
};

/** The buttons switch the data key of the chart: the bars change from the desktop color to the mobile color */
export const BarInteractive: Story = {
  render: () => <BarInteractiveDemo />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() =>
      expect(cartFills(canvasElement)[0]).toBe(
        "var(--nimbus-colors-ctviolet-9)"
      )
    );
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Mobile" })
    );
    await waitFor(() =>
      expect(cartFills(canvasElement)).toEqual([
        "var(--nimbus-colors-orange-9)",
        "var(--nimbus-colors-orange-9)",
        "var(--nimbus-colors-orange-9)",
        "var(--nimbus-colors-orange-9)",
      ])
    );
  },
};

// ------------------------------------------------------------------
// LineChart
// ------------------------------------------------------------------

/** One series: one line, and no legend */
export const LineDefault: Story = {
  render: () => (
    <Box width="600px">
      <LineChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop"]}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() => expect(cartLineCurves(canvasElement)).toHaveLength(1));
    await expect(canvasElement.querySelector("ul")).toBeNull();
  },
};

/** Two series: one line per series, in the palette colors of the config */
export const LineMultiple: Story = {
  render: () => (
    <Box width="600px">
      <LineChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() => expect(cartLineCurves(canvasElement)).toHaveLength(2));
    const [first, second] = cartLineCurves(canvasElement);
    await expect(first).toHaveAttribute(
      "stroke",
      "var(--nimbus-colors-ctviolet-9)"
    );
    await expect(second).toHaveAttribute(
      "stroke",
      "var(--nimbus-colors-orange-9)"
    );
  },
};

/** `curve="linear"`: the line is made of straight segments */
export const LineLinear: Story = {
  render: () => (
    <Box width="600px">
      <LineChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        curve="linear"
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() => expect(cartLineCurves(canvasElement)).toHaveLength(2));
    const d = cartLineCurves(canvasElement)[0].getAttribute("d") ?? "";
    await expect(d).not.toContain("C");
    await expect(d).toContain("L");
  },
};

/** `curve="step"`: the line moves in horizontal and vertical steps only */
export const LineStep: Story = {
  render: () => (
    <Box width="600px">
      <LineChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        curve="step"
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() => expect(cartLineCurves(canvasElement)).toHaveLength(2));
    const d = cartLineCurves(canvasElement)[0].getAttribute("d") ?? "";
    await expect(d).not.toContain("C");
    const points = cartPathPoints(d);
    const diagonal = points
      .slice(1)
      .filter(([x, y], i) => x !== points[i][0] && y !== points[i][1]);
    await expect(diagonal).toHaveLength(0);
  },
};

/** `showDots` draws a dot at each point, and `dotSize` sets its radius */
export const LineDots: Story = {
  render: () => (
    <Box width="600px">
      <LineChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        showDots
        dotSize={4}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll<SVGCircleElement>(".recharts-line-dot")
      ).toHaveLength(8)
    );
    await expect(
      canvasElement
        .querySelector<SVGCircleElement>(".recharts-line-dot")!
        .getAttribute("r")
    ).toBe("4");
  },
};

/** `renderDot` draws your own mark at each point: here a small diamond, marked as decorative */
export const LineDotsCustom: Story = {
  render: () => (
    <Box width="600px">
      <LineChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop"]}
        renderDot={(point) => (
          <path
            data-testid="cart-line-mark"
            d={`M${point.x} ${point.y - 5} L${point.x + 5} ${point.y} L${point.x} ${point.y + 5} L${point.x - 5} ${point.y} Z`}
            fill={point.color}
          />
        )}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll("[data-testid='cart-line-mark']")
      ).toHaveLength(4)
    );
    // Nimbus wraps the mark so assistive technology skips it
    const mark = canvasElement.querySelector("[data-testid='cart-line-mark']")!;
    await expect(mark.parentElement!.getAttribute("aria-hidden")).toBe("true");
  },
};

const lineDotColorsData = [
  { month: "Jan", desktop: 186, fill: "var(--nimbus-colors-teal-9)" },
  { month: "Feb", desktop: 305, fill: "var(--nimbus-colors-crimson-9)" },
  { month: "Mar", desktop: 237, fill: "var(--nimbus-colors-blue-9)" },
  { month: "Apr", desktop: 73, fill: "var(--nimbus-colors-grass-9)" },
];

/** `renderDot` reads the color of each point from its data row */
export const LineDotsColors: Story = {
  render: () => (
    <Box width="600px">
      <LineChart
        data={lineDotColorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop"]}
        renderDot={(point) => (
          <circle
            data-testid="cart-line-color-dot"
            cx={point.x}
            cy={point.y}
            r={5}
            fill={(point.datum as { fill: string }).fill}
          />
        )}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll("[data-testid='cart-line-color-dot']")
      ).toHaveLength(4)
    );
    await expect(
      Array.from(
        canvasElement.querySelectorAll("[data-testid='cart-line-color-dot']")
      ).map((dot) => dot.getAttribute("fill"))
    ).toEqual(lineDotColorsData.map((row) => row.fill));
  },
};

/** `showValueLabels` writes the value above each point */
export const LineLabel: Story = {
  render: () => (
    <Box width="600px">
      <LineChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        showValueLabels
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() => expect(cartLabelTexts(canvasElement)).toHaveLength(8));
    await expect(cartLabelTexts(canvasElement)).toContain("186");
  },
};

/** `showCategoryLabels` writes the category name above each point */
export const LineLabelCustom: Story = {
  render: () => (
    <Box width="600px">
      <LineChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop"]}
        showCategoryLabels
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() => expect(cartLabelTexts(canvasElement)).toHaveLength(4));
    await expect(cartLabelTexts(canvasElement)).toEqual([
      "Jan",
      "Feb",
      "Mar",
      "Apr",
    ]);
  },
};

/** Buttons outside the chart switch the series of the line chart */
const LineInteractiveDemo = () => {
  const [seriesKey, setSeriesKey] = useState("desktop");
  return (
    <Box width="600px">
      <Box display="flex" gap="200">
        <button type="button" onClick={() => setSeriesKey("desktop")}>
          Desktop
        </button>
        <button type="button" onClick={() => setSeriesKey("mobile")}>
          Mobile
        </button>
      </Box>
      <LineChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={[seriesKey]}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  );
};

/** The buttons switch the data key of the chart: the line changes from the desktop color to the mobile color */
export const LineInteractive: Story = {
  render: () => <LineInteractiveDemo />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() =>
      expect(cartLineCurves(canvasElement)[0]).toHaveAttribute(
        "stroke",
        "var(--nimbus-colors-ctviolet-9)"
      )
    );
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Mobile" })
    );
    await waitFor(() =>
      expect(cartLineCurves(canvasElement)[0]).toHaveAttribute(
        "stroke",
        "var(--nimbus-colors-orange-9)"
      )
    );
  },
};

// ------------------------------------------------------------------
// Tooltip: the label formatter changes the tooltip, the category formatter the axis
// ------------------------------------------------------------------

const tooltipLabelFormatterData = [
  { date: "2026-01-01", visitors: 186 },
  { date: "2026-02-01", visitors: 305 },
  { date: "2026-03-01", visitors: 237 },
  { date: "2026-04-01", visitors: 73 },
];

const tooltipLabelFormatterConfig = {
  visitors: { label: "Visitors", palette: "ctviolet" },
} as const;

/** Long date for the tooltip. UTC keeps the same day in every time zone */
const cartLongDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));

/** Short date for the X axis */
const cartShortDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));

/** `tooltipLabelFormatter` writes the long date in the tooltip, and `categoryFormatter` the short date on the axis */
export const TooltipLabelFormatter: Story = {
  render: () => (
    <Box width="600px">
      <BarChart
        data={tooltipLabelFormatterData}
        config={tooltipLabelFormatterConfig}
        xAxisKey="date"
        series={["visitors"]}
        tooltipLabelFormatter={cartLongDate}
        categoryFormatter={cartShortDate}
        aria-label="Visitors per day"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per day");
    // The first and last X labels are always drawn
    await waitFor(() => expect(cartXLabels(canvasElement)).toContain("Jan 1"));
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("January 1, 2026")
    );
  },
};
// ============================================================
// PieChart: pie variants
// ============================================================

/** Visitors per browser, five categories. Shared by the pie variants. */
const polarPieRows = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
  { browser: "firefox", visitors: 187 },
  { browser: "edge", visitors: 173 },
  { browser: "other", visitors: 90 },
];

const polarPieConfig = {
  chrome: { label: "Chrome", palette: "ctviolet" },
  safari: { label: "Safari", palette: "orange" },
  firefox: { label: "Firefox", palette: "teal" },
  edge: { label: "Edge", palette: "crimson" },
  other: { label: "Other", palette: "blue" },
} as const;

/** The category names of `polarPieRows`, in data order: the buttons of PieInteractive */
const polarPieNames = ["Chrome", "Safari", "Firefox", "Edge", "Other"];

const polarPieTotal = polarPieRows.reduce((sum, row) => sum + row.visitors, 0);
const polarPieTotalText = polarPieTotal.toLocaleString("en-US");

/** The slices of the pie, in data order */
const polarSlices = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<SVGPathElement>(".recharts-pie-sector path")
  );

/** Radii of the arcs in a slice path: the outer arc first, then the inner arc of a donut */
const polarArcRadii = (path: SVGPathElement) =>
  Array.from(
    (path.getAttribute("d") ?? "").matchAll(/A\s*([\d.]+)/g),
    (match) => Number(match[1])
  );

/** The text of the pie labels, in data order */
const polarPieLabels = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll(".recharts-pie-label-text"),
    (text) => text.textContent
  );

/** Buttons outside the chart pick the active slice; the center shows the value of that row */
const PieInteractiveDemo = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  return (
    <Box width="600px">
      <Box display="flex" flexWrap="wrap" gap="200" mb="400">
        {polarPieNames.map((name, index) => (
          <button
            key={name}
            type="button"
            onClick={() => setActiveIndex(index)}
          >
            {name}
          </button>
        ))}
      </Box>
      <PieChart
        data={polarPieRows}
        config={polarPieConfig}
        nameKey="browser"
        valueKey="visitors"
        highlightedIndex={activeIndex}
        innerRadius={60}
        centerContent={<span>{polarPieRows[activeIndex].visitors}</span>}
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  );
};

/** Five categories: the legend below the chart lists each one, with its color */
export const PieLegend: Story = {
  render: () => (
    <Box width="600px">
      <PieChart
        data={polarPieRows}
        config={polarPieConfig}
        nameKey="browser"
        valueKey="visitors"
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() =>
      expect(polarSlices(canvasElement)).toHaveLength(polarPieRows.length)
    );
    const items = await within(canvasElement).findAllByRole("listitem");
    await expect(items.map((item) => item.textContent)).toEqual([
      "Chrome",
      "Safari",
      "Firefox",
      "Edge",
      "Other",
    ]);
  },
};

/** `innerRadius={60}` draws a hole: each slice has an inner arc at 60 % of the outer radius */
export const PieDonut: Story = {
  render: () => (
    <Box width="600px">
      <PieChart
        data={polarPieRows}
        config={polarPieConfig}
        nameKey="browser"
        valueKey="visitors"
        innerRadius={60}
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() =>
      expect(polarSlices(canvasElement)).toHaveLength(polarPieRows.length)
    );
    await expect(
      polarSlices(canvasElement).map((slice) => polarArcRadii(slice).length)
    ).toEqual([2, 2, 2, 2, 2]);
    const [outer, inner] = polarArcRadii(polarSlices(canvasElement)[0]);
    await expect(inner / outer).toBeCloseTo(0.6, 1);
  },
};

/** A total and a caption in the donut hole; `centerLabel` is the accessible description of the chart */
export const PieDonutText: Story = {
  render: () => (
    <Box width="600px">
      <PieChart
        data={polarPieRows}
        config={polarPieConfig}
        nameKey="browser"
        valueKey="visitors"
        innerRadius={60}
        centerContent={
          <span>
            <Box as="span" display="block">
              {polarPieTotalText}
            </Box>
            <Box as="span" display="block">
              Total visitors
            </Box>
          </span>
        }
        centerLabel={`${polarPieTotalText} visitors in total`}
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() =>
      expect(
        canvasElement.querySelector(".nimbus-chart__center")
      ).toHaveTextContent(polarPieTotalText)
    );
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleDescription(`${polarPieTotalText} visitors in total`);
  },
};

/** `highlightedIndex` draws the first slice 10 px larger, and the others keep their size */
export const PieDonutActive: Story = {
  render: () => (
    <Box width="600px">
      <PieChart
        data={polarPieRows}
        config={polarPieConfig}
        nameKey="browser"
        valueKey="visitors"
        highlightedIndex={0}
        innerRadius={60}
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() =>
      expect(polarSlices(canvasElement)).toHaveLength(polarPieRows.length)
    );
    const radii = polarSlices(canvasElement).map(
      (slice) => polarArcRadii(slice)[0]
    );
    await expect(radii[0] - radii[1]).toBeCloseTo(10, 0);
    await expect(radii[1]).toBeCloseTo(radii[2], 1);
  },
};

/** Buttons outside the chart set the active slice, and the center shows the value of that row */
export const PieInteractive: Story = {
  render: () => <PieInteractiveDemo />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Safari" })
    );
    await waitFor(() =>
      expect(
        canvasElement.querySelector(".nimbus-chart__center")
      ).toHaveTextContent("200")
    );
    await waitFor(() => {
      const radii = polarSlices(canvasElement).map(
        (slice) => polarArcRadii(slice)[0]
      );
      expect(radii[1] - radii[0]).toBeCloseTo(10, 0);
    });
  },
};

/** `showLabels` writes each value outside its slice, with a leader line */
export const PieLabel: Story = {
  render: () => (
    <Box width="600px">
      <PieChart
        data={polarPieRows}
        config={polarPieConfig}
        nameKey="browser"
        valueKey="visitors"
        showLabels
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() =>
      expect(polarPieLabels(canvasElement)).toHaveLength(polarPieRows.length)
    );
    await expect(polarPieLabels(canvasElement)).toEqual([
      "275",
      "200",
      "187",
      "173",
      "90",
    ]);
    await expect(
      canvasElement.querySelectorAll(".recharts-pie-label-line")
    ).toHaveLength(polarPieRows.length);
  },
};

/** `labelContent="name"` with `labelPosition="inside"` writes each category name inside its slice, without lines */
export const PieLabelList: Story = {
  render: () => (
    <Box width="600px">
      <PieChart
        data={polarPieRows}
        config={polarPieConfig}
        nameKey="browser"
        valueKey="visitors"
        showLabels
        labelContent="name"
        labelPosition="inside"
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() =>
      expect(polarPieLabels(canvasElement)).toHaveLength(polarPieRows.length)
    );
    await expect(polarPieLabels(canvasElement)).toEqual(polarPieNames);
    await expect(
      canvasElement.querySelectorAll(".recharts-pie-label-line")
    ).toHaveLength(0);
  },
};

/** `labelContent="value"` with `showLabelLines={false}`: the values, and no leader lines */
export const PieLabelCustom: Story = {
  render: () => (
    <Box width="600px">
      <PieChart
        data={polarPieRows}
        config={polarPieConfig}
        nameKey="browser"
        valueKey="visitors"
        showLabels
        labelContent="value"
        showLabelLines={false}
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() =>
      expect(polarPieLabels(canvasElement)).toHaveLength(polarPieRows.length)
    );
    await expect(polarPieLabels(canvasElement)).toEqual([
      "275",
      "200",
      "187",
      "173",
      "90",
    ]);
    await expect(
      canvasElement.querySelectorAll(".recharts-pie-label-line")
    ).toHaveLength(0);
  },
};

/** `separator="none"` draws no stroke between the slices, so neighboring slices touch */
export const PieSeparatorNone: Story = {
  render: () => (
    <Box width="600px">
      <PieChart
        data={polarPieRows}
        config={polarPieConfig}
        nameKey="browser"
        valueKey="visitors"
        separator="none"
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() =>
      expect(polarSlices(canvasElement)).toHaveLength(polarPieRows.length)
    );
    await expect(
      polarSlices(canvasElement).map((slice) => slice.getAttribute("stroke"))
    ).toEqual(Array.from({ length: polarPieRows.length }, () => "none"));
    await expect(polarSlices(canvasElement)[0].getAttribute("fill")).toBe(
      "var(--nimbus-colors-ctviolet-9)"
    );
  },
};

/** Rows of `polarPieMonthRows`: two values per month, one ring per value key */
const polarPieMonthRows = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
];

const polarPieMonthConfig = {
  January: { label: "January", palette: "ctviolet" },
  February: { label: "February", palette: "orange" },
  March: { label: "March", palette: "teal" },
} as const;

/** An array `valueKey` draws one ring per value key, and `valueLabels` names them in the tooltip */
export const PieStacked: Story = {
  render: () => (
    <Box width="600px">
      <PieChart
        data={polarPieMonthRows}
        config={polarPieMonthConfig}
        nameKey="month"
        valueKey={["desktop", "mobile"]}
        valueLabels={{ desktop: "Desktop", mobile: "Mobile" }}
        aria-label="Visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by month");
    // Three months with two values each: six slices on two rings
    await waitFor(() => expect(polarSlices(canvasElement)).toHaveLength(6));
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Desktop186")
    );
    await expect(tooltipText(canvasElement)).toHaveTextContent("Mobile80");
  },
};

// ============================================================
// RadarChart: radar variants
// ============================================================

/** Desktop and mobile visitors by month, six spokes */
const polarRadarRows = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];

const polarRadarConfig = {
  desktop: { label: "Desktop", palette: "ctviolet" },
  mobile: { label: "Mobile", palette: "orange" },
} as const;

/** The filled polygons of the radar, in series order */
const polarPolygons = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<SVGPathElement>(".recharts-radar-polygon path")
  );

/** The dots at the corners of the polygons */
const polarDots = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<SVGCircleElement>(".recharts-radar-dot"));

/** One series: one polygon, and one spoke label per row */
export const RadarDefault: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={polarRadarConfig}
        xAxisKey="month"
        series={["desktop"]}
        aria-label="Desktop visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Desktop visitors by month");
    await waitFor(() => expect(polarPolygons(canvasElement)).toHaveLength(1));
    await expect(
      canvasElement.querySelectorAll(".recharts-polar-angle-axis-tick-value")
    ).toHaveLength(polarRadarRows.length);
  },
};

/** `showDots` draws a dot at each corner, `dotSize` sets its radius, and `polygonFillOpacity` sets the fill */
export const RadarDots: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={polarRadarConfig}
        xAxisKey="month"
        series={["desktop"]}
        showDots
        dotSize={4}
        polygonFillOpacity={0.6}
        aria-label="Desktop visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Desktop visitors by month");
    await waitFor(() => expect(polarDots(canvasElement)).toHaveLength(6));
    await expect(
      polarDots(canvasElement).map((dot) => dot.getAttribute("r"))
    ).toEqual(["4", "4", "4", "4", "4", "4"]);
    await expect(
      polarPolygons(canvasElement)[0].getAttribute("fill-opacity")
    ).toBe("0.6");
  },
};

/** Two outlines with no fill (`polygonFillOpacity={0}`) and no spokes */
export const RadarLinesOnly: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={polarRadarConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        polygonFillOpacity={0}
        showRadialLines={false}
        aria-label="Visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by month");
    await waitFor(() => expect(polarPolygons(canvasElement)).toHaveLength(2));
    await expect(
      polarPolygons(canvasElement).map((polygon) =>
        polygon.getAttribute("fill-opacity")
      )
    ).toEqual(["0", "0"]);
    await expect(
      canvasElement.querySelectorAll(".recharts-polar-grid-angle line")
    ).toHaveLength(0);
  },
};

/** `gridShape="circle"` draws the grid rings as circles instead of polygons */
export const RadarGridCircle: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={polarRadarConfig}
        xAxisKey="month"
        series={["desktop"]}
        gridShape="circle"
        aria-label="Desktop visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Desktop visitors by month");
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-polar-grid-concentric-circle")
          .length
      ).toBeGreaterThan(0)
    );
    await expect(
      canvasElement.querySelectorAll(".recharts-polar-grid-concentric-polygon")
    ).toHaveLength(0);
  },
};

/** Circle rings with `showRadialLines={false}`: no spokes in the grid */
export const RadarGridCircleNoLines: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={polarRadarConfig}
        xAxisKey="month"
        series={["desktop"]}
        gridShape="circle"
        showRadialLines={false}
        aria-label="Desktop visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Desktop visitors by month");
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-polar-grid-concentric-circle")
          .length
      ).toBeGreaterThan(0)
    );
    await expect(
      canvasElement.querySelectorAll(".recharts-polar-grid-angle line")
    ).toHaveLength(0);
  },
};

/** `gridFill` with circle rings fills the grid with the first series color, at low opacity */
export const RadarGridCircleFill: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={polarRadarConfig}
        xAxisKey="month"
        series={["desktop"]}
        gridShape="circle"
        gridFill
        aria-label="Desktop visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Desktop visitors by month");
    // The first circle is the filled background of the grid
    await waitFor(() =>
      expect(
        canvasElement.querySelector(".recharts-polar-grid-concentric-circle")
      ).not.toBeNull()
    );
    const background = canvasElement.querySelector(
      ".recharts-polar-grid-concentric-circle"
    )!;
    await expect(background.getAttribute("fill")).toBe(
      "var(--nimbus-colors-ctviolet-9)"
    );
    await expect(background.getAttribute("fill-opacity")).toBe("0.2");
  },
};

/** `gridFill` with the polygon grid fills it with the first series color, at low opacity */
export const RadarGridFill: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={polarRadarConfig}
        xAxisKey="month"
        series={["desktop"]}
        gridFill
        aria-label="Desktop visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Desktop visitors by month");
    // The first polygon is the filled background of the grid
    await waitFor(() =>
      expect(
        canvasElement.querySelector(".recharts-polar-grid-concentric-polygon")
      ).not.toBeNull()
    );
    const background = canvasElement.querySelector(
      ".recharts-polar-grid-concentric-polygon"
    )!;
    await expect(background.getAttribute("fill")).toBe(
      "var(--nimbus-colors-ctviolet-9)"
    );
    await expect(background.getAttribute("fill-opacity")).toBe("0.2");
  },
};

/** `showGrid={false}` removes the polar grid, and the series is still drawn */
export const RadarGridNone: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={polarRadarConfig}
        xAxisKey="month"
        series={["desktop"]}
        showGrid={false}
        aria-label="Desktop visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Desktop visitors by month");
    await waitFor(() => expect(polarPolygons(canvasElement)).toHaveLength(1));
    await expect(
      canvasElement.querySelector(".recharts-polar-grid")
    ).toBeNull();
  },
};

/** `gridRadii={[90]}` draws one ring at 90 px, and `showRadialLines={false}` removes the spokes */
export const RadarGridCustom: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={polarRadarConfig}
        xAxisKey="month"
        series={["desktop"]}
        gridRadii={[90]}
        showRadialLines={false}
        aria-label="Desktop visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Desktop visitors by month");
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(
          ".recharts-polar-grid-concentric-polygon"
        )
      ).toHaveLength(1)
    );
    await expect(
      canvasElement.querySelectorAll(".recharts-polar-grid-angle line")
    ).toHaveLength(0);
  },
};

/** `renderCategoryLabel` draws each spoke label as two lines, and replaces the default labels */
export const RadarLabelCustom: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={polarRadarConfig}
        xAxisKey="month"
        series={["desktop"]}
        renderCategoryLabel={(point) => (
          <text
            data-testid="radar-custom-label"
            x={point.x}
            y={point.y}
            textAnchor={point.textAnchor}
          >
            <tspan x={point.x} dy="0">
              {point.value}
            </tspan>
            <tspan x={point.x} dy="1.2em">
              {(point.datum as { desktop: number }).desktop} visitors
            </tspan>
          </text>
        )}
        aria-label="Desktop visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Desktop visitors by month");
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll("[data-testid='radar-custom-label']")
      ).toHaveLength(polarRadarRows.length)
    );
    const labels = Array.from(
      canvasElement.querySelectorAll("[data-testid='radar-custom-label']")
    );
    await expect(
      labels.map((label) => label.querySelectorAll("tspan").length)
    ).toEqual(polarRadarRows.map(() => 2));
    await expect(
      canvasElement.querySelectorAll(".recharts-polar-angle-axis-tick-value")
    ).toHaveLength(0);
  },
};

/** `showRadiusAxis` draws a value axis along one spoke, at `radiusAxisAngle` */
export const RadarRadius: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={polarRadarConfig}
        xAxisKey="month"
        series={["desktop"]}
        showRadiusAxis
        radiusAxisAngle={60}
        aria-label="Desktop visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Desktop visitors by month");
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-polar-radius-axis")
      ).toHaveLength(1)
    );
    await expect(
      canvasElement.querySelectorAll(".recharts-polar-radius-axis-tick-value")
        .length
    ).toBeGreaterThan(0);
  },
};

// ============================================================
// RadialChart: radial variants
// ============================================================

/** Visitors per browser, three rings. Shared by the radial variants. */
const polarRadialRows = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
  { browser: "firefox", visitors: 187 },
];

const polarRadialConfig = {
  chrome: { label: "Chrome", palette: "ctviolet" },
  safari: { label: "Safari", palette: "orange" },
  firefox: { label: "Firefox", palette: "teal" },
} as const;

const polarRadialTotal = polarRadialRows.reduce(
  (sum, row) => sum + row.visitors,
  0
);

/** The value arcs of the rings, in data order */
const polarRings = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<SVGPathElement>(".recharts-radial-bar-sector")
  );

/** The gray tracks behind the rings, in data order */
const polarTracks = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<SVGPathElement>(
      ".recharts-radial-bar-background-sector"
    )
  );

/** The texts of the ring labels, in data order */
const polarRingLabels = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll(".recharts-radial-bar-label-text"),
    (text) => text.textContent
  );

/** The bounding box that holds all the given elements */
const polarUnionBox = (elements: Element[]) => {
  const boxes = elements.map((el) => el.getBoundingClientRect());
  const left = Math.min(...boxes.map((b) => b.left));
  const right = Math.max(...boxes.map((b) => b.right));
  const top = Math.min(...boxes.map((b) => b.top));
  const bottom = Math.max(...boxes.map((b) => b.bottom));
  return { width: right - left, height: bottom - top };
};

/** `innerRadius={30}` makes a small hole: each ring sits on a gray track */
export const RadialSimple: Story = {
  render: () => (
    <Box width="600px">
      <RadialChart
        data={polarRadialRows}
        config={polarRadialConfig}
        nameKey="browser"
        valueKey="visitors"
        innerRadius={30}
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() =>
      expect(polarRings(canvasElement)).toHaveLength(polarRadialRows.length)
    );
    await expect(polarTracks(canvasElement)).toHaveLength(
      polarRadialRows.length
    );
    await expect(polarTracks(canvasElement)[0].getAttribute("fill")).toBe(
      "var(--nimbus-colors-neutral-4)"
    );
  },
};

/** `labelContent="name"` writes each category at the start of its ring; a sweep above 360 degrees is a full circle */
export const RadialLabel: Story = {
  render: () => (
    <Box width="600px">
      <RadialChart
        data={polarRadialRows}
        config={polarRadialConfig}
        nameKey="browser"
        valueKey="visitors"
        showLabels
        labelContent="name"
        startAngle={-90}
        endAngle={380}
        innerRadius={30}
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() =>
      expect(polarRingLabels(canvasElement)).toHaveLength(
        polarRadialRows.length
      )
    );
    await expect(polarRingLabels(canvasElement)).toEqual([
      "Chrome",
      "Safari",
      "Firefox",
    ]);
    const box = polarUnionBox(polarTracks(canvasElement));
    await expect(Math.abs(box.width - box.height)).toBeLessThan(3);
  },
};

/** `showGrid` draws circle lines behind the rings */
export const RadialGrid: Story = {
  render: () => (
    <Box width="600px">
      <RadialChart
        data={polarRadialRows}
        config={polarRadialConfig}
        nameKey="browser"
        valueKey="visitors"
        showGrid
        innerRadius={30}
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-polar-grid-concentric-circle")
          .length
      ).toBeGreaterThan(0)
    );
    await expect(polarRings(canvasElement)).toHaveLength(
      polarRadialRows.length
    );
  },
};

/** Partial rings with rounded ends (`cornerRadius={10}`), and a total in the middle */
export const RadialText: Story = {
  render: () => (
    <Box width="600px">
      <RadialChart
        data={polarRadialRows}
        config={polarRadialConfig}
        nameKey="browser"
        valueKey="visitors"
        startAngle={0}
        endAngle={250}
        cornerRadius={10}
        centerContent={
          <span>
            <Box as="span" display="block">
              {polarRadialTotal}
            </Box>
            <Box as="span" display="block">
              Visitors
            </Box>
          </span>
        }
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() =>
      expect(polarRings(canvasElement)).toHaveLength(polarRadialRows.length)
    );
    // A square end has two arcs (outer and inner); a rounded end adds a corner arc on each side
    const arcCounts = polarRings(canvasElement).map(
      (ring) => (ring.getAttribute("d") ?? "").match(/A/g)?.length ?? 0
    );
    await expect(Math.min(...arcCounts)).toBeGreaterThan(2);
    await expect(
      canvasElement.querySelector(".nimbus-chart__center")
    ).toHaveTextContent(String(polarRadialTotal));
  },
};

/** A short sweep (`endAngle={100}`) with a total in the middle */
export const RadialShape: Story = {
  render: () => (
    <Box width="600px">
      <RadialChart
        data={polarRadialRows}
        config={polarRadialConfig}
        nameKey="browser"
        valueKey="visitors"
        endAngle={100}
        showGrid
        centerContent={<span>{polarRadialTotal}</span>}
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() =>
      expect(polarTracks(canvasElement)).toHaveLength(polarRadialRows.length)
    );
    // A full circle is as wide as it is tall; this sweep is about 0.85 times as wide as it is tall
    const box = polarUnionBox(polarTracks(canvasElement));
    await expect(box.width / box.height).toBeLessThan(0.95);
    await expect(
      canvasElement.querySelector(".nimbus-chart__center")
    ).toHaveTextContent(String(polarRadialTotal));
  },
};

/** One row with two values, for `stacked`: the two values form one ring, in the value key colors */
const polarRadialStackedRows = [
  { month: "January", desktop: 1260, mobile: 570 },
];

const polarRadialStackedConfig = {
  desktop: { label: "Desktop", palette: "ctviolet" },
  mobile: { label: "Mobile", palette: "orange" },
} as const;

const polarRadialStackedTotal = polarRadialStackedRows.reduce(
  (sum, row) => sum + row.desktop + row.mobile,
  0
);

/** `stacked` puts the two values of the row end to end, and `startAngle` 270 with `endAngle` 450 makes a half circle */
export const RadialStacked: Story = {
  render: () => (
    <Box width="600px">
      <RadialChart
        data={polarRadialStackedRows}
        config={polarRadialStackedConfig}
        nameKey="month"
        valueKey={["desktop", "mobile"]}
        stacked
        startAngle={270}
        endAngle={450}
        centerContent={
          <span>{polarRadialStackedTotal.toLocaleString("en-US")}</span>
        }
        aria-label="Visitors in January"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors in January");
    await waitFor(() => expect(polarRings(canvasElement)).toHaveLength(2));
    // The colors come from the value keys: desktop first, then mobile
    await expect(
      polarRings(canvasElement).map((ring) => ring.getAttribute("fill"))
    ).toEqual([
      "var(--nimbus-colors-ctviolet-9)",
      "var(--nimbus-colors-orange-9)",
    ]);
    // A half circle is about twice as wide as it is high
    const box = polarUnionBox(polarRings(canvasElement));
    await expect(box.width / box.height).toBeGreaterThan(1.8);
  },
};
// ============================================================
// Variants that need the tooltip and legend props of the third change
// ============================================================

const lateIcon = (testId: string) => (
  <svg data-testid={testId} viewBox="0 0 10 10" width="10" height="10">
    <circle cx="5" cy="5" r="5" fill="currentColor" />
  </svg>
);

/** `curve="step"` with a flat fill, and a tooltip without its label */
export const AreaStep: Story = {
  render: () => (
    <Box width="600px">
      <AreaChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop"]}
        curve="step"
        areaFill="solid"
        showTooltipLabel={false}
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() =>
      expect(cartAreaPaths(canvasElement, "curve")).toHaveLength(1)
    );
    await expect(
      cartAreaPaths(canvasElement, "curve")[0].getAttribute("d") ?? ""
    ).not.toContain("C");
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Desktop186")
    );
    await expect(
      tooltipText(canvasElement)!.querySelector(".nimbus-chart__tooltipLabel")
    ).toBeNull();
  },
};

const lateIconConfig = {
  desktop: {
    label: "Desktop",
    palette: "ctviolet",
    icon: lateIcon("late-desktop-icon"),
  },
  mobile: {
    label: "Mobile",
    palette: "orange",
    icon: lateIcon("late-mobile-icon"),
  },
} as const;

/** An `icon` in the config shows in the legend and the tooltip, with `tooltipIndicator="line"` */
export const AreaIcons: Story = {
  render: () => (
    <Box width="600px">
      <AreaChart
        data={cartVisitorsData}
        config={lateIconConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        stacked
        tooltipIndicator="line"
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await expect(
      within(canvasElement.querySelector("ul") as HTMLElement).getByTestId(
        "late-desktop-icon"
      )
    ).toBeInTheDocument();
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Desktop186")
    );
    await expect(
      within(tooltipText(canvasElement) as HTMLElement).getByTestId(
        "late-mobile-icon"
      )
    ).toBeInTheDocument();
  },
};

/** Two bar series with rounded corners, and a dashed mark in the tooltip */
export const BarMultiple: Story = {
  render: () => (
    <Box width="600px">
      <BarChart
        data={cartVisitorsData}
        config={cartVisitorsConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        barRadius={4}
        tooltipIndicator="dashed"
        aria-label="Visitors per month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors per month");
    await waitFor(() => expect(cartBarPaths(canvasElement, 1)).toHaveLength(4));
    await expect(cartArcCount(cartBarPaths(canvasElement, 0)[0])).toBe(4);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Desktop186")
    );
    const mark = tooltipText(canvasElement)!.querySelector<HTMLElement>(
      ".nimbus-chart__legendSwatch"
    )!;
    await expect(getComputedStyle(mark).borderInlineStartStyle).toBe("dashed");
  },
};

const lateBrowserRows = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
  { browser: "firefox", visitors: 187 },
];

const lateBrowserConfig = {
  chrome: { label: "Chrome", palette: "ctviolet" },
  safari: { label: "Safari", palette: "orange" },
  firefox: { label: "Firefox", palette: "teal" },
} as const;

/** Horizontal bars, one color per category, and a tooltip without its label */
export const BarMixed: Story = {
  render: () => (
    <Box width="600px">
      <BarChart
        data={lateBrowserRows}
        config={lateBrowserConfig}
        xAxisKey="browser"
        series={["visitors"]}
        orientation="horizontal"
        colorByCategory
        showTooltipLabel={false}
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() => expect(cartBarPaths(canvasElement, 0)).toHaveLength(3));
    await expect(cartFills(canvasElement)).toEqual([
      "var(--nimbus-colors-ctviolet-9)",
      "var(--nimbus-colors-orange-9)",
      "var(--nimbus-colors-teal-9)",
    ]);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome275")
    );
    await expect(
      tooltipText(canvasElement)!.querySelector(".nimbus-chart__tooltipLabel")
    ).toBeNull();
  },
};

/** A pie whose tooltip has no header: each row shows the category and the value */
export const PieSimple: Story = {
  render: () => (
    <Box width="600px">
      <PieChart
        data={polarPieRows}
        config={polarPieConfig}
        nameKey="browser"
        valueKey="visitors"
        showTooltipLabel={false}
        aria-label="Visitors by browser"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by browser");
    await waitFor(() => expect(polarSlices(canvasElement)).toHaveLength(5));
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome275")
    );
    await expect(
      tooltipText(canvasElement)!.querySelector(".nimbus-chart__tooltipLabel")
    ).toBeNull();
  },
};

/** Two radar series with a half-transparent fill, and a line mark in the tooltip */
export const RadarMultiple: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={polarRadarConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        polygonFillOpacity={0.6}
        tooltipIndicator="line"
        aria-label="Visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by month");
    await waitFor(() => expect(polarPolygons(canvasElement)).toHaveLength(2));
    await expect(
      polarPolygons(canvasElement)[0].getAttribute("fill-opacity")
    ).toBe("0.6");
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Desktop186")
    );
    const mark = tooltipText(canvasElement)!.querySelector<HTMLElement>(
      ".nimbus-chart__legendSwatch"
    )!;
    await expect(mark.getBoundingClientRect().width).toBeLessThan(
      mark.getBoundingClientRect().height
    );
  },
};

/** The legend below the radar, set with `legendPosition` */
export const RadarLegend: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={polarRadarConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        legendPosition="bottom"
        aria-label="Visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by month");
    const items = Array.from(canvasElement.querySelectorAll("li")).map(
      (item) => item.textContent
    );
    await expect(items).toEqual(["Desktop", "Mobile"]);
    const legend = canvasElement.querySelector(".nimbus-chart__legend")!;
    const plot = canvasElement.querySelector(".nimbus-chart__plot")!;
    await expect(
      plot.compareDocumentPosition(legend) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  },
};

/** An `icon` in the config shows in the legend and the tooltip of a radar */
export const RadarIcons: Story = {
  render: () => (
    <Box width="600px">
      <RadarChart
        data={polarRadarRows}
        config={lateIconConfig}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        tooltipIndicator="line"
        aria-label="Visitors by month"
        isAnimationActive={false}
        data-testid="chart"
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector("[data-testid='chart']")
    ).toHaveAccessibleName("Visitors by month");
    await expect(
      within(canvasElement.querySelector("ul") as HTMLElement).getByTestId(
        "late-mobile-icon"
      )
    ).toBeInTheDocument();
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Desktop186")
    );
    await expect(
      within(tooltipText(canvasElement) as HTMLElement).getByTestId(
        "late-desktop-icon"
      )
    ).toBeInTheDocument();
  },
};

// ------------------------------------------------------------------
// Tooltip variants: stacked bars with the tooltip open on the second day
// ------------------------------------------------------------------

const lateActivityData = [
  { day: "Mon", running: 450, swimming: 300 },
  { day: "Tue", running: 380, swimming: 420 },
  { day: "Wed", running: 520, swimming: 120 },
];

const lateActivityConfig = {
  running: { label: "Running", palette: "ctviolet" },
  swimming: { label: "Swimming", palette: "orange" },
} as const;

type LateTooltipProps = ChartTooltipOptionProps & {
  config?: ChartConfig;
  valueFormatter?: (value: number) => string;
  tooltipLabelFormatter?: (label: string) => string;
};

const lateTooltipChart = (props: LateTooltipProps = {}) => (
  <Box width="600px">
    <BarChart
      data={lateActivityData}
      config={lateActivityConfig}
      xAxisKey="day"
      series={["running", "swimming"]}
      stacked
      defaultActiveIndex={1}
      aria-label="Activity per day"
      isAnimationActive={false}
      data-testid="chart"
      {...props}
    />
  </Box>
);

const lateTooltipReady = async (canvasElement: HTMLElement) => {
  await findSvg(canvasElement);
  await expect(
    canvasElement.querySelector("[data-testid='chart']")
  ).toHaveAccessibleName("Activity per day");
  await waitFor(() =>
    expect(tooltipText(canvasElement)).toHaveTextContent("Running380")
  );
  return tooltipText(canvasElement) as HTMLElement;
};

/** `defaultActiveIndex` opens the tooltip, and `showTooltipCursor={false}` draws no cursor */
export const TooltipDefault: Story = {
  render: () => lateTooltipChart({ showTooltipCursor: false }),
  play: async ({ canvasElement }) => {
    const tooltip = await lateTooltipReady(canvasElement);
    await expect(tooltip).toHaveTextContent("Tue");
    await expect(
      canvasElement.querySelector(".recharts-tooltip-cursor")
    ).toBeNull();
  },
};

/** `valueFormatter` adds the unit, and `tooltipIndicator="none"` leaves out the mark */
export const TooltipFormatter: Story = {
  render: () =>
    lateTooltipChart({
      valueFormatter: (value) => `${value} kcal`,
      tooltipIndicator: "none",
    }),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Running380 kcal")
    );
    await expect(
      tooltipText(canvasElement)!.querySelector(".nimbus-chart__legendSwatch")
    ).toBeNull();
  },
};

/** `tooltipLabelFormatter` sets the header, with a line mark */
export const TooltipLabelCustom: Story = {
  render: () =>
    lateTooltipChart({
      tooltipLabelFormatter: (label) => `${label} activities`,
      tooltipIndicator: "line",
    }),
  play: async ({ canvasElement }) => {
    const tooltip = await lateTooltipReady(canvasElement);
    await expect(
      tooltip.querySelector(".nimbus-chart__tooltipLabel")
    ).toHaveTextContent("Tue activities");
  },
};

/** No label and no mark: the rows only. A screen reader still hears the label. */
export const TooltipLabelNone: Story = {
  render: () =>
    lateTooltipChart({ showTooltipLabel: false, tooltipIndicator: "none" }),
  play: async ({ canvasElement }) => {
    const tooltip = await lateTooltipReady(canvasElement);
    await expect(
      tooltip.querySelector(".nimbus-chart__tooltipLabel")
    ).toBeNull();
    await expect(
      tooltip.querySelector(".nimbus-chart__legendSwatch")
    ).toBeNull();
    await expect(
      canvasElement.querySelector('[role="status"][aria-live="polite"]')
    ).toHaveTextContent("Tue, Running 380, Swimming 420");
  },
};

/** `tooltipIndicator="line"` */
export const TooltipIndicatorLine: Story = {
  render: () => lateTooltipChart({ tooltipIndicator: "line" }),
  play: async ({ canvasElement }) => {
    const tooltip = await lateTooltipReady(canvasElement);
    const mark = tooltip.querySelector<HTMLElement>(
      ".nimbus-chart__legendSwatch"
    )!;
    await expect(mark.getBoundingClientRect().width).toBeLessThan(
      mark.getBoundingClientRect().height
    );
  },
};

/** `tooltipIndicator="none"` */
export const TooltipIndicatorNone: Story = {
  render: () => lateTooltipChart({ tooltipIndicator: "none" }),
  play: async ({ canvasElement }) => {
    const tooltip = await lateTooltipReady(canvasElement);
    await expect(
      tooltip.querySelector(".nimbus-chart__legendSwatch")
    ).toBeNull();
  },
};

/** Icons in the config show in the tooltip, and the tooltip has no label */
export const TooltipIcons: Story = {
  render: () =>
    lateTooltipChart({
      config: {
        running: {
          label: "Running",
          palette: "ctviolet",
          icon: lateIcon("late-running-icon"),
        },
        swimming: {
          label: "Swimming",
          palette: "orange",
          icon: lateIcon("late-swimming-icon"),
        },
      },
      showTooltipLabel: false,
    }),
  play: async ({ canvasElement }) => {
    const tooltip = await lateTooltipReady(canvasElement);
    await expect(
      within(tooltip).getByTestId("late-running-icon")
    ).toBeInTheDocument();
    await expect(
      tooltip.querySelector(".nimbus-chart__tooltipLabel")
    ).toBeNull();
  },
};

/** `renderTooltipContent` with units and a total row; a screen reader still hears the default text */
export const TooltipAdvanced: Story = {
  render: () =>
    lateTooltipChart({
      renderTooltipContent: ({ items }) => (
        <div>
          {items.map((item) => (
            <div key={item.key}>
              {item.label} {item.value} kcal
            </div>
          ))}
          <div>
            Total {items.reduce((sum, item) => sum + item.value, 0)} kcal
          </div>
        </div>
      ),
    }),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Total 800 kcal")
    );
    await expect(tooltipText(canvasElement)).toHaveTextContent(
      "Running 380 kcal"
    );
    await expect(
      canvasElement.querySelector('[role="status"][aria-live="polite"]')
    ).toHaveTextContent("Tue, Running 380, Swimming 420");
  },
};
