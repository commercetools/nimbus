import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Box } from "@commercetools/nimbus";
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test";
import {
  DarkMode,
  findSvg,
  legendRed,
  tooltipText,
  liveRegion,
} from "../chart/chart.test-utils";
import { PieChart } from "./pie-chart";
import type { PieChartProps } from "./pie-chart.types";

const data = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
  { browser: "firefox", visitors: 187 },
];

const config = {
  chrome: { label: "Chrome", palette: "ctviolet" },
  safari: { label: "Safari", palette: "orange" },
  firefox: { label: "Firefox", palette: "teal" },
} as const;

const SampleChart = (
  props: Partial<Omit<PieChartProps, "aria-label" | "aria-labelledby">>
) => (
  <Box width="600px">
    <PieChart
      data={data}
      config={config}
      nameKey="browser"
      valueKey="visitors"
      aria-label="Visitors by browser"
      isAnimationActive={false}
      data-testid="chart"
      {...props}
    />
  </Box>
);

// VRT: the chart paints slices with a 2 px stroke in the bg color, the legend and
// the tooltip (the shared parts are baselined in chart.stories.tsx).
// Snapshotted: Base (three slices with separators, three-item legend) and
// Focused (the active slice and tooltip that Recharts paints for a pie). No Dark:
// slice colors are the same variables that Dark in BarChart and chart.stories.tsx
// already baseline, and the Dark story here asserts them in the DOM. Empty is
// snapshotted once, in chart.stories.tsx. Loading is a Skeleton, covered by its
// own stories. Legend rules, tooltip and keyboard behavior are DOM assertions.
const meta: Meta<typeof SampleChart> = {
  title: "Components/Charts/PieChart",
  component: SampleChart,
};

export default meta;

type Story = StoryObj<typeof SampleChart>;

/** The slices of the pie, in data order */
const slices = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<SVGPathElement>(".recharts-pie-sector path")
  );

/** One slice per category, in the config colors */
export const Base: Story = {
  tags: ["vrt"],
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => <SampleChart />,
  play: async ({ canvasElement, step }) => {
    await findSvg(canvasElement);

    await step("Draws one slice per data row", async () => {
      await expect(slices(canvasElement)).toHaveLength(data.length);
    });

    await step(
      "Slices use the palette CSS variables of their category",
      async () => {
        const fills = slices(canvasElement).map((s) => s.getAttribute("fill"));
        await expect(fills).toEqual([
          "var(--nimbus-colors-ctviolet-9)",
          "var(--nimbus-colors-orange-9)",
          "var(--nimbus-colors-teal-9)",
        ]);
      }
    );
  },
};

/** Entries without a palette get the default order at their position */
export const DefaultPaletteOrder: Story = {
  render: () => (
    <SampleChart
      config={{
        chrome: { label: "Chrome" },
        safari: { label: "Safari" },
        firefox: { label: "Firefox" },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const fills = slices(canvasElement).map((s) => s.getAttribute("fill"));
    await expect(fills).toEqual([
      "var(--nimbus-colors-ctviolet-9)",
      "var(--nimbus-colors-orange-9)",
      "var(--nimbus-colors-teal-9)",
    ]);
  },
};

/** Adjacent slices are separated by a 2 px stroke in the bg color */
export const SliceStroke: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const all = slices(canvasElement);
    await expect(all).toHaveLength(data.length);
    for (const slice of all) {
      await expect(slice).toHaveAttribute("stroke", "var(--nimbus-colors-bg)");
      await expect(slice).toHaveAttribute("stroke-width", "2");
      // Proves var() works as an SVG presentation attribute: light-mode bg
      await expect(getComputedStyle(slice).stroke).toBe("rgb(255, 255, 255)");
    }
  },
};

/** Radii of the arcs in a slice path: one arc for a full slice, two for a donut slice (outer, then inner) */
const arcRadii = (slice: SVGPathElement) =>
  Array.from(slice.getAttribute("d")!.matchAll(/A\s*([\d.]+)/g), (match) =>
    Number(match[1])
  );

/** `innerRadius` draws a hole: each slice has an inner arc inside its outer arc, and keeps the 2 px bg stroke */
export const Donut: Story = {
  render: () => <SampleChart innerRadius={60} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await findSvg(canvasElement);
    const all = slices(canvasElement);
    await expect(all).toHaveLength(data.length);
    for (const slice of all) {
      await expect(arcRadii(slice)).toHaveLength(2);
      const [outer, inner] = arcRadii(slice);
      await expect(inner).toBeGreaterThan(0);
      await expect(inner).toBeLessThan(outer);
      // innerRadius={60} is 60% of the outer radius
      await expect(inner / outer).toBeCloseTo(0.6, 1);
      await expect(slice).toHaveAttribute("stroke", "var(--nimbus-colors-bg)");
      await expect(slice).toHaveAttribute("stroke-width", "2");
    }
    await expect(await canvas.findAllByRole("listitem")).toHaveLength(3);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome")
    );
    await expect(tooltipText(canvasElement)).toHaveTextContent("275");
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Safari")
    );
  },
};

/** Without `innerRadius` each slice is a full pie slice: one arc, drawn to the center */
export const FullPieByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const all = slices(canvasElement);
    await expect(all).toHaveLength(data.length);
    for (const slice of all) {
      await expect(arcRadii(slice)).toHaveLength(1);
      await expect(slice.getAttribute("d")!.trim().endsWith("Z")).toBe(true);
    }
  },
};

/** `innerRadius` above 95 is set to 95: the hole matches a chart at 95 and stays inside the outer arc */
export const InnerRadiusClamped: Story = {
  render: () => (
    <>
      <SampleChart data-testid="clamped" innerRadius={200} />
      <SampleChart data-testid="at-max" innerRadius={95} />
    </>
  ),
  play: async ({ canvasElement }) => {
    const clamped = canvasElement.querySelector<HTMLElement>(
      "[data-testid='clamped']"
    )!;
    const atMax = canvasElement.querySelector<HTMLElement>(
      "[data-testid='at-max']"
    )!;
    await findSvg(clamped);
    await findSvg(atMax);
    const clampedSlices = slices(clamped);
    await expect(clampedSlices).toHaveLength(data.length);
    await expect(clampedSlices.map((s) => s.getAttribute("d"))).toEqual(
      slices(atMax).map((s) => s.getAttribute("d"))
    );
    for (const slice of clampedSlices) {
      const [outer, inner] = arcRadii(slice);
      await expect(inner).toBeGreaterThan(0);
      await expect(inner).toBeLessThan(outer);
    }
  },
};

/** With several rings and a large `innerRadius`, each ring is still drawn */
export const RingsKeepThicknessAtLargeInnerRadius: Story = {
  render: () => (
    <SampleChart
      data={[
        { browser: "chrome", a: 275, b: 50, c: 30, d: 10 },
        { browser: "safari", a: 200, b: 70, c: 40, d: 20 },
        { browser: "firefox", a: 187, b: 20, c: 50, d: 30 },
      ]}
      valueKey={["a", "b", "c", "d"]}
      innerRadius={95}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    // 3 categories in 4 rings
    await waitFor(() => expect(slices(canvasElement)).toHaveLength(12));
    for (const slice of slices(canvasElement)) {
      const [outer, inner] = arcRadii(slice);
      await expect(outer).toBeGreaterThan(inner);
    }
  },
};

/** Colors, in data order, of the drawn marks */
const fillsOf = (root: HTMLElement) =>
  slices(root).map((el) => el.getAttribute("fill"));

/** A category that is not in the config is skipped, the others keep their colors */
export const UnknownCategorySkipped: Story = {
  render: () => (
    <SampleChart
      data={[
        { browser: "chrome", visitors: 275 },
        { browser: "edge", visitors: 90 },
        { browser: "safari", visitors: 200 },
        { browser: "firefox", visitors: 187 },
      ]}
      showLegend={false}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const items = await canvas.findAllByRole("listitem");
    await findSvg(canvasElement);
    // 4 rows, 3 known categories: the unknown one is not drawn
    await expect(slices(canvasElement)).toHaveLength(3);
    await expect(fillsOf(canvasElement)).toEqual([
      "var(--nimbus-colors-ctviolet-9)",
      "var(--nimbus-colors-orange-9)",
      "var(--nimbus-colors-teal-9)",
    ]);
    await expect(items.map((i) => i.textContent)).toEqual([
      "Chrome",
      "Safari",
      "Firefox",
    ]);
  },
};

/** Color follows the config entry of the category name, not the config order */
export const ConfigOrderDiffersFromData: Story = {
  render: () => (
    <SampleChart
      config={{
        firefox: { label: "Firefox", palette: "teal" },
        safari: { label: "Safari", palette: "orange" },
        chrome: { label: "Chrome", palette: "ctviolet" },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    // Data order is chrome, safari, firefox
    await expect(fillsOf(canvasElement)).toEqual([
      "var(--nimbus-colors-ctviolet-9)",
      "var(--nimbus-colors-orange-9)",
      "var(--nimbus-colors-teal-9)",
    ]);
  },
};

let consoleErrorSpy: ReturnType<typeof spyOn>;

/** Two rows with the same category are both drawn, listed once, with no duplicate-key error */
export const DuplicateCategory: Story = {
  beforeEach: () => {
    consoleErrorSpy = spyOn(console, "error");
    return () => consoleErrorSpy.mockRestore();
  },
  render: () => (
    <SampleChart
      showLegend={false}
      data={[
        { browser: "chrome", visitors: 275 },
        { browser: "chrome", visitors: 100 },
        { browser: "safari", visitors: 200 },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const items = await canvas.findAllByRole("listitem");
    await findSvg(canvasElement);
    await expect(slices(canvasElement)).toHaveLength(3);
    await expect(fillsOf(canvasElement).slice(0, 2)).toEqual([
      "var(--nimbus-colors-ctviolet-9)",
      "var(--nimbus-colors-ctviolet-9)",
    ]);
    await expect(items.map((i) => i.textContent)).toEqual(["Chrome", "Safari"]);
    const messages = consoleErrorSpy.mock.calls.map((call) => String(call[0]));
    await expect(messages.filter((m) => m.includes("same key"))).toEqual([]);
  },
};

/** Two or more categories: the legend lists each with its label and color */
export const LegendForSeveral: Story = {
  render: () => <SampleChart showLegend={false} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const items = await canvas.findAllByRole("listitem");
    await expect(items).toHaveLength(3);
    await expect(items[0]).toHaveTextContent("Chrome");
    await expect(items[1]).toHaveTextContent("Safari");
    const swatch = canvasElement.querySelector<HTMLElement>(
      ".nimbus-chart__legendSwatch"
    )!;
    await expect(swatch.style.color).toBe("var(--nimbus-colors-ctviolet-9)");
  },
};

/** One category: no legend, unless `showLegend` is set */
export const SingleNoLegend: Story = {
  render: () => <SampleChart data={[data[0]]} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(canvasElement.querySelector("ul")).toBeNull();
  },
};

export const SingleWithLegend: Story = {
  render: () => <SampleChart data={[data[0]]} showLegend />,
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
    await expect(svg).toHaveAttribute("aria-label", "Visitors by browser");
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
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome")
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
    await expect(tooltip).toHaveTextContent("Chrome");
    await expect(tooltip).toHaveTextContent("275");
    await expect(tooltip).not.toHaveTextContent("Safari");
    const swatch = tooltip.querySelector<HTMLElement>(
      ".nimbus-chart__legendSwatch"
    )!;
    await expect(swatch.style.color).toBe("var(--nimbus-colors-ctviolet-9)");
  },
};

/** The tooltip shows the category, even when `config` has a key equal to `valueKey` */
export const TooltipWithValueKeyInConfig: Story = {
  render: () => (
    <SampleChart
      config={{
        visitors: { label: "Visitors" },
        chrome: { label: "Chrome", palette: "ctviolet" },
        safari: { label: "Safari", palette: "orange" },
        firefox: { label: "Firefox", palette: "teal" },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome")
    );
    await expect(tooltipText(canvasElement)).not.toHaveTextContent("Visitors");
    await expect(tooltipText(canvasElement)).toHaveTextContent("275");
  },
};

/** ArrowRight and ArrowLeft move the active item and the tooltip text */
export const KeyboardNavigation: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome")
    );
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Safari")
    );
    await expect(tooltipText(canvasElement)).not.toHaveTextContent("Chrome");
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome")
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
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome")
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
    await expect(await canvas.findAllByRole("listitem")).toHaveLength(3);
    await waitFor(() => expect(legendRed(canvasElement)).toBeGreaterThan(128));
  },
};

/** `valueFormatter` formats the tooltip and the live region text */
export const ValueFormatterInTooltip: Story = {
  render: () => <SampleChart valueFormatter={(value) => `${value} visits`} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent(" visits")
    );
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent(" visits")
    );
  },
};

/** A click on a slice reports its row, its index and its category */
export const ClickOnSliceReportsCategory: Story = {
  args: { onDataPointClick: fn() },
  render: (args) => <SampleChart {...args} />,
  play: async ({ canvasElement, args }) => {
    const spy = args.onDataPointClick as ReturnType<typeof fn>;
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-pie-sector").length
      ).toBeGreaterThan(1)
    );
    await userEvent.click(
      canvasElement.querySelectorAll(".recharts-pie-sector")[1] as Element
    );
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));
    const point = spy.mock.calls[0][0] as {
      index: number;
      datum: (typeof data)[number];
      seriesKey: string;
    };
    await expect(data[point.index]).toBe(point.datum);
    await expect(point.seriesKey).toBe(point.datum.browser);
  },
};

/** The keyboard reports the active slice, and Space clicks it */
export const ActiveDataPointByKeyboard: Story = {
  args: { onActiveDataPointChange: fn(), onDataPointClick: fn() },
  render: (args) => <SampleChart {...args} />,
  play: async ({ canvasElement, args }) => {
    const active = args.onActiveDataPointChange as ReturnType<typeof fn>;
    const click = args.onDataPointClick as ReturnType<typeof fn>;
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(active).toHaveBeenLastCalledWith({ index: 0, datum: data[0] })
    );
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(active).toHaveBeenLastCalledWith({ index: 1, datum: data[1] })
    );
    await userEvent.keyboard(" ");
    await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
    await expect(click.mock.calls[0][0]).toMatchObject({
      index: 1,
      datum: data[1],
    });
    await userEvent.tab();
    await waitFor(() => expect(active).toHaveBeenLastCalledWith(undefined));
  },
};

const InlineDataChart = () => {
  const [point, setPoint] = useState<string>("none");
  const [renders, setRenders] = useState(0);
  // `data` is a new array on every render
  return (
    <Box width="600px">
      <PieChart
        data={data.map((row) => ({ ...row }))}
        config={config}
        nameKey="browser"
        valueKey="visitors"
        aria-label="Visitors by browser"
        isAnimationActive={false}
        onActiveDataPointChange={(p) => {
          setPoint(p ? String(p.index) : "none");
          setRenders((n) => n + 1);
        }}
      />
      <output data-testid="active-index">{point}</output>
      <output data-testid="report-count">{renders}</output>
    </Box>
  );
};

/** A new `data` array on every render, and state set from the callback, does not loop */
export const InlineDataDoesNotLoop: Story = {
  render: () => <InlineDataChart />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(canvas.getByTestId("active-index")).toHaveTextContent("0")
    );
    // Wait, then check that the callback was not called again and again
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(Number(canvas.getByTestId("report-count").textContent)).toBe(
      1
    );
  },
};

/** `highlightedIndex` draws that slice 10 px larger; the others and the tooltip stay as before */
export const HighlightedIndex: Story = {
  render: () => <SampleChart highlightedIndex={0} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(slices(canvasElement)).toHaveLength(3));
    const [first, second, third] = slices(canvasElement).map(
      (slice) => arcRadii(slice)[0]
    );
    await expect(first - second).toBeCloseTo(10, 0);
    await expect(second).toBeCloseTo(third, 1);
    // The tooltip still follows the keyboard, not the highlight
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Safari")
    );
  },
};

/** `defaultActiveIndex` opens the tooltip before any interaction and announces it */
export const DefaultActiveIndex: Story = {
  render: () => <SampleChart defaultActiveIndex={1} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Safari")
    );
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent("Safari")
    );
  },
};
/** `defaultActiveIndex` counts the rows of `data`, also when a row is not drawn */
export const DefaultActiveIndexSkipsUnconfiguredRows: Story = {
  render: () => (
    <SampleChart
      data={[{ browser: "unknown", visitors: 50 }, ...data]}
      defaultActiveIndex={1}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    // Row 1 of `data` is Chrome. Row 1 of the drawn slices would be Safari.
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome")
    );
    await expect(tooltipText(canvasElement)).not.toHaveTextContent("Safari");
  },
};

const twinRows = [
  { browser: "chrome", visitors: 100 },
  { browser: "chrome", visitors: 100 },
  { browser: "safari", visitors: 200 },
];

/** Two rows with the same values are two data points: the keyboard reports the row it is on */
export const IdenticalRowsReportTheirOwnIndex: Story = {
  args: { onActiveDataPointChange: fn(), onDataPointClick: fn() },
  render: (args) => <SampleChart {...args} data={twinRows} />,
  play: async ({ canvasElement, args }) => {
    const active = args.onActiveDataPointChange as ReturnType<typeof fn>;
    await findSvg(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(active).toHaveBeenLastCalledWith({
        index: 1,
        datum: twinRows[1],
      })
    );
  },
};

// ============================================================
// Angles, labels, center content and separators
// ============================================================

const pieLabels = (root: HTMLElement) =>
  Array.from(root.querySelectorAll(".recharts-pie-label-text")).map(
    (text) => text.textContent
  );
const unionBox = (elements: Element[]) => {
  const boxes = elements.map((el) => el.getBoundingClientRect());
  const left = Math.min(...boxes.map((b) => b.left));
  const right = Math.max(...boxes.map((b) => b.right));
  const top = Math.min(...boxes.map((b) => b.top));
  const bottom = Math.max(...boxes.map((b) => b.bottom));
  return {
    left,
    right,
    top,
    bottom,
    width: right - left,
    height: bottom - top,
  };
};

/** Without angles the pie is drawn as before: 3 o'clock, counterclockwise */
export const DefaultAnglesUnchanged: Story = {
  render: () => (
    <>
      <SampleChart aria-label="Default" />
      <SampleChart aria-label="Explicit" startAngle={90} endAngle={-270} />
    </>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-pie-sector path")
      ).toHaveLength(6)
    );
    const paths = Array.from(
      canvasElement.querySelectorAll(".recharts-pie-sector path")
    ).map((path) => path.getAttribute("d"));
    await expect(paths.slice(0, 3)).toEqual(paths.slice(3));
  },
};

/** `startAngle` and `endAngle` draw a half circle */
export const HalfCircle: Story = {
  render: () => <SampleChart startAngle={270} endAngle={450} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(slices(canvasElement)).toHaveLength(3));
    const box = unionBox(slices(canvasElement));
    // A half circle is about twice as wide as it is high
    await expect(box.width / box.height).toBeGreaterThan(1.8);
  },
};

/** A sweep above 360 degrees is limited to a full circle */
export const SweepAbove360IsLimited: Story = {
  render: () => <SampleChart startAngle={0} endAngle={720} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(slices(canvasElement)).toHaveLength(3));
    const box = unionBox(slices(canvasElement));
    await expect(Math.abs(box.width - box.height)).toBeLessThan(3);
  },
};

/** `showLabels` writes the value outside each slice, with leader lines */
export const LabelsDefault: Story = {
  render: () => <SampleChart showLabels />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(pieLabels(canvasElement)).toHaveLength(3));
    await expect(pieLabels(canvasElement)).toEqual(["275", "200", "187"]);
    await expect(
      canvasElement.querySelectorAll(".recharts-pie-label-line")
    ).toHaveLength(3);
  },
};

/** Without `showLabels` no label is drawn */
export const NoLabelsByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(slices(canvasElement)).toHaveLength(3));
    await expect(pieLabels(canvasElement)).toHaveLength(0);
  },
};

/** `labelContent="name"` shows the label from the config */
export const LabelsShowName: Story = {
  render: () => <SampleChart showLabels labelContent="name" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(pieLabels(canvasElement)).toHaveLength(3));
    await expect(pieLabels(canvasElement)).toEqual([
      "Chrome",
      "Safari",
      "Firefox",
    ]);
  },
};

/** `labelContent="percent"` shows the share of the total */
export const LabelsShowPercent: Story = {
  render: () => <SampleChart showLabels labelContent="percent" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(pieLabels(canvasElement)).toHaveLength(3));
    // 275 / 662 = 41.5 %
    await expect(pieLabels(canvasElement)[0]).toMatch(/^4[12]\s?%$/);
  },
};

/** The value label uses `valueFormatter` */
export const LabelsUseValueFormatter: Story = {
  render: () => (
    <SampleChart showLabels valueFormatter={(value) => `${value} visits`} />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(pieLabels(canvasElement)).toHaveLength(3));
    await expect(pieLabels(canvasElement)[0]).toBe("275 visits");
  },
};

/** `showLabelLines={false}` removes the leader lines */
export const LabelsWithoutLines: Story = {
  render: () => <SampleChart showLabels showLabelLines={false} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(pieLabels(canvasElement)).toHaveLength(3));
    await expect(
      canvasElement.querySelectorAll(".recharts-pie-label-line")
    ).toHaveLength(0);
  },
};

/** `labelPosition="inside"` puts the label inside its slice, without a line */
export const LabelsInside: Story = {
  render: () => (
    <SampleChart showLabels labelPosition="inside" labelContent="name" />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(pieLabels(canvasElement)).toHaveLength(3));
    await expect(
      canvasElement.querySelectorAll(".recharts-pie-label-line")
    ).toHaveLength(0);
    const label = canvasElement
      .querySelector(".recharts-pie-label-text")!
      .getBoundingClientRect();
    const slice = slices(canvasElement)[0].getBoundingClientRect();
    await expect(label.left).toBeGreaterThanOrEqual(slice.left);
    await expect(label.right).toBeLessThanOrEqual(slice.right);
    await expect(label.top).toBeGreaterThanOrEqual(slice.top);
    await expect(label.bottom).toBeLessThanOrEqual(slice.bottom);
    // The text has the contrast color of the palette
    const text = canvasElement.querySelector(".recharts-pie-label-text")!;
    await expect(getComputedStyle(text).fill).not.toBe(
      getComputedStyle(
        canvasElement.querySelector(".recharts-cartesian-axis-tick-value") ??
          document.body
      ).fill
    );
  },
};

/** `centerContent` sits in the middle, hidden from assistive technology */
export const CenterContent: Story = {
  render: () => (
    <SampleChart
      innerRadius={60}
      centerContent={<span data-testid="center">662 visitors</span>}
    />
  ),
  play: async ({ canvasElement }) => {
    const svg = await findSvg(canvasElement);
    const center = await within(canvasElement).findByTestId("center");
    const box = center.getBoundingClientRect();
    const plot = svg.getBoundingClientRect();
    await expect(
      Math.abs(box.left + box.width / 2 - (plot.left + plot.width / 2))
    ).toBeLessThan(3);
    await expect(
      Math.abs(box.top + box.height / 2 - (plot.top + plot.height / 2))
    ).toBeLessThan(3);
    await expect(center.closest("[aria-hidden='true']")).not.toBeNull();
    // It does not block the pointer from reaching the chart
    await expect(
      getComputedStyle(center.closest("[aria-hidden='true']")!).pointerEvents
    ).toBe("none");
  },
};

/** Without `centerContent` nothing is drawn in the middle */
export const NoCenterContentByDefault: Story = {
  render: () => <SampleChart innerRadius={60} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(
      canvasElement.querySelectorAll(".nimbus-chart__center")
    ).toHaveLength(0);
  },
};

/** `centerLabel` is the accessible description of the chart group */
export const CenterLabel: Story = {
  render: () => (
    <SampleChart
      innerRadius={60}
      centerContent={<span>662</span>}
      centerLabel="662 visitors in total"
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const group = canvasElement.querySelector<HTMLElement>(
      "[data-testid='chart']"
    )!;
    await expect(group).toHaveAccessibleName("Visitors by browser");
    await expect(group).toHaveAccessibleDescription("662 visitors in total");
  },
};

/** A consumer `aria-describedby` is kept next to the center label */
export const CenterLabelKeepsConsumerDescription: Story = {
  render: () => (
    <>
      <p id="note">Data from 2024</p>
      <SampleChart
        innerRadius={60}
        aria-describedby="note"
        centerLabel="662 visitors in total"
      />
    </>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const group = canvasElement.querySelector<HTMLElement>(
      "[data-testid='chart']"
    )!;
    await expect(group).toHaveAccessibleDescription(
      "Data from 2024 662 visitors in total"
    );
  },
};

/** The default separator is a 2 px stroke in the background color */
export const SeparatorStrokeByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(slices(canvasElement)).toHaveLength(3));
    await expect(slices(canvasElement)[0].getAttribute("stroke")).toBe(
      "var(--nimbus-colors-bg)"
    );
    await expect(slices(canvasElement)[0].getAttribute("stroke-width")).toBe(
      "2"
    );
  },
};

/** `separator="none"` draws no stroke between the slices */
export const SeparatorNone: Story = {
  render: () => <SampleChart separator="none" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(slices(canvasElement)).toHaveLength(3));
    await expect(slices(canvasElement)[0].getAttribute("stroke")).toBe("none");
  },
};

/** The new props leave the tooltip and the live region as they are */
export const ShapeOptionsKeepTooltip: Story = {
  render: () => (
    <SampleChart
      showLabels
      startAngle={270}
      endAngle={450}
      separator="none"
      innerRadius={50}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome")
    );
    await expect(liveRegion(canvasElement)).toHaveTextContent("Chrome 275");
  },
};
// ============================================================
// Several values per category: one ring per value key
// ============================================================

const ringData = [
  { browser: "chrome", desktop: 275, mobile: 100 },
  { browser: "safari", desktop: 200, mobile: 150 },
  { browser: "firefox", desktop: 187, mobile: 90 },
];

const RingsChart = (
  props: Partial<Omit<PieChartProps, "aria-label" | "aria-labelledby">>
) => (
  <SampleChart
    data={ringData}
    valueKey={["desktop", "mobile"]}
    valueLabels={{ desktop: "Desktop", mobile: "Mobile" }}
    {...props}
  />
);

const outerRadius = (path: Element) =>
  Number((path.getAttribute("d") ?? "").match(/A ?([\d.]+)/)?.[1]);

/** An array `valueKey` draws one ring per key, from the center out */
export const Rings: Story = {
  render: () => <RingsChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(slices(canvasElement)).toHaveLength(6));
    await expect(canvasElement.querySelectorAll(".recharts-pie")).toHaveLength(
      2
    );
    const [inner, outer] = Array.from(
      canvasElement.querySelectorAll(".recharts-pie")
    ).map((pie) =>
      outerRadius(pie.querySelector(".recharts-pie-sector path")!)
    );
    await expect(outer).toBeGreaterThan(inner);
    // Both rings use the category color
    const fills = slices(canvasElement).map((slice) =>
      slice.getAttribute("fill")
    );
    await expect(fills.slice(0, 3)).toEqual(fills.slice(3));
  },
};

/** The tooltip shows one row per ring, named by `valueLabels` */
export const RingsTooltipRows: Story = {
  render: () => <RingsChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome")
    );
    await expect(tooltipText(canvasElement)).toHaveTextContent("Desktop275");
    await expect(tooltipText(canvasElement)).toHaveTextContent("Mobile100");
    await expect(liveRegion(canvasElement)).toHaveTextContent(
      "Chrome, Desktop 275, Mobile 100"
    );
  },
};

/** Without `valueLabels` the rows show the value keys */
export const RingsTooltipWithoutNames: Story = {
  render: () => <RingsChart valueLabels={undefined} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("desktop275")
    );
  },
};

/** The keyboard has one stop per category, not one per ring */
export const RingsKeyboardStops: Story = {
  render: () => <RingsChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome")
    );
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Safari")
    );
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Firefox")
    );
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(tooltipText(canvasElement)).toHaveTextContent("Firefox");
  },
};

/** The legend still lists the categories */
export const RingsLegend: Story = {
  render: () => <RingsChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(canvasElement.querySelectorAll("li")).toHaveLength(3);
  },
};

/** A click on a ring reports the category row */
export const RingsClick: Story = {
  render: () => {
    const onDataPointClick = fn();
    (window as unknown as { __ringClick: unknown }).__ringClick =
      onDataPointClick;
    return <RingsChart onDataPointClick={onDataPointClick} />;
  },
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(slices(canvasElement)).toHaveLength(6));
    await userEvent.click(slices(canvasElement)[4]);
    const spy = (window as unknown as { __ringClick: ReturnType<typeof fn> })
      .__ringClick;
    await waitFor(() => expect(spy).toHaveBeenCalled());
    const point = spy.mock.calls[0][0];
    await expect(point.index).toBe(1);
    await expect(point.seriesKey).toBe("safari");
    await expect(point.datum).toEqual(ringData[1]);
  },
};

/** `highlightedIndex` enlarges the same slice in every ring */
export const RingsHighlight: Story = {
  render: () => <RingsChart highlightedIndex={1} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(slices(canvasElement)).toHaveLength(6));
    const radii = slices(canvasElement).map(outerRadius);
    await expect(radii[1]).toBeGreaterThan(radii[0]);
    await expect(radii[4]).toBeGreaterThan(radii[3]);
  },
};

/** An array with one key is the plain pie */
export const SingleKeyArrayIsPlainPie: Story = {
  render: () => <SampleChart valueKey={["visitors"]} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(slices(canvasElement)).toHaveLength(3));
    await expect(canvasElement.querySelectorAll(".recharts-pie")).toHaveLength(
      1
    );
  },
};
