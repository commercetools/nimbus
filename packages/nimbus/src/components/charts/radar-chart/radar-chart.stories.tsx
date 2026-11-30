import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box } from "@commercetools/nimbus";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  DarkMode,
  findSvg,
  legendRed,
  tooltipText,
  liveRegion,
} from "../chart/chart.test-utils";
import { RadarChart } from "./radar-chart";
import type { RadarChartProps } from "./radar-chart.types";

const data = [
  { skill: "Speed", alpha: 120, beta: 80 },
  { skill: "Power", alpha: 98, beta: 130 },
  { skill: "Range", alpha: 86, beta: 100 },
  { skill: "Focus", alpha: 99, beta: 60 },
  { skill: "Skill", alpha: 85, beta: 110 },
  { skill: "Luck", alpha: 65, beta: 90 },
];

const config = {
  alpha: { label: "Alpha", palette: "ctviolet" },
  beta: { label: "Beta", palette: "orange" },
} as const;

const SampleChart = (
  props: Partial<Omit<RadarChartProps, "aria-label" | "aria-labelledby">>
) => (
  <Box width="600px">
    <RadarChart
      data={data}
      config={config}
      xAxisKey="skill"
      series={["alpha", "beta"]}
      aria-label="Skills by player"
      isAnimationActive={false}
      data-testid="chart"
      {...props}
    />
  </Box>
);

// VRT: the chart paints the polar grid, spoke labels, translucent filled
// polygons with full-color outlines, the legend and the tooltip (the shared
// parts are baselined in chart.stories.tsx). Snapshotted: Base (hexagonal grid,
// two polygons, legend) and Focused (the active spoke and tooltip that Recharts
// paints for a radar). No Dark: series colors are the variables that Dark in
// BarChart and chart.stories.tsx already baseline, and the Dark story here asserts
// them in the DOM. Empty is snapshotted once, in chart.stories.tsx. Loading is a
// Skeleton, covered by its own stories. Not applicable: stacked.
const meta: Meta<typeof SampleChart> = {
  title: "Components/Charts/RadarChart",
  component: SampleChart,
};

export default meta;

type Story = StoryObj<typeof SampleChart>;

/** The filled polygons, in series order */
const polygons = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<SVGPathElement>(".recharts-radar-polygon path")
  );

/** One polygon per series, translucent fill with a full-color outline */
export const Base: Story = {
  tags: ["vrt"],
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => <SampleChart />,
  play: async ({ canvasElement, step }) => {
    await findSvg(canvasElement);

    await step("Draws one polygon per series", async () => {
      await expect(polygons(canvasElement)).toHaveLength(2);
    });

    await step("Shows the polar grid and the spoke labels", async () => {
      await expect(
        canvasElement.querySelector(".recharts-polar-grid")
      ).not.toBeNull();
      await expect(
        canvasElement.querySelectorAll(".recharts-polar-angle-axis-tick-value")
      ).toHaveLength(data.length);
    });

    await step("Has no radius axis labels", async () => {
      await expect(
        canvasElement.querySelector(".recharts-polar-radius-axis")
      ).toBeNull();
    });
  },
};

/** The fill is low-opacity, the line on top uses the full series color */
export const FillAndLine: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const [first, second] = polygons(canvasElement);
    await expect(first).toHaveAttribute(
      "fill",
      "var(--nimbus-colors-ctviolet-9)"
    );
    await expect(first).toHaveAttribute(
      "stroke",
      "var(--nimbus-colors-ctviolet-9)"
    );
    await expect(second).toHaveAttribute(
      "stroke",
      "var(--nimbus-colors-orange-9)"
    );
    await expect(first).toHaveAttribute("stroke-width", "2");
    const opacity = Number(first.getAttribute("fill-opacity"));
    await expect(opacity).toBeGreaterThan(0.1);
    await expect(opacity).toBeLessThan(0.5);
  },
};

/** `showGrid={false}` removes the polar grid */
export const NoGrid: Story = {
  render: () => <SampleChart showGrid={false} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector(".recharts-polar-grid")
    ).toBeNull();
    await expect(polygons(canvasElement)).toHaveLength(2);
  },
};

/** Series that are not in the config are skipped */
export const UnknownSeriesSkipped: Story = {
  render: () => <SampleChart series={["alpha", "gamma"]} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(polygons(canvasElement)).toHaveLength(1);
  },
};

/** Two or more series: the legend lists each with its label and color */
export const LegendForSeveral: Story = {
  render: () => <SampleChart showLegend={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const items = await canvas.findAllByRole("listitem");
    await expect(items).toHaveLength(2);
    await expect(items[0]).toHaveTextContent("Alpha");
    await expect(items[1]).toHaveTextContent("Beta");
    const swatch = canvasElement.querySelector<HTMLElement>(
      ".nimbus-chart__legendSwatch"
    )!;
    await expect(swatch.style.color).toBe("var(--nimbus-colors-ctviolet-9)");
  },
};

/** One series: no legend, unless `showLegend` is set */
export const SingleNoLegend: Story = {
  render: () => <SampleChart series={["alpha"]} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(canvasElement.querySelector("ul")).toBeNull();
  },
};

export const SingleWithLegend: Story = {
  render: () => <SampleChart series={["alpha"]} showLegend />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findAllByRole("listitem")).toHaveLength(1);
  },
};

/** The svg keeps the Recharts role and tab stop, and carries the aria-label */
export const Accessibility: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    const svg = await findSvg(canvasElement);
    await expect(svg).toHaveAttribute("role", "application");
    await expect(svg).toHaveAttribute("tabindex", "0");
    await expect(svg).toHaveAttribute("aria-label", "Skills by player");
  },
};

/** Tab reaches the chart and the tooltip shows the first item */
export const TabFocus: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    const svg = await findSvg(canvasElement);
    await userEvent.tab();
    await expect(svg).toHaveFocus();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Speed")
    );
  },
};

/** The tooltip is a live region with the label, swatch and value */
export const TooltipContent: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    const tooltip = await waitFor(() => {
      const el = tooltipText(canvasElement);
      if (!el) throw new Error("tooltip not shown yet");
      return el as HTMLElement;
    });
    await expect(tooltip).toHaveAttribute("aria-hidden", "true");
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent(/\S/)
    );
    await expect(tooltip).toHaveTextContent("Speed");
    await expect(tooltip).toHaveTextContent("Alpha");
    await expect(tooltip).toHaveTextContent("120");
    await expect(tooltip).toHaveTextContent("Beta");
    await expect(tooltip).toHaveTextContent("80");
    const swatch = tooltip.querySelector<HTMLElement>(
      ".nimbus-chart__legendSwatch"
    )!;
    await expect(swatch.style.color).toBe("var(--nimbus-colors-ctviolet-9)");
  },
};

/** ArrowRight and ArrowLeft move the active item and the tooltip text */
export const KeyboardNavigation: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Speed")
    );
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Power")
    );
    await expect(tooltipText(canvasElement)).not.toHaveTextContent("Speed");
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Speed")
    );
  },
};

/** Enter hides the tooltip and shows it again */
export const EnterTogglesTooltip: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() => expect(tooltipText(canvasElement)).not.toBeNull());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(tooltipText(canvasElement)).toBeNull());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(tooltipText(canvasElement)).not.toBeNull());
  },
};

/** `showTooltip={false}` renders no tooltip */
export const TooltipOff: Story = {
  render: () => <SampleChart showTooltip={false} />,
  play: async ({ canvasElement }) => {
    const svg = await findSvg(canvasElement);
    await userEvent.tab();
    // Positive control: the chart has focus, so a tooltip would be shown now
    await expect(svg).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    // Wait a short fixed time so a wrongly rendered tooltip would have
    // appeared. The on-case is covered by the TooltipContent story.
    await new Promise((r) => setTimeout(r, 300));
    await expect(tooltipText(canvasElement)).toBeNull();
  },
};

/** The tab stop shows the focus ring and the active item with its tooltip */
export const Focused: Story = {
  tags: ["vrt"],
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Speed")
    );
  },
};

/** `isLoading` shows the skeleton instead of the chart */
export const Loading: Story = {
  render: () => <SampleChart isLoading />,
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector<HTMLElement>(
      "[data-testid='chart']"
    )!;
    await expect(root).toHaveAttribute("aria-busy", "true");
    await expect(root.querySelector("svg.recharts-surface")).toBeNull();
    await expect(root.querySelector(".nimbus-skeleton")).not.toBeNull();
  },
};

/** Empty data shows the empty state (its pixels are snapshotted in chart.stories.tsx) */
export const Empty: Story = {
  render: () => <SampleChart data={[]} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("status")).toHaveTextContent(
      "No data to display"
    );
    await expect(
      canvasElement.querySelector("svg.recharts-surface")
    ).toBeNull();
  },
};

/** Light mode: the legend text is a dark gray */
export const Light: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findAllByRole("listitem");
    await expect(legendRed(canvasElement)).toBeLessThan(128);
  },
};

/** Dark mode: colors come from variables that switch with the color mode */
export const Dark: Story = {
  render: () => (
    <DarkMode>
      <SampleChart />
    </DarkMode>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findAllByRole("listitem")).toHaveLength(2);
    await waitFor(() => expect(legendRed(canvasElement)).toBeGreaterThan(128));
    await expect(
      polygons(canvasElement)[0].getAttribute("fill") ===
        "var(--nimbus-colors-ctviolet-9)"
    ).toBe(true);
  },
};

/** `categoryFormatter` changes the labels of the spokes */
export const CategoryFormatterChangesSpokeLabels: Story = {
  render: () => (
    <SampleChart categoryFormatter={(value) => value.toUpperCase()} />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => {
      const texts = Array.from(
        canvasElement.querySelectorAll(".recharts-polar-angle-axis-tick-value")
      ).map((text) => text.textContent ?? "");
      expect(texts.length).toBeGreaterThan(1);
      for (const text of texts) expect(text).toBe(text.toUpperCase());
    });
  },
};

/** A click on the chart reports the active data point */
export const ClickReportsActivePoint: Story = {
  args: { onDataPointClick: fn() },
  render: (args) => <SampleChart {...args} />,
  play: async ({ canvasElement, args }) => {
    const spy = args.onDataPointClick as ReturnType<typeof fn>;
    await findSvg(canvasElement);
    const wrapper = canvasElement.querySelector(".recharts-wrapper") as Element;
    // Recharts needs pointer coordinates. Move to the top spoke, a little above the center
    const box = wrapper.getBoundingClientRect();
    const coords = {
      clientX: box.left + box.width / 2,
      clientY: box.top + box.height * 0.3,
    };
    await userEvent.pointer({ target: wrapper, coords });
    await waitFor(() => expect(tooltipText(canvasElement)).not.toBeNull());
    await userEvent.pointer({ keys: "[MouseLeft]", target: wrapper, coords });
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));
    const point = spy.mock.calls[0][0] as {
      index: number;
      datum: (typeof data)[number];
    };
    await expect(data[point.index]).toBe(point.datum);
    await expect(point).not.toHaveProperty("seriesKey");
  },
};

/** `defaultActiveIndex` opens the tooltip before any interaction and announces it */
export const DefaultActiveIndex: Story = {
  render: () => <SampleChart defaultActiveIndex={1} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Power")
    );
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent("Power")
    );
  },
};
// ============================================================
// Grid, dots, fill, radius axis and custom labels
// ============================================================

const radarDots = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<SVGCircleElement>(".recharts-radar-dot"));
const gridRings = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll(
      ".recharts-polar-grid-concentric-polygon, .recharts-polar-grid-concentric-circle"
    )
  );

/** Without the new props: polygon grid, spokes, no dots, 0.3 fill, no radius axis */
export const OptionDefaults: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(polygons(canvasElement)).toHaveLength(2));
    await expect(
      canvasElement.querySelectorAll(".recharts-polar-grid-concentric-polygon")
        .length
    ).toBeGreaterThan(0);
    await expect(
      canvasElement.querySelectorAll(".recharts-polar-grid-angle line").length
    ).toBeGreaterThan(0);
    await expect(radarDots(canvasElement)).toHaveLength(0);
    await expect(polygons(canvasElement)[0].getAttribute("fill-opacity")).toBe(
      "0.3"
    );
    await expect(
      canvasElement.querySelector(".recharts-polar-radius-axis")
    ).toBeNull();
  },
};

/** `showDots` and `dotSize` draw a dot at each corner */
export const Dots: Story = {
  render: () => <SampleChart showDots dotSize={5} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(radarDots(canvasElement)).toHaveLength(12));
    await expect(radarDots(canvasElement)[0].getAttribute("r")).toBe("5");
  },
};

/** `polygonFillOpacity` sets the fill, and 0 leaves an outline */
export const PolygonFillOpacity: Story = {
  render: () => <SampleChart polygonFillOpacity={0} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(polygons(canvasElement)).toHaveLength(2));
    await expect(polygons(canvasElement)[0].getAttribute("fill-opacity")).toBe(
      "0"
    );
  },
};

/** A fill opacity outside 0 to 1 is set to the nearest limit */
export const PolygonFillOpacityIsClamped: Story = {
  render: () => <SampleChart polygonFillOpacity={4} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(polygons(canvasElement)).toHaveLength(2));
    await expect(polygons(canvasElement)[0].getAttribute("fill-opacity")).toBe(
      "1"
    );
  },
};

/** `gridShape="circle"` draws circle rings instead of polygons */
export const CircleGrid: Story = {
  render: () => <SampleChart gridShape="circle" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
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

/** `showRadialLines={false}` removes the spokes of the grid */
export const NoRadialLines: Story = {
  render: () => <SampleChart showRadialLines={false} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(polygons(canvasElement)).toHaveLength(2));
    await expect(
      canvasElement.querySelectorAll(".recharts-polar-grid-angle line")
    ).toHaveLength(0);
    await expect(gridRings(canvasElement).length).toBeGreaterThan(0);
  },
};

/** `gridFill` fills the grid with the color of the first series */
export const GridFill: Story = {
  render: () => <SampleChart gridFill />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(polygons(canvasElement)).toHaveLength(2));
    const ring = gridRings(canvasElement)[0];
    await expect(ring.getAttribute("fill")).toBe(
      "var(--nimbus-colors-ctviolet-9)"
    );
    await expect(ring.getAttribute("fill-opacity")).toBe("0.2");
  },
};

/** Without `gridFill` the grid is not filled */
export const NoGridFillByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(polygons(canvasElement)).toHaveLength(2));
    await expect(gridRings(canvasElement)[0].getAttribute("fill")).toBe("none");
  },
};

/** `gridRadii` draws rings at the given pixel radii */
export const GridRadii: Story = {
  render: () => <SampleChart gridRadii={[40, 90]} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(gridRings(canvasElement)).toHaveLength(2));
  },
};

/** `showRadiusAxis` draws value labels along a spoke, formatted */
export const RadiusAxis: Story = {
  render: () => (
    <SampleChart showRadiusAxis valueFormatter={(value) => `${value} pts`} />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-polar-radius-axis-tick-value")
          .length
      ).toBeGreaterThan(0)
    );
    for (const label of Array.from(
      canvasElement.querySelectorAll(".recharts-polar-radius-axis-tick-value")
    ))
      await expect(label.textContent).toMatch(/ pts$/);
  },
};

/** `radiusAxisAngle` moves the radius axis */
export const RadiusAxisAngle: Story = {
  render: () => (
    <>
      <SampleChart aria-label="Default angle" showRadiusAxis />
      <SampleChart
        aria-label="Other angle"
        showRadiusAxis
        radiusAxisAngle={0}
      />
    </>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-polar-radius-axis").length
      ).toBe(2)
    );
    const [first, second] = Array.from(
      canvasElement.querySelectorAll(".recharts-polar-radius-axis")
    ).map((axis) => axis.getBoundingClientRect());
    // At 0 degrees the axis runs flat to the right; at 60 it also rises
    await expect(second.height).toBeLessThan(first.height);
  },
};

/** `renderCategoryLabel` draws your label, wrapped as decorative */
export const CustomCategoryLabel: Story = {
  render: () => {
    const calls: Record<string, unknown>[] = [];
    (window as unknown as { __labelCalls: unknown[] }).__labelCalls = calls;
    return (
      <SampleChart
        renderCategoryLabel={(point) => {
          calls.push(point);
          return (
            <text
              data-testid="custom-label"
              x={point.x}
              y={point.y}
              textAnchor={point.textAnchor}
            >
              {point.value.toUpperCase()}
            </text>
          );
        }}
      />
    );
  },
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll("[data-testid='custom-label']")
      ).toHaveLength(6)
    );
    const label = canvasElement.querySelector("[data-testid='custom-label']")!;
    await expect(label.textContent).toBe("SPEED");
    const group = label.parentElement!;
    await expect(group.getAttribute("aria-hidden")).toBe("true");
    await expect(group.getAttribute("pointer-events")).toBe("none");
    // The default labels are gone
    await expect(
      canvasElement.querySelectorAll(".recharts-polar-angle-axis-tick-value")
    ).toHaveLength(0);
    const calls = (
      window as unknown as { __labelCalls: Record<string, unknown>[] }
    ).__labelCalls;
    const last = calls[calls.length - 1];
    await expect(Object.keys(last).sort()).toEqual(
      ["datum", "index", "textAnchor", "value", "x", "y"].sort()
    );
  },
};

/** The new props leave the tooltip and the live region as they are */
export const ShapeOptionsKeepTooltip: Story = {
  render: () => (
    <SampleChart showDots gridShape="circle" showRadiusAxis gridFill />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Speed")
    );
    await expect(liveRegion(canvasElement)).toHaveTextContent(
      "Speed, Alpha 120, Beta 80"
    );
  },
};
