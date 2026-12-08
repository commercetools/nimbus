import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box } from "@commercetools/nimbus";
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test";
import {
  DarkMode,
  findSvg,
  legendRed,
  tooltipText,
  liveRegion,
} from "../chart/chart.test-utils";
import { RadialChart } from "./radial-chart";
import type { RadialChartProps } from "./radial-chart.types";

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
  props: Partial<Omit<RadialChartProps, "aria-label" | "aria-labelledby">>
) => (
  <Box width="600px">
    <RadialChart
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

// VRT: the chart paints concentric arcs on gray tracks, the legend and the
// tooltip (the shared parts are baselined in chart.stories.tsx). Snapshotted: Base
// (three rings with tracks, three-item legend) and Focused (the active ring and
// tooltip that Recharts paints for a radial chart). No Dark: ring colors are the
// variables that Dark in BarChart and chart.stories.tsx already baseline, and the
// Dark story here asserts them in the DOM; the track uses the neutral token, which
// is asserted as a variable below. Empty is snapshotted once, in
// chart.stories.tsx. Loading is a Skeleton, covered by its own stories.
const meta: Meta<typeof SampleChart> = {
  title: "Components/Charts/RadialChart",
  component: SampleChart,
};

export default meta;

type Story = StoryObj<typeof SampleChart>;

/** The rings (value arcs) of the chart, in data order */
const rings = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<SVGPathElement>(".recharts-radial-bar-sector")
  );

/** The gray tracks behind the rings */
const tracks = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<SVGPathElement>(
      ".recharts-radial-bar-background-sector"
    )
  );

/** One ring per category, in the config colors, on a gray track */
export const Base: Story = {
  tags: ["vrt"],
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => <SampleChart />,
  play: async ({ canvasElement, step }) => {
    await findSvg(canvasElement);

    await step("Draws one ring per data row", async () => {
      await expect(rings(canvasElement)).toHaveLength(data.length);
    });

    await step(
      "Rings use the palette CSS variables of their category",
      async () => {
        const fills = rings(canvasElement).map((r) => r.getAttribute("fill"));
        await expect(fills).toEqual([
          "var(--nimbus-colors-ctviolet-9)",
          "var(--nimbus-colors-orange-9)",
          "var(--nimbus-colors-teal-9)",
        ]);
      }
    );
  },
};

/** Each ring has a light gray track from a Nimbus token */
export const Track: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const all = tracks(canvasElement);
    await expect(all).toHaveLength(data.length);
    for (const track of all) {
      await expect(track).toHaveAttribute(
        "fill",
        "var(--nimbus-colors-neutral-4)"
      );
      // Resolves to a light gray (equal channels, bright) in light mode
      const [r, g, b] = getComputedStyle(track).fill.match(/\d+/g)!.map(Number);
      await expect(r).toBe(g);
      await expect(g).toBe(b);
      await expect(r).toBeGreaterThan(200);
    }
  },
};

/** Adjacent rings are separated by a 2 px stroke in the bg color */
export const RingStroke: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const all = rings(canvasElement);
    await expect(all).toHaveLength(data.length);
    for (const ring of all) {
      await expect(ring).toHaveAttribute("stroke", "var(--nimbus-colors-bg)");
      await expect(ring).toHaveAttribute("stroke-width", "2");
      await expect(getComputedStyle(ring).stroke).toBe("rgb(255, 255, 255)");
    }
  },
};

/** Rings start at the top and grow clockwise: a half ring is the right half */
export const RingsStartAtTopAndGrowClockwise: Story = {
  render: () => (
    <SampleChart
      data={[
        { browser: "chrome", visitors: 100 },
        { browser: "safari", visitors: 50 },
      ]}
      config={{
        chrome: { label: "Chrome", palette: "ctviolet" },
        safari: { label: "Safari", palette: "orange" },
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const svg = await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(2));
    const svgBox = svg.getBoundingClientRect();
    const centerX = svgBox.left + svgBox.width / 2;
    const centerY = svgBox.top + svgBox.height / 2;
    const [full, half] = rings(canvasElement).map((ring) => {
      const box = ring.getBoundingClientRect();
      return {
        x: box.left + box.width / 2,
        y: box.top + box.height / 2,
      };
    });

    // Control: the largest value is a full circle, centered on the chart
    await expect(Math.abs(full.x - centerX)).toBeLessThan(3);
    await expect(Math.abs(full.y - centerY)).toBeLessThan(3);
    // The half ring is the right half: clearly right of the center, level with it
    await expect(half.x - centerX).toBeGreaterThan(20);
    await expect(Math.abs(half.y - centerY)).toBeLessThan(3);
  },
};

/** A maximum that is not a round number (275) still gives a full circle */
export const LargestValueIsFullCircleForRoundedMax: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(3));
    const lengths = (selector: string) =>
      Array.from(
        canvasElement.querySelectorAll<SVGPathElement>(selector),
        (p) => p.getTotalLength()
      );
    // The ring of 275 fills its track; the ring of 200 is clearly shorter
    await waitFor(() => {
      const bars = lengths(".recharts-radial-bar-sector");
      const tracks = lengths(".recharts-radial-bar-background-sector");
      expect(bars[0] / tracks[0]).toBeGreaterThan(0.98);
      expect(bars[1] / tracks[1]).toBeLessThan(0.85);
    });
  },
};

/** Rings with the value 0 stay empty tracks, not half circles */
export const ZeroValuesDrawNoArc: Story = {
  render: () => (
    <SampleChart
      data={[
        { browser: "chrome", visitors: 0 },
        { browser: "safari", visitors: 0 },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-radial-bar-background-sector")
      ).toHaveLength(2)
    );
    const lengths = (selector: string) =>
      Array.from(
        canvasElement.querySelectorAll<SVGPathElement>(selector),
        (p) => p.getTotalLength()
      );
    const tracks = lengths(".recharts-radial-bar-background-sector");
    const bars = lengths(".recharts-radial-bar-sector");
    // No ring is drawn for 0, and a drawn ring would be at most a sliver
    bars.forEach((bar, index) => expect(bar / tracks[index]).toBeLessThan(0.1));
  },
};

/** `maxValue={100}` with a value of 25 draws a quarter circle from the top */
export const MaxValueQuarterRing: Story = {
  render: () => (
    <SampleChart data={[{ browser: "chrome", visitors: 25 }]} maxValue={100} />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(1));
    // The track is the full circle, so half of its width is the radius
    const radius = tracks(canvasElement)[0].getBoundingClientRect().width / 2;
    // A quarter from 12 o'clock to 3 o'clock is one radius wide and one tall
    const box = rings(canvasElement)[0].getBoundingClientRect();
    await expect(Math.abs(box.width - radius)).toBeLessThan(3);
    await expect(Math.abs(box.height - radius)).toBeLessThan(3);
  },
};

/** Two rings for the maximum stories: 150 is above `maxValue={100}`, 50 is half of it */
const aboveMaxData = [
  { browser: "chrome", visitors: 150 },
  { browser: "safari", visitors: 50 },
];

const aboveMaxConfig = {
  chrome: { label: "Chrome", palette: "ctviolet" },
  safari: { label: "Safari", palette: "orange" },
} as const;

/** The box of each ring and of its track, in data order. Each ring has its own radius. */
const ringAndTrackBoxes = (root: HTMLElement) => {
  const trackBoxes = tracks(root).map((track) => track.getBoundingClientRect());
  return rings(root).map((ring, index) => ({
    ring: ring.getBoundingClientRect(),
    track: trackBoxes[index],
  }));
};

/** Without a maximum, 150 is the largest value: a full circle, and 50 is a third of it */
const expectLargestIsFullCircle = async (canvasElement: HTMLElement) => {
  await findSvg(canvasElement);
  await waitFor(() => expect(rings(canvasElement)).toHaveLength(2));
  const [chrome, safari] = ringAndTrackBoxes(canvasElement);
  // 150 is the largest value: the ring is as wide and tall as its track
  await expect(Math.abs(chrome.ring.width - chrome.track.width)).toBeLessThan(
    3
  );
  await expect(Math.abs(chrome.ring.height - chrome.track.width)).toBeLessThan(
    3
  );
  // 50 is a third of 150: 120 degrees, one radius wide and 1.5 radii tall
  const radius = safari.track.width / 2;
  await expect(Math.abs(safari.ring.width - radius)).toBeLessThan(3);
  await expect(Math.abs(safari.ring.height - 1.5 * radius)).toBeLessThan(3);
};

/** A value above `maxValue` is a full circle, the scale stays 0 to `maxValue`, and the tooltip shows the real value */
export const MaxValueAboveMaxIsFullCircle: Story = {
  render: () => (
    <SampleChart data={aboveMaxData} config={aboveMaxConfig} maxValue={100} />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(2));
    const [chrome, safari] = ringAndTrackBoxes(canvasElement);
    // 150 is above the maximum: the ring is as wide and tall as its track
    await expect(Math.abs(chrome.ring.width - chrome.track.width)).toBeLessThan(
      3
    );
    await expect(
      Math.abs(chrome.ring.height - chrome.track.width)
    ).toBeLessThan(3);
    // The scale stays 0 to 100: 50 is the right half of the circle
    const radius = safari.track.width / 2;
    await expect(Math.abs(safari.ring.width - radius)).toBeLessThan(3);
    await expect(Math.abs(safari.ring.height - 2 * radius)).toBeLessThan(3);
    // The tooltip and the live region show the real value, not the maximum
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("150")
    );
    await expect(tooltipText(canvasElement)).not.toHaveTextContent("100");
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent("Chrome 150")
    );
  },
};

/** Without `maxValue` the largest value is the full circle, as before */
export const MaxValueUnsetLargestIsFullCircle: Story = {
  render: () => <SampleChart data={aboveMaxData} config={aboveMaxConfig} />,
  play: async ({ canvasElement }) => expectLargestIsFullCircle(canvasElement),
};

/** A `maxValue` of 0 is not greater than 0, so it is ignored */
export const MaxValueZeroIsIgnored: Story = {
  render: () => (
    <SampleChart data={aboveMaxData} config={aboveMaxConfig} maxValue={0} />
  ),
  play: async ({ canvasElement }) => expectLargestIsFullCircle(canvasElement),
};

/** The tooltip label is the category name, not an index */
export const TooltipLabelIsCategory: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome")
    );
    await expect(tooltipText(canvasElement)).not.toHaveTextContent("Chrome0");
    await expect(tooltipText(canvasElement)?.textContent).not.toMatch(/^0/);
  },
};

/** Colors, in data order, of the drawn marks */
const fillsOf = (root: HTMLElement) =>
  rings(root).map((el) => el.getAttribute("fill"));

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
    await expect(rings(canvasElement)).toHaveLength(3);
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
    await expect(rings(canvasElement)).toHaveLength(3);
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

/** A click on a ring reports its row, its index and its category */
export const ClickOnRingReportsCategory: Story = {
  args: { onDataPointClick: fn() },
  render: (args) => <SampleChart {...args} />,
  play: async ({ canvasElement, args }) => {
    const spy = args.onDataPointClick as ReturnType<typeof fn>;
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-radial-bar-sector").length
      ).toBeGreaterThan(1)
    );
    await userEvent.click(
      canvasElement.querySelectorAll(
        ".recharts-radial-bar-sector"
      )[1] as Element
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

/** `highlightedIndex` draws one ring with a dashed outline; without it none is dashed */
export const HighlightedIndex: Story = {
  render: () => <SampleChart highlightedIndex={1} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const rings = () =>
      Array.from(canvasElement.querySelectorAll(".recharts-radial-bar-sector"));
    await waitFor(() => expect(rings()).toHaveLength(3));
    const dashed = rings().filter((ring) =>
      (ring.querySelector("path") ?? ring).getAttribute("stroke-dasharray")
    );
    await expect(dashed).toHaveLength(1);
    // The tooltip still follows the keyboard, not the highlight
    await userEvent.tab();
    await waitFor(() => expect(tooltipText(canvasElement)).not.toBeNull());
  },
};

/** Without `highlightedIndex` no ring is dashed */
export const NoHighlightByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-radial-bar-sector")
      ).toHaveLength(3)
    );
    for (const ring of Array.from(
      canvasElement.querySelectorAll(".recharts-radial-bar-sector")
    )) {
      await expect(
        (ring.querySelector("path") ?? ring).getAttribute("stroke-dasharray")
      ).toBeNull();
    }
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
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Chrome")
    );
    await expect(tooltipText(canvasElement)).not.toHaveTextContent("Safari");
  },
};
// ============================================================
// Geometry, labels, center content and separators
// ============================================================

const ringLabels = (root: HTMLElement) =>
  Array.from(root.querySelectorAll(".recharts-radial-bar-label-text")).map(
    (text) => text.textContent
  );
/** Outer radius of each ring, from the first arc of its path */
const outerRadii = (root: HTMLElement) =>
  tracks(root).map((track) =>
    Number((track.getAttribute("d") ?? "").match(/A ?([\d.]+)/)?.[1])
  );
const unionBox = (elements: Element[]) => {
  const boxes = elements.map((el) => el.getBoundingClientRect());
  const left = Math.min(...boxes.map((b) => b.left));
  const right = Math.max(...boxes.map((b) => b.right));
  const top = Math.min(...boxes.map((b) => b.top));
  const bottom = Math.max(...boxes.map((b) => b.bottom));
  return { width: right - left, height: bottom - top };
};

/** Without the new props the geometry is the same as the explicit defaults */
export const DefaultGeometryUnchanged: Story = {
  render: () => (
    <>
      <SampleChart aria-label="Default" />
      <SampleChart
        aria-label="Explicit"
        innerRadius={20}
        startAngle={0}
        endAngle={360}
      />
    </>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(6));
    const paths = rings(canvasElement).map((ring) => ring.getAttribute("d"));
    await expect(paths.slice(0, 3)).toEqual(paths.slice(3));
  },
};

/** A larger `innerRadius` makes a bigger hole, so the rings get thinner */
export const InnerRadius: Story = {
  render: () => (
    <>
      <SampleChart aria-label="Default" />
      <SampleChart aria-label="Big hole" innerRadius={60} />
    </>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(tracks(canvasElement)).toHaveLength(6));
    const radii = outerRadii(canvasElement);
    const thickness = (list: number[]) => Math.abs(list[1] - list[0]);
    await expect(thickness(radii.slice(3))).toBeLessThan(
      thickness(radii.slice(0, 3))
    );
  },
};

/** `startAngle` and `endAngle` draw half circles */
export const HalfCircle: Story = {
  render: () => <SampleChart startAngle={270} endAngle={450} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(tracks(canvasElement)).toHaveLength(3));
    const box = unionBox(tracks(canvasElement));
    await expect(box.width / box.height).toBeGreaterThan(1.8);
  },
};

/** A sweep above 360 degrees is limited to a full circle */
export const SweepAbove360IsLimited: Story = {
  render: () => <SampleChart startAngle={-90} endAngle={380} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(tracks(canvasElement)).toHaveLength(3));
    const box = unionBox(tracks(canvasElement));
    await expect(Math.abs(box.width - box.height)).toBeLessThan(3);
  },
};

/** `cornerRadius` rounds the ends of the rings */
export const CornerRadius: Story = {
  render: () => (
    <>
      <SampleChart aria-label="Square" />
      <SampleChart aria-label="Round" cornerRadius={8} />
    </>
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(6));
    const arcs = (ring: Element) =>
      (ring.getAttribute("d")?.match(/A/g) ?? []).length;
    const all = rings(canvasElement);
    // The third ring is not a full circle, so its ends show the rounding
    await expect(arcs(all[5])).toBeGreaterThan(arcs(all[2]));
  },
};

/** `showGrid` draws circle lines behind the rings */
export const Grid: Story = {
  render: () => <SampleChart showGrid />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-polar-grid-concentric-circle")
          .length
      ).toBeGreaterThan(0)
    );
  },
};

/** Without `showGrid` there is no grid */
export const NoGridByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(3));
    await expect(
      canvasElement.querySelectorAll(".recharts-polar-grid-concentric-circle")
    ).toHaveLength(0);
  },
};

/** `showLabels` writes the value at the start of each ring */
export const LabelsShowValue: Story = {
  render: () => (
    <SampleChart showLabels valueFormatter={(value) => `${value} visits`} />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(ringLabels(canvasElement)).toHaveLength(3));
    await expect(ringLabels(canvasElement)).toEqual([
      "275 visits",
      "200 visits",
      "187 visits",
    ]);
  },
};

/** `labelContent="name"` writes the category name */
export const LabelsShowName: Story = {
  render: () => <SampleChart showLabels labelContent="name" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(ringLabels(canvasElement)).toHaveLength(3));
    await expect(ringLabels(canvasElement)).toEqual([
      "Chrome",
      "Safari",
      "Firefox",
    ]);
  },
};

/** With `maxValue` the label still shows the real value */
export const LabelShowsRealValueWithMaxValue: Story = {
  render: () => <SampleChart showLabels maxValue={100} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(ringLabels(canvasElement)).toHaveLength(3));
    await expect(ringLabels(canvasElement)[0]).toBe("275");
  },
};

/** Without `showLabels` no label is drawn */
export const NoLabelsByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(3));
    await expect(ringLabels(canvasElement)).toHaveLength(0);
  },
};

/** `centerContent` sits in the middle, hidden from assistive technology */
export const CenterContent: Story = {
  render: () => (
    <SampleChart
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
  },
};

/** `centerLabel` is the accessible description of the chart group */
export const CenterLabel: Story = {
  render: () => (
    <SampleChart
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

/** The default separator is a 2 px stroke in the background color */
export const SeparatorStrokeByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(3));
    await expect(rings(canvasElement)[0].getAttribute("stroke")).toBe(
      "var(--nimbus-colors-bg)"
    );
  },
};

/** `separator="none"` draws no stroke between the rings */
export const SeparatorNone: Story = {
  render: () => <SampleChart separator="none" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(3));
    await expect(rings(canvasElement)[0].getAttribute("stroke")).toBe("none");
  },
};

/** The new props leave the tooltip and the live region as they are */
export const ShapeOptionsKeepTooltip: Story = {
  render: () => (
    <SampleChart
      showLabels
      showGrid
      cornerRadius={6}
      startAngle={270}
      endAngle={450}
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
// Several values per row: an array valueKey
// ============================================================

const monthData = [
  { month: "jan", desktop: 1260, mobile: 570 },
  { month: "feb", desktop: 500, mobile: 300 },
];
const monthConfig = {
  desktop: { label: "Desktop", palette: "ctviolet" },
  mobile: { label: "Mobile", palette: "orange" },
} as const;

const MultiChart = (
  props: Partial<Omit<RadialChartProps, "aria-label" | "aria-labelledby">>
) => (
  <SampleChart
    data={monthData}
    config={monthConfig}
    nameKey="month"
    valueKey={["desktop", "mobile"]}
    {...props}
  />
);

/** `stacked` puts the values of a row end to end, in the value key colors */
export const StackedSegments: Story = {
  render: () => <MultiChart stacked startAngle={270} endAngle={450} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(4));
    // The colors come from the value keys
    const fills = rings(canvasElement).map((ring) => ring.getAttribute("fill"));
    await expect(fills).toEqual([
      "var(--nimbus-colors-ctviolet-9)",
      "var(--nimbus-colors-ctviolet-9)",
      "var(--nimbus-colors-orange-9)",
      "var(--nimbus-colors-orange-9)",
    ]);
    // The largest row (jan) fills the half circle exactly with its two segments
    const all = rings(canvasElement);
    const box = unionBox([all[0], all[2]]);
    await expect(box.width / box.height).toBeGreaterThan(1.8);
    // The legend lists the value keys
    const items = Array.from(canvasElement.querySelectorAll("li")).map(
      (item) => item.textContent
    );
    await expect(items).toEqual(["Desktop", "Mobile"]);
  },
};

/** The tooltip has the row name as header and one line per value key */
export const StackedTooltip: Story = {
  render: () => <MultiChart stacked />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("jan")
    );
    await expect(tooltipText(canvasElement)).toHaveTextContent("Desktop1,260");
    await expect(tooltipText(canvasElement)).toHaveTextContent("Mobile570");
    await expect(liveRegion(canvasElement)).toHaveTextContent(
      "jan, Desktop 1,260, Mobile 570"
    );
  },
};

/** `valueLabels` renames the lines of the tooltip */
export const StackedValueLabels: Story = {
  render: () => (
    <MultiChart
      stacked
      valueLabels={{ desktop: "On desktop", mobile: "On mobile" }}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("On desktop1,260")
    );
  },
};

/** The keyboard has one stop per row */
export const StackedKeyboardStops: Story = {
  render: () => <MultiChart stacked />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("jan")
    );
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("feb")
    );
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(tooltipText(canvasElement)).toHaveTextContent("feb");
  },
};

/** Without `stacked` each value key draws its own ring */
export const SeparateRings: Story = {
  render: () => <MultiChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(4));
    const radius = (ring: Element) =>
      Number((ring.getAttribute("d") ?? "").match(/A ?([\d.]+)/)?.[1]);
    // Desktop and mobile of the first row are on different radii
    await expect(radius(rings(canvasElement)[0])).not.toBe(
      radius(rings(canvasElement)[2])
    );
  },
};

/** A click on a segment reports the row and the value key */
export const StackedClick: Story = {
  render: () => {
    const onDataPointClick = fn();
    (window as unknown as { __segClick: unknown }).__segClick =
      onDataPointClick;
    return <MultiChart stacked onDataPointClick={onDataPointClick} />;
  },
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(4));
    await userEvent.click(rings(canvasElement)[3]);
    const spy = (window as unknown as { __segClick: ReturnType<typeof fn> })
      .__segClick;
    await waitFor(() => expect(spy).toHaveBeenCalled());
    const point = spy.mock.calls[0][0];
    await expect(point.index).toBe(1);
    await expect(point.seriesKey).toBe("mobile");
    await expect(point.datum).toEqual(monthData[1]);
  },
};

/** `highlightedIndex` outlines every segment of one row */
export const StackedHighlight: Story = {
  render: () => <MultiChart stacked highlightedIndex={1} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(4));
    const dashed = rings(canvasElement).map((ring) =>
      Boolean(ring.getAttribute("stroke-dasharray"))
    );
    await expect(dashed).toEqual([false, true, false, true]);
  },
};

/** An array with one key is the plain chart */
export const SingleKeyArrayIsPlainChart: Story = {
  render: () => <SampleChart valueKey={["visitors"]} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(rings(canvasElement)).toHaveLength(3));
    await expect(canvasElement.querySelectorAll("li")).toHaveLength(3);
  },
};
