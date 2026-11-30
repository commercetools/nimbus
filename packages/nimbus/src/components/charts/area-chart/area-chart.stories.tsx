import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box } from "@commercetools/nimbus";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  DarkMode,
  findSvg,
  legendRed,
  tooltipText,
  xAxisLabels,
  liveRegion,
  yAxisLabels,
  xAxisFill,
} from "../chart/chart.test-utils";
import { AreaChart } from "./area-chart";
import type { AreaChartProps } from "./area-chart.types";

const data = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 73, mobile: 190 },
];

const config = {
  desktop: { label: "Desktop", palette: "ctviolet" },
  mobile: { label: "Mobile", palette: "orange" },
} as const;

const SampleChart = (
  props: Partial<Omit<AreaChartProps, "aria-label" | "aria-labelledby">>
) => (
  <Box width="600px">
    <AreaChart
      data={data}
      config={config}
      xAxisKey="month"
      series={["desktop", "mobile"]}
      aria-label="Visitors per month"
      isAnimationActive={false}
      data-testid="chart"
      {...props}
    />
  </Box>
);

// VRT: the chart paints gradient fills, curves, the grid, tick text, the legend
// and the tooltip (the shared parts are baselined in chart.stories.tsx).
// Snapshotted: Base (gradient fill under a full-color line, grid, ticks,
// two-series legend), Stacked (stackId layout), Focused (the active dot and
// tooltip that Recharts paints for an area chart) and Dark (colors from variables).
// Empty is snapshotted once, in chart.stories.tsx, because it is shared. Loading
// is a Skeleton, covered by its own stories. Legend rules, tooltip and keyboard
// behavior are DOM assertions, not pixels.
const meta: Meta<typeof SampleChart> = {
  title: "Components/Charts/AreaChart",
  component: SampleChart,
};

export default meta;

type Story = StoryObj<typeof SampleChart>;

/** The filled area and the line on top, per series, in series order */
const areaPaths = (root: HTMLElement, kind: "area" | "curve") =>
  Array.from(
    root.querySelectorAll<SVGPathElement>(`path.recharts-area-${kind}`)
  );

/** Top (offset 0) and bottom (offset 1) stop of a gradient */
const gradientStops = (root: HTMLElement, fill: string) => {
  const id = /url\(["']?#([^"')]+)["']?\)/.exec(fill)?.[1];
  const gradient = id
    ? root.querySelector(`linearGradient[id="${CSS.escape(id)}"]`)
    : null;
  const stops = Array.from(gradient?.querySelectorAll("stop") ?? []);
  return { gradient, stops };
};

/** One smooth area per series, in the config colors, with a grid */
export const Base: Story = {
  tags: ["vrt"],
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => <SampleChart />,
  play: async ({ canvasElement, step }) => {
    await findSvg(canvasElement);

    await step("Draws one area and one line per series", async () => {
      await expect(areaPaths(canvasElement, "area")).toHaveLength(2);
      await expect(areaPaths(canvasElement, "curve")).toHaveLength(2);
    });

    await step("Lines use the full palette colors", async () => {
      const [first, second] = areaPaths(canvasElement, "curve");
      await expect(first).toHaveAttribute(
        "stroke",
        "var(--nimbus-colors-ctviolet-9)"
      );
      await expect(second).toHaveAttribute(
        "stroke",
        "var(--nimbus-colors-orange-9)"
      );
    });

    await step("Shows horizontal grid lines only", async () => {
      await expect(
        canvasElement.querySelectorAll(
          ".recharts-cartesian-grid-horizontal line"
        ).length
      ).toBeGreaterThan(0);
      await expect(
        canvasElement.querySelector(".recharts-cartesian-grid-vertical line")
      ).toBeNull();
    });

    await step("Has an x axis and no y axis", async () => {
      await expect(
        canvasElement.querySelector(".recharts-xAxis")
      ).not.toBeNull();
      await expect(canvasElement.querySelector(".recharts-yAxis")).toBeNull();
    });
  },
};

/** `showGrid={false}` removes the grid lines */
export const NoGrid: Story = {
  render: () => <SampleChart showGrid={false} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelector(".recharts-cartesian-grid")
    ).toBeNull();
  },
};

/** The fill is a vertical gradient: series color at the top, nearly transparent at the bottom */
export const GradientFill: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const areas = areaPaths(canvasElement, "area");
    await expect(areas).toHaveLength(2);
    const ids = new Set<string>();
    for (const [index, area] of areas.entries()) {
      const fill = area.getAttribute("fill") ?? "";
      await expect(fill).toMatch(/^url\(/);
      const { gradient, stops } = gradientStops(canvasElement, fill);
      await expect(gradient).not.toBeNull();
      await expect(gradient).toHaveAttribute("x1", "0");
      await expect(gradient).toHaveAttribute("x2", "0");
      await expect(gradient).toHaveAttribute("y1", "0");
      await expect(gradient).toHaveAttribute("y2", "1");
      await expect(stops).toHaveLength(2);
      const color = index === 0 ? "ctviolet" : "orange";
      const [top, bottom] = stops;
      await expect(top.getAttribute("offset")).toBe("5%");
      await expect(top.getAttribute("stop-color")).toBe(
        `var(--nimbus-colors-${color}-9)`
      );
      await expect(Number(top.getAttribute("stop-opacity"))).toBeGreaterThan(
        0.7
      );
      await expect(Number(bottom.getAttribute("stop-opacity"))).toBeLessThan(
        0.2
      );
      ids.add(gradient!.id);
    }
    // Each series has its own gradient
    await expect(ids.size).toBe(2);
  },
};

/** The line on top of the gradient uses the full series color */
export const FullColorLine: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    for (const line of areaPaths(canvasElement, "curve")) {
      await expect(line.getAttribute("stroke")).toMatch(
        /^var\(--nimbus-colors-\w+-9\)$/
      );
      await expect(line).toHaveAttribute("stroke-width", "2");
      await expect(line.getAttribute("fill")).toBe("none");
    }
  },
};

/** Without `stacked`, the areas start at the baseline and overlap */
export const NotStacked: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const [a, b] = areaPaths(canvasElement, "area").map((p) =>
      p.getBoundingClientRect()
    );
    await expect(Math.abs(a.bottom - b.bottom)).toBeLessThan(1);
  },
};

/** `stacked` puts the second area on top of the first one */
export const Stacked: Story = {
  tags: ["vrt"],
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => <SampleChart stacked />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const [a, b] = areaPaths(canvasElement, "area").map((p) =>
      p.getBoundingClientRect()
    );
    // The second area sits above the first: its bottom edge is higher
    await expect(b.bottom).toBeLessThan(a.bottom - 10);
  },
};

/** Series that are not in the config are skipped */
export const UnknownSeriesSkipped: Story = {
  render: () => <SampleChart series={["desktop", "tablet"]} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(canvasElement.querySelectorAll(".recharts-area")).toHaveLength(
      1
    );
  },
};

/** Two series: the legend lists each series with its label and color */
export const LegendForTwoSeries: Story = {
  render: () => <SampleChart showLegend={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const items = await canvas.findAllByRole("listitem");
    await expect(items).toHaveLength(2);
    await expect(items[0]).toHaveTextContent("Desktop");
    await expect(items[1]).toHaveTextContent("Mobile");
    const swatch = canvasElement.querySelector<HTMLElement>(
      ".nimbus-chart__legendSwatch"
    )!;
    await expect(swatch.style.color).toBe("var(--nimbus-colors-ctviolet-9)");
  },
};

/** One series: no legend, unless `showLegend` is set */
export const SingleSeries: Story = {
  render: () => <SampleChart series={["desktop"]} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(canvasElement.querySelector("ul")).toBeNull();
  },
};

export const SingleSeriesWithLegend: Story = {
  render: () => <SampleChart series={["desktop"]} showLegend />,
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
    await expect(svg).toHaveAttribute("aria-label", "Visitors per month");
  },
};

/** Tab reaches the chart and the tooltip shows the first data point */
export const TabFocus: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    const svg = await findSvg(canvasElement);
    await userEvent.tab();
    await expect(svg).toHaveFocus();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
    );
  },
};

/** The tooltip is a live region with label, swatch and value per series */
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
    await expect(tooltip).toHaveTextContent("Jan");
    await expect(tooltip).toHaveTextContent("Desktop");
    await expect(tooltip).toHaveTextContent("186");
    await expect(tooltip).toHaveTextContent("Mobile");
    await expect(tooltip).toHaveTextContent("80");
    const swatch = tooltip.querySelector<HTMLElement>(
      ".nimbus-chart__legendSwatch"
    )!;
    await expect(swatch.style.color).toBe("var(--nimbus-colors-ctviolet-9)");
  },
};

/** ArrowRight and ArrowLeft move the active point and the tooltip text */
export const KeyboardNavigation: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
    );
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Feb")
    );
    await expect(tooltipText(canvasElement)).toHaveTextContent("305");
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
    );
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

/** The tab stop shows the focus ring and the active point with its tooltip */
export const Focused: Story = {
  tags: ["vrt"],
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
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
  tags: ["vrt"],
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <DarkMode>
      <SampleChart />
    </DarkMode>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findAllByRole("listitem")).toHaveLength(2);
    await waitFor(() => expect(legendRed(canvasElement)).toBeGreaterThan(128));
  },
};

/** Every x axis label is drawn, and none is cut off at the chart edge */
export const AllXLabelsVisible: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => {
      expect(xAxisLabels(canvasElement).labels.map((l) => l.text)).toEqual([
        "Jan",
        "Feb",
        "Mar",
        "Apr",
      ]);
    });
    const { svgLeft, svgRight, labels } = xAxisLabels(canvasElement);
    for (const label of labels) {
      await expect(label.left).toBeGreaterThanOrEqual(svgLeft);
      await expect(label.right).toBeLessThanOrEqual(svgRight);
    }
  },
};

const longLabelData = ["September", "October", "November", "December"].map(
  (month, index) => ({
    month,
    desktop: 100 + index * 40,
    mobile: 80 + index * 10,
  })
);

/** Long first and last x labels are drawn in full, inside the chart */
export const LongXLabelsVisible: Story = {
  render: () => <SampleChart data={longLabelData} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => {
      expect(xAxisLabels(canvasElement).labels.map((l) => l.text)).toEqual([
        "September",
        "October",
        "November",
        "December",
      ]);
    });
    const { svgLeft, svgRight, labels } = xAxisLabels(canvasElement);
    for (const label of labels) {
      await expect(label.left).toBeGreaterThanOrEqual(svgLeft);
      await expect(label.right).toBeLessThanOrEqual(svgRight);
    }
  },
};

const dailyData = Array.from({ length: 30 }, (_, index) => ({
  month: `2024-06-${String(index + 1).padStart(2, "0")}`,
  desktop: 100 + ((index * 37) % 90),
  mobile: 60 + ((index * 23) % 70),
}));

/** With many labels the first and last stay inside the chart, and none overlap */
export const ManyXLabels: Story = {
  render: () => <SampleChart data={dailyData} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(xAxisLabels(canvasElement).labels.length).toBeGreaterThan(2)
    );
    const { svgLeft, svgRight, labels } = xAxisLabels(canvasElement);
    await expect(labels[0].text).toBe("2024-06-01");
    await expect(labels[labels.length - 1].text).toBe("2024-06-30");
    await expect(labels[0].left).toBeGreaterThanOrEqual(svgLeft);
    await expect(labels[labels.length - 1].right).toBeLessThanOrEqual(svgRight);
    // Labels are in x order, so each one must start after the previous ends
    for (let i = 1; i < labels.length; i++) {
      await expect(labels[i].left).toBeGreaterThanOrEqual(labels[i - 1].right);
    }
  },
};

/** The Y axis is off by default: no Y axis is drawn */
export const YAxisOffByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(canvasElement.querySelector(".recharts-yAxis")).toBeNull();
  },
};

/** `showYAxis` draws value labels in the tick text color, none cut off at the left edge */
export const WithYAxis: Story = {
  render: () => <SampleChart showYAxis />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(yAxisLabels(canvasElement).texts.length).toBeGreaterThan(1)
    );
    const { svgLeft, lefts, fills } = yAxisLabels(canvasElement);
    for (const left of lefts)
      await expect(left).toBeGreaterThanOrEqual(svgLeft);
    // Same token as the X axis labels (fg.subtle, 4.5:1 in both modes)
    for (const fill of fills) await expect(fill).toBe(xAxisFill(canvasElement));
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
    // Recharts needs pointer coordinates, so move to the center of the chart
    const box = wrapper.getBoundingClientRect();
    const coords = {
      clientX: box.left + box.width / 2,
      clientY: box.top + box.height / 2,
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
// ============================================================
// Shape and fill options
// ============================================================

const pathData = (root: HTMLElement, kind: "area" | "curve", index = 0) =>
  areaPaths(root, kind)[index].getAttribute("d") ?? "";

/** `curve="linear"` draws straight segments */
export const LinearCurve: Story = {
  render: () => <SampleChart curve="linear" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(areaPaths(canvasElement, "curve")).toHaveLength(2)
    );
    await expect(pathData(canvasElement, "curve")).not.toContain("C");
  },
};

/** By default the curve is smooth */
export const SmoothByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(areaPaths(canvasElement, "curve")).toHaveLength(2)
    );
    await expect(pathData(canvasElement, "curve")).toContain("C");
  },
};

/** `curve="step"` draws horizontal and vertical segments only */
export const StepCurve: Story = {
  render: () => <SampleChart curve="step" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(areaPaths(canvasElement, "curve")).toHaveLength(2)
    );
    const d = pathData(canvasElement, "curve");
    await expect(d).not.toContain("C");
    const points = (d.match(/-?\d+(\.\d+)?,-?\d+(\.\d+)?/g) ?? []).map((pair) =>
      pair.split(",").map(Number)
    );
    const diagonal = points
      .slice(1)
      .filter(([x, y], i) => x !== points[i][0] && y !== points[i][1]);
    await expect(diagonal).toHaveLength(0);
  },
};

/** `areaFill="solid"` uses one flat, lighter color instead of the gradient */
export const SolidFill: Story = {
  render: () => <SampleChart areaFill="solid" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(areaPaths(canvasElement, "area")).toHaveLength(2)
    );
    const area = areaPaths(canvasElement, "area")[0];
    await expect(area.getAttribute("fill")).toBe(
      "var(--nimbus-colors-ctviolet-9)"
    );
    await expect(area.getAttribute("fill-opacity")).toBe("0.4");
    await expect(canvasElement.querySelectorAll("linearGradient")).toHaveLength(
      0
    );
  },
};

/** The default fill is the gradient */
export const GradientFillByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(areaPaths(canvasElement, "area")).toHaveLength(2)
    );
    await expect(
      areaPaths(canvasElement, "area")[0].getAttribute("fill")
    ).toMatch(/^url\(#/);
  },
};

const gapData = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: null, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 73, mobile: 190 },
];

/** A missing value leaves a gap by default, `connectNulls` joins the area */
export const ConnectNulls: Story = {
  render: () => (
    <>
      <SampleChart data={gapData as never} series={["desktop"]} />
      <SampleChart
        data={gapData as never}
        series={["desktop"]}
        connectNulls
        aria-label="Connected"
      />
    </>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll("path.recharts-area-curve")
      ).toHaveLength(2)
    );
    const [gap, joined] = Array.from(
      canvasElement.querySelectorAll("path.recharts-area-curve")
    ).map((path) => (path.getAttribute("d")?.match(/M/g) ?? []).length);
    await expect(gap).toBe(2);
    await expect(joined).toBe(1);
  },
};

/** `stacked="percent"`: each category fills the full height */
export const PercentStacking: Story = {
  render: () => <SampleChart stacked="percent" showYAxis />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(areaPaths(canvasElement, "curve")).toHaveLength(2)
    );
    // The line of the top series runs along the top grid line
    const gridTop = Math.min(
      ...Array.from(
        canvasElement.querySelectorAll(
          ".recharts-cartesian-grid-horizontal line"
        )
      ).map((line) => line.getBoundingClientRect().top)
    );
    const topLine = areaPaths(
      canvasElement,
      "curve"
    )[1].getBoundingClientRect();
    await expect(Math.abs(topLine.top - gridTop)).toBeLessThan(2);
    // The Y axis shows percents
    const labels = Array.from(
      canvasElement.querySelectorAll(".recharts-yAxis-tick-labels text")
    ).map((text) => text.textContent);
    await expect(labels).toContain("100%");
    await expect(labels).toContain("0%");
  },
};

/** With percent stacking the tooltip still shows the real values */
export const PercentStackingTooltipShowsValues: Story = {
  render: () => <SampleChart stacked="percent" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Desktop186")
    );
    await expect(liveRegion(canvasElement)).toHaveTextContent(
      "Jan, Desktop 186, Mobile 80"
    );
  },
};

/** `stacked={true}` still adds up the real values */
export const AbsoluteStackingUnchanged: Story = {
  render: () => <SampleChart stacked showYAxis />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-yAxis-tick-labels text")
          .length
      ).toBeGreaterThan(0)
    );
    const labels = Array.from(
      canvasElement.querySelectorAll(".recharts-yAxis-tick-labels text")
    ).map((text) => text.textContent);
    await expect(labels.join(" ")).not.toContain("%");
  },
};
