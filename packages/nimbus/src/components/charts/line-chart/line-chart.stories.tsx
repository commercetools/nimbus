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
import { LineChart } from "./line-chart";
import type { LineChartProps } from "./line-chart.types";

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
  props: Partial<Omit<LineChartProps, "aria-label" | "aria-labelledby">>
) => (
  <Box width="600px">
    <LineChart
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

// VRT: the chart paints curves, the grid, tick text, the legend and the tooltip
// (the shared parts are baselined in chart.stories.tsx). Snapshotted: Base
// (smooth lines, grid, ticks, two-series legend), ManySeries (the dash patterns
// of more than 3 series), Focused (the active dot and tooltip that Recharts
// paints for a line chart) and Dark (colors from variables). Empty is snapshotted
// once, in chart.stories.tsx, because it is shared. Loading is a Skeleton,
// covered by its own stories. Legend rules, tooltip and keyboard behavior are DOM
// assertions, not pixels. Not applicable: stacked (LineChart has no such prop).
const meta: Meta<typeof SampleChart> = {
  title: "Components/Charts/LineChart",
  component: SampleChart,
};

export default meta;

type Story = StoryObj<typeof SampleChart>;

/** The curves of the chart, in series order */
const curves = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<SVGPathElement>("path.recharts-line-curve"));

/** One smooth curve per series, in the config colors, with a grid */
export const Base: Story = {
  tags: ["vrt"],
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => <SampleChart />,
  play: async ({ canvasElement, step }) => {
    await findSvg(canvasElement);

    await step("Draws one curve per series", async () => {
      await expect(curves(canvasElement)).toHaveLength(2);
    });

    await step("Curves use the palette CSS variables", async () => {
      const [first, second] = curves(canvasElement);
      await expect(first).toHaveAttribute(
        "stroke",
        "var(--nimbus-colors-ctviolet-9)"
      );
      await expect(second).toHaveAttribute(
        "stroke",
        "var(--nimbus-colors-orange-9)"
      );
    });

    await step("Lines are 2 px wide without dots", async () => {
      await expect(curves(canvasElement)[0]).toHaveAttribute(
        "stroke-width",
        "2"
      );
      await expect(
        canvasElement.querySelector(".recharts-line-dots")
      ).toBeNull();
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

const manyConfig = {
  a: { label: "Alpha" },
  b: { label: "Bravo" },
  c: { label: "Charlie" },
  d: { label: "Delta" },
  e: { label: "Echo" },
  f: { label: "Foxtrot" },
};
const manyData = [
  { month: "Jan", a: 10, b: 20, c: 30, d: 40, e: 50, f: 60 },
  { month: "Feb", a: 15, b: 25, c: 28, d: 45, e: 42, f: 52 },
  { month: "Mar", a: 12, b: 30, c: 35, d: 38, e: 55, f: 48 },
];

/** Up to 3 series are all solid lines */
export const ThreeSeriesSolid: Story = {
  render: () => (
    <SampleChart data={manyData} config={manyConfig} series={["a", "b", "c"]} />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const lines = curves(canvasElement);
    await expect(lines).toHaveLength(3);
    for (const line of lines) {
      await expect(line.getAttribute("stroke-dasharray") ?? "").toBe("");
    }
  },
};

/** More than 3 series: six lines have six different dash patterns, not only colors */
export const ManySeries: Story = {
  tags: ["vrt"],
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <SampleChart
      data={manyData}
      config={manyConfig}
      series={["a", "b", "c", "d", "e", "f"]}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const lines = curves(canvasElement);
    await expect(lines).toHaveLength(6);
    const patterns = lines.map((l) => l.getAttribute("stroke-dasharray") ?? "");
    await expect(new Set(patterns).size).toBe(6);
  },
};

/** Series that are not in the config are skipped */
export const UnknownSeriesSkipped: Story = {
  render: () => <SampleChart series={["desktop", "tablet"]} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(canvasElement.querySelectorAll(".recharts-line")).toHaveLength(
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

/** Escape does nothing to a tooltip that only the pointer opened: the chart is not focused */
export const EscapeIgnoredWithoutFocus: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const wrapper = canvasElement.querySelector(".recharts-wrapper") as Element;
    const box = wrapper.getBoundingClientRect();
    const coords = {
      clientX: box.left + box.width / 2,
      clientY: box.top + box.height / 2,
    };
    await userEvent.pointer({ target: wrapper, coords });
    await waitFor(() => expect(tooltipText(canvasElement)).not.toBeNull());
    // The focus is still on the page, not in the chart
    await userEvent.keyboard("{Escape}");
    await expect(tooltipText(canvasElement)).not.toBeNull();
  },
};
// ============================================================
// Shape and label options
// ============================================================

const dots = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<SVGCircleElement>(".recharts-line-dot"));
const labelTexts = (root: HTMLElement) =>
  Array.from(root.querySelectorAll(".recharts-label-list text")).map(
    (text) => text.textContent
  );
const pathData = (root: HTMLElement) => curves(root)[0].getAttribute("d") ?? "";

/** By default the line is smooth, without dots */
export const SmoothWithoutDotsByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(curves(canvasElement)).toHaveLength(2));
    await expect(pathData(canvasElement)).toContain("C");
    await expect(dots(canvasElement)).toHaveLength(0);
  },
};

/** `curve="linear"` draws straight segments */
export const LinearCurve: Story = {
  render: () => <SampleChart curve="linear" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(curves(canvasElement)).toHaveLength(2));
    await expect(pathData(canvasElement)).not.toContain("C");
    await expect(pathData(canvasElement)).toContain("L");
  },
};

/** `curve="step"` draws horizontal and vertical segments only */
export const StepCurve: Story = {
  render: () => <SampleChart curve="step" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(curves(canvasElement)).toHaveLength(2));
    const d = pathData(canvasElement);
    await expect(d).not.toContain("C");
    // A step path alternates between a horizontal and a vertical move
    const points = (d.match(/-?\d+(\.\d+)?,-?\d+(\.\d+)?/g) ?? []).map((pair) =>
      pair.split(",").map(Number)
    );
    const diagonal = points
      .slice(1)
      .filter(([x, y], i) => x !== points[i][0] && y !== points[i][1]);
    await expect(diagonal).toHaveLength(0);
  },
};

/** `showDots` draws a dot at each point, and `dotSize` sets its radius */
export const Dots: Story = {
  render: () => <SampleChart showDots dotSize={6} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(dots(canvasElement)).toHaveLength(8));
    await expect(dots(canvasElement)[0].getAttribute("r")).toBe("6");
  },
};

/** A link inside a custom mark is not a tab stop: the mark is decorative */
export const CustomDotLinkIsNotFocusable: Story = {
  render: () => (
    <SampleChart
      series={["desktop"]}
      renderDot={(point) => (
        <a href="#dot">
          <circle cx={point.x} cy={point.y} r={4} fill={point.color} />
        </a>
      )}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(canvasElement.querySelectorAll("a[href='#dot']").length).toBe(4)
    );
    for (let i = 0; i < 4; i++) await userEvent.tab();
    await expect(
      (document.activeElement as Element | null)?.closest("a[href='#dot']")
    ).toBeNull();
  },
};

/** `renderDot` draws your own mark, wrapped as decorative */
export const CustomDot: Story = {
  render: () => {
    const calls: unknown[] = [];
    return (
      <SampleChart
        series={["desktop"]}
        renderDot={(point) => {
          calls.push(point);
          (window as unknown as { __dotCalls: unknown[] }).__dotCalls = calls;
          return (
            <rect
              data-testid="custom-dot"
              x={point.x - 4}
              y={point.y - 4}
              width={8}
              height={8}
              fill={point.color}
            />
          );
        }}
      />
    );
  },
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll("[data-testid='custom-dot']")
      ).toHaveLength(4)
    );
    const mark = canvasElement.querySelector("[data-testid='custom-dot']")!;
    const group = mark.parentElement!;
    await expect(group.getAttribute("aria-hidden")).toBe("true");
    await expect(group.getAttribute("pointer-events")).toBe("none");
    await expect(group.getAttribute("focusable")).toBe("false");
    const calls = (
      window as unknown as { __dotCalls: Record<string, unknown>[] }
    ).__dotCalls;
    const last = calls[calls.length - 1];
    await expect(Object.keys(last).sort()).toEqual(
      ["color", "datum", "index", "seriesKey", "x", "y"].sort()
    );
    await expect(last.seriesKey).toBe("desktop");
    await expect(last.color).toBe("var(--nimbus-colors-ctviolet-9)");
    await expect((last.datum as { month: string }).month).toBeTruthy();
  },
};

const gapData = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: null, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 73, mobile: 190 },
];

/** A missing value leaves a gap by default */
export const GapAtMissingValue: Story = {
  render: () => <SampleChart data={gapData as never} series={["desktop"]} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(curves(canvasElement)).toHaveLength(1));
    await expect((pathData(canvasElement).match(/M/g) ?? []).length).toBe(2);
  },
};

/** `connectNulls` joins the line across the gap */
export const ConnectNulls: Story = {
  render: () => (
    <SampleChart data={gapData as never} series={["desktop"]} connectNulls />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(curves(canvasElement)).toHaveLength(1));
    await expect((pathData(canvasElement).match(/M/g) ?? []).length).toBe(1);
  },
};

/** `showValueLabels` writes the formatted value at each point */
export const ValueLabels: Story = {
  render: () => (
    <SampleChart showValueLabels valueFormatter={(value) => `$${value}`} />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(labelTexts(canvasElement)).toHaveLength(8));
    await expect(labelTexts(canvasElement)).toContain("$186");
  },
};

/** With both label types, the labels above the highest point stay inside the chart */
export const BothLabelsStayInsideChart: Story = {
  render: () => (
    <SampleChart series={["desktop"]} showValueLabels showCategoryLabels />
  ),
  play: async ({ canvasElement }) => {
    const svg = await findSvg(canvasElement);
    await waitFor(() => expect(labelTexts(canvasElement)).toHaveLength(8));
    const top = svg.getBoundingClientRect().top;
    for (const label of Array.from(
      canvasElement.querySelectorAll(".recharts-label-list text")
    )) {
      await expect(label.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        top
      );
    }
  },
};

/** `categoryFormatter` also formats the category names written at the points */
export const CategoryLabelsUseFormatter: Story = {
  render: () => (
    <SampleChart
      series={["desktop"]}
      showCategoryLabels
      categoryFormatter={(value) => value.toUpperCase()}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(labelTexts(canvasElement)).toHaveLength(4));
    await expect(labelTexts(canvasElement)).toEqual([
      "JAN",
      "FEB",
      "MAR",
      "APR",
    ]);
  },
};

/** `showCategoryLabels` writes the category name at each point */
export const CategoryLabels: Story = {
  render: () => <SampleChart series={["desktop"]} showCategoryLabels />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(labelTexts(canvasElement)).toHaveLength(4));
    await expect(labelTexts(canvasElement)).toEqual([
      "Jan",
      "Feb",
      "Mar",
      "Apr",
    ]);
  },
};

/** Without the label props no label is drawn */
export const NoLabelsByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(curves(canvasElement)).toHaveLength(2));
    await expect(labelTexts(canvasElement)).toHaveLength(0);
  },
};

/** The new props leave the tooltip and the live region as they are */
export const ShapeOptionsKeepTooltip: Story = {
  render: () => <SampleChart curve="step" showDots showValueLabels />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
    );
    await expect(liveRegion(canvasElement)).toHaveTextContent(
      "Jan, Desktop 186, Mobile 80"
    );
  },
};
