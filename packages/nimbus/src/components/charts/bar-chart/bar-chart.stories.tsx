import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Box, Dialog } from "@commercetools/nimbus";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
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
import { BarChart } from "./bar-chart";
import type { BarChartProps } from "./bar-chart.types";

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
  props: Partial<Omit<BarChartProps, "aria-label" | "aria-labelledby">>
) => (
  <Box width="600px">
    <BarChart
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

// VRT: the chart paints bars with a 2 px stroke in the bg color, the grid, tick
// text, the legend and the tooltip (the shared parts are baselined in
// chart.stories.tsx). Snapshotted: Base (grouped bars, grid, ticks, two-series
// legend), Stacked (stackId layout) and Dark (colors from variables). Empty is
// snapshotted once, in chart.stories.tsx, because it is shared. Loading is a
// Skeleton, covered by its own stories. Legend rules, tooltip and keyboard
// behavior are DOM assertions, not pixels.
const meta: Meta<typeof SampleChart> = {
  title: "Components/Charts/BarChart",
  component: SampleChart,
};

export default meta;

type Story = StoryObj<typeof SampleChart>;

/** Bars of one series, in x order */
const barsOf = (root: HTMLElement, seriesIndex: number) =>
  Array.from(
    root
      .querySelectorAll(".recharts-bar")
      [seriesIndex].querySelectorAll(".recharts-bar-rectangle")
  );

/** One bar per data row and series, in the config colors, with a grid */
export const Base: Story = {
  tags: ["vrt"],
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => <SampleChart />,
  play: async ({ canvasElement, step }) => {
    await findSvg(canvasElement);

    await step("Draws one bar group per series", async () => {
      await expect(
        canvasElement.querySelectorAll(".recharts-bar")
      ).toHaveLength(2);
      await expect(barsOf(canvasElement, 0)).toHaveLength(data.length);
      await expect(barsOf(canvasElement, 1)).toHaveLength(data.length);
    });

    await step("Bars use the palette CSS variables", async () => {
      const first = barsOf(canvasElement, 0)[0].querySelector("path")!;
      const second = barsOf(canvasElement, 1)[0].querySelector("path")!;
      await expect(first).toHaveAttribute(
        "fill",
        "var(--nimbus-colors-ctviolet-9)"
      );
      await expect(second).toHaveAttribute(
        "fill",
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

/** Adjacent bars are separated by a 2 px stroke in the bg color */
export const BarStroke: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const bars = [...barsOf(canvasElement, 0), ...barsOf(canvasElement, 1)];
    await expect(bars.length).toBe(data.length * 2);
    for (const bar of bars) {
      const path = bar.querySelector("path")!;
      await expect(path).toHaveAttribute("stroke", "var(--nimbus-colors-bg)");
      await expect(path).toHaveAttribute("stroke-width", "2");
      // Proves var() works as an SVG presentation attribute: light-mode bg
      await expect(getComputedStyle(path).stroke).toBe("rgb(255, 255, 255)");
    }
  },
};

/** Side by side by default: the bars of two series sit at different x positions */
export const Grouped: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const a = barsOf(canvasElement, 0)[0].getBoundingClientRect();
    const b = barsOf(canvasElement, 1)[0].getBoundingClientRect();
    await expect(Math.abs(a.left - b.left)).toBeGreaterThan(a.width / 2);
  },
};

/** `stacked` puts the series on top of each other at the same x position */
export const Stacked: Story = {
  tags: ["vrt"],
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => <SampleChart stacked />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const a = barsOf(canvasElement, 0)[0].getBoundingClientRect();
    const b = barsOf(canvasElement, 1)[0].getBoundingClientRect();
    await expect(Math.abs(a.left - b.left)).toBeLessThan(1);
    // The second series starts where the first one ends
    await expect(Math.abs(b.bottom - a.top)).toBeLessThan(3);
  },
};

/** Series that are not in the config are skipped */
export const UnknownSeriesSkipped: Story = {
  render: () => <SampleChart series={["desktop", "tablet"]} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await expect(canvasElement.querySelectorAll(".recharts-bar")).toHaveLength(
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

/** `aria-labelledby` names the chart by a visible heading, on the root group and the svg */
export const LabelledByHeading: Story = {
  render: () => (
    <Box width="600px">
      <Box as="h2" id="visitors-heading">
        Visitors per month
      </Box>
      <BarChart
        aria-labelledby="visitors-heading"
        data={data}
        config={config}
        xAxisKey="month"
        series={["desktop", "mobile"]}
        isAnimationActive={false}
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const svg = await findSvg(canvasElement);
    await expect(svg).toHaveAttribute("aria-labelledby", "visitors-heading");
    await expect(svg).not.toHaveAttribute("aria-label");
    const group = canvasElement.querySelector('[role="group"]');
    await expect(group).toHaveAttribute("aria-labelledby", "visitors-heading");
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
    // The root is a labelled group in every state (drawn, loading and empty)
    await expect(canvasElement.querySelector('[role="group"]')).toHaveAttribute(
      "aria-label",
      "Visitors per month"
    );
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

/** X axis label texts, in order */
const xLabelTexts = (root: HTMLElement) =>
  Array.from(root.querySelectorAll(".recharts-xAxis-tick-labels text")).map(
    (text) => text.textContent
  );

/** `valueFormatter` formats the tooltip, the Y axis labels and the live region text */
export const ValueFormatterEverywhere: Story = {
  render: () => (
    <SampleChart showYAxis valueFormatter={(value) => `$${value}`} />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(yAxisLabels(canvasElement).texts.length).toBeGreaterThan(1)
    );
    for (const text of yAxisLabels(canvasElement).texts) {
      await expect(text.textContent).toMatch(/^\$\d+$/);
    }
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("$186")
    );
    await expect(tooltipText(canvasElement)).toHaveTextContent("$80");
    // The live region says the same as the visible tooltip
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent("Desktop $186")
    );
    await expect(liveRegion(canvasElement)).toHaveTextContent("Mobile $80");
  },
};

/** `categoryFormatter` changes the X axis labels and the category labels on the bars, not the tooltip; first and last axis label are still drawn */
export const CategoryFormatterChangesAxisAndBarLabels: Story = {
  render: () => (
    <SampleChart
      series={["desktop"]}
      showCategoryLabels
      categoryFormatter={(value) => value.toUpperCase()}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(xLabelTexts(canvasElement)).toContain("JAN"));
    await expect(xLabelTexts(canvasElement)).toContain("APR");
    await expect(labelTexts(canvasElement)).toEqual([
      "JAN",
      "FEB",
      "MAR",
      "APR",
    ]);
    await userEvent.tab();
    // The tooltip label is not changed by `categoryFormatter`
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
    );
    await expect(tooltipText(canvasElement)).not.toHaveTextContent("JAN");
  },
};

/** `tooltipLabelFormatter` changes the tooltip label and the live region, not the X axis */
export const TooltipLabelFormatterChangesTooltipOnly: Story = {
  render: () => (
    <SampleChart tooltipLabelFormatter={(label) => `Month: ${label}`} />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Month: Jan")
    );
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent("Month: Jan")
    );
    await expect(xLabelTexts(canvasElement)).toContain("Jan");
    await expect(xLabelTexts(canvasElement)).not.toContain("Month: Jan");
  },
};

/** The active point is reported by keyboard, and ends with Enter and when focus leaves */
export const ActiveDataPointByKeyboard: Story = {
  args: { onActiveDataPointChange: fn() },
  render: (args) => <SampleChart {...args} />,
  play: async ({ canvasElement, args }) => {
    const spy = args.onActiveDataPointChange as ReturnType<typeof fn>;
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(spy).toHaveBeenLastCalledWith({ index: 0, datum: data[0] })
    );
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(spy).toHaveBeenLastCalledWith({ index: 1, datum: data[1] })
    );
    // Enter hides the tooltip: no active point
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(spy).toHaveBeenLastCalledWith(undefined));
    await userEvent.keyboard("{Enter}");
    await waitFor(() =>
      expect(spy).toHaveBeenLastCalledWith({ index: 1, datum: data[1] })
    );
    // Focus leaves the chart: no active point
    await userEvent.tab();
    await waitFor(() => expect(spy).toHaveBeenLastCalledWith(undefined));
  },
};

/** Escape closes the tooltip and ends the active point; an arrow key brings it back */
export const EscapeClosesTooltip: Story = {
  args: { onActiveDataPointChange: fn() },
  render: (args) => <SampleChart {...args} />,
  play: async ({ canvasElement, args }) => {
    const spy = args.onActiveDataPointChange as ReturnType<typeof fn>;
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(tooltipText(canvasElement)).toBeNull());
    await waitFor(() => expect(spy).toHaveBeenLastCalledWith(undefined));
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Feb")
    );
    await waitFor(() =>
      expect(spy).toHaveBeenLastCalledWith({ index: 1, datum: data[1] })
    );
  },
};

/** In a dialog, the first Escape closes only the tooltip; the second one reaches the dialog */
export const EscapeInDialogClosesTooltipFirst: Story = {
  render: () => (
    <Dialog.Root defaultOpen>
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>Chart</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <SampleChart />
        </Dialog.Body>
      </Dialog.Content>
    </Dialog.Root>
  ),
  play: async () => {
    const root = document.body;
    const dialog = () => root.querySelector('[role="dialog"]');
    await waitFor(() =>
      expect(root.querySelector("svg.recharts-surface")).not.toBeNull()
    );
    await userEvent.tab();
    await waitFor(() => expect(tooltipText(root)).not.toBeNull());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(tooltipText(root)).toBeNull());
    await expect(dialog()).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog()).toBeNull());
  },
};

/** Space activates the active point; Enter still toggles the tooltip and never clicks */
export const SpaceClicksActivePoint: Story = {
  args: { onDataPointClick: fn() },
  render: (args) => <SampleChart {...args} />,
  play: async ({ canvasElement, args }) => {
    const spy = args.onDataPointClick as ReturnType<typeof fn>;
    let defaultPrevented: boolean | undefined;
    // Removed at the end of the play, so a replay does not stack listeners
    const listener = new AbortController();
    canvasElement.addEventListener(
      "keydown",
      (event) => {
        if (event.key === " ") defaultPrevented = event.defaultPrevented;
      },
      { signal: listener.signal }
    );
    await findSvg(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Feb")
    );
    await userEvent.keyboard("{Enter}");
    await expect(spy).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Feb")
    );
    await userEvent.keyboard(" ");
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));
    await expect(spy).toHaveBeenCalledWith({ index: 1, datum: data[1] });
    listener.abort();
    await expect(defaultPrevented).toBe(true);
  },
};

/** Without `onDataPointClick`, Space is not prevented (the page may scroll as usual) */
export const SpaceIsNotPreventedWithoutCallback: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    let defaultPrevented: boolean | undefined;
    // Removed at the end of the play, so a replay does not stack listeners
    const listener = new AbortController();
    canvasElement.addEventListener(
      "keydown",
      (event) => {
        if (event.key === " ") defaultPrevented = event.defaultPrevented;
      },
      { signal: listener.signal }
    );
    await findSvg(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard(" ");
    listener.abort();
    await expect(defaultPrevented).toBe(false);
  },
};

/** A click on a bar reports the row, its index and the series */
export const ClickOnBarReportsSeries: Story = {
  args: { onDataPointClick: fn() },
  render: (args) => <SampleChart {...args} />,
  play: async ({ canvasElement, args }) => {
    const spy = args.onDataPointClick as ReturnType<typeof fn>;
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 1)).toHaveLength(4));
    await userEvent.click(barsOf(canvasElement, 1)[2] as Element);
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));
    await expect(spy).toHaveBeenCalledWith({
      index: 2,
      datum: data[2],
      seriesKey: "mobile",
    });
  },
};

/** `onClick` of the chart still reaches the root element */
export const RootOnClickStillWorks: Story = {
  args: { onClick: fn(), onDataPointClick: fn() },
  render: (args) => <SampleChart {...args} />,
  play: async ({ canvasElement, args }) => {
    const spy = args.onClick as ReturnType<typeof fn>;
    await findSvg(canvasElement);
    await userEvent.click(within(canvasElement).getByTestId("chart"));
    await expect(spy).toHaveBeenCalled();
  },
};

/** `defaultActiveIndex` opens the tooltip before any interaction and announces it */
export const DefaultActiveIndex: Story = {
  render: () => <SampleChart defaultActiveIndex={2} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Mar")
    );
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent("Mar")
    );
  },
};

/** `highlightedIndex` draws that point with a dashed outline; others and the tooltip stay as before */
export const HighlightedIndex: Story = {
  render: () => <SampleChart highlightedIndex={1} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(4));
    const dashed = (series: number) =>
      barsOf(canvasElement, series).map((bar) =>
        (bar.querySelector("path") ?? bar).getAttribute("stroke-dasharray")
      );
    // Both series are highlighted at the same row (index 1), nothing else
    await expect(dashed(0).map(Boolean)).toEqual([false, true, false, false]);
    await expect(dashed(1).map(Boolean)).toEqual([false, true, false, false]);
    // The tooltip still follows the keyboard, not the highlight
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
    );
  },
};

/** Without `highlightedIndex` no bar is highlighted */
export const NoHighlightByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(4));
    for (const series of [0, 1]) {
      for (const bar of barsOf(canvasElement, series)) {
        await expect(
          (bar.querySelector("path") ?? bar).getAttribute("stroke-dasharray")
        ).toBeNull();
      }
    }
  },
};

/** Escape, then Enter: one Enter shows the tooltip again, a second Enter hides it */
export const EscapeThenEnterShowsTooltip: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(tooltipText(canvasElement)).toBeNull());
    await userEvent.keyboard("{Enter}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
    );
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(tooltipText(canvasElement)).toBeNull());
  },
};

/** A held Space key clicks once, not on every key repeat */
export const HeldSpaceClicksOnce: Story = {
  args: { onDataPointClick: fn() },
  render: (args) => <SampleChart {...args} />,
  play: async ({ canvasElement, args }) => {
    const spy = args.onDataPointClick as ReturnType<typeof fn>;
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
    );
    // A held key: one first keydown, then key repeats (`repeat: true`)
    const target = document.activeElement as Element;
    fireEvent.keyDown(target, { key: " ", repeat: false });
    fireEvent.keyDown(target, { key: " ", repeat: true });
    fireEvent.keyDown(target, { key: " ", repeat: true });
    fireEvent.keyUp(target, { key: " " });
    await expect(spy).toHaveBeenCalledTimes(1);
  },
};

/** The callbacks work when the chart has no tooltip */
export const CallbacksWorkWithoutTooltip: Story = {
  args: {
    showTooltip: false,
    onActiveDataPointChange: fn(),
    onDataPointClick: fn(),
  },
  render: (args) => <SampleChart {...args} />,
  play: async ({ canvasElement, args }) => {
    const active = args.onActiveDataPointChange as ReturnType<typeof fn>;
    const click = args.onDataPointClick as ReturnType<typeof fn>;
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(active).toHaveBeenLastCalledWith({ index: 0, datum: data[0] })
    );
    await userEvent.keyboard(" ");
    await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
  },
};
// ============================================================
// Shape and label options
// ============================================================

const box = (el: Element) => el.getBoundingClientRect();
const barPaths = (root: HTMLElement, seriesIndex: number) =>
  barsOf(root, seriesIndex).map((bar) => bar.querySelector("path") ?? bar);
const labelTexts = (root: HTMLElement) =>
  Array.from(root.querySelectorAll(".recharts-label-list text")).map(
    (text) => text.textContent
  );
const arcCount = (path: Element) =>
  (path.getAttribute("d") ?? "").match(/A/g)?.length ?? 0;

/** `orientation="horizontal"`: bars grow to the right, category names on the left */
export const HorizontalOrientation: Story = {
  render: () => <SampleChart orientation="horizontal" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(4));
    const first = box(barPaths(canvasElement, 0)[0]);
    await expect(first.width).toBeGreaterThan(first.height);
    // Category names are on the vertical axis
    const names = Array.from(
      canvasElement.querySelectorAll(".recharts-yAxis-tick-labels text")
    ).map((text) => text.textContent);
    await expect(names).toEqual(["Jan", "Feb", "Mar", "Apr"]);
    // The value axis is hidden by default
    await expect(
      canvasElement.querySelectorAll(".recharts-xAxis-tick-labels text")
    ).toHaveLength(0);
    // The grid has vertical lines only
    await expect(
      canvasElement.querySelectorAll(".recharts-cartesian-grid-horizontal line")
    ).toHaveLength(0);
    await expect(
      canvasElement.querySelectorAll(".recharts-cartesian-grid-vertical line")
        .length
    ).toBeGreaterThan(0);
  },
};

/** With `showYAxis`, a horizontal chart shows its value axis, formatted */
export const HorizontalShowsValueAxis: Story = {
  render: () => (
    <SampleChart
      orientation="horizontal"
      showYAxis
      valueFormatter={(value) => `$${value}`}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll(".recharts-xAxis-tick-labels text")
          .length
      ).toBeGreaterThan(0)
    );
    const labels = Array.from(
      canvasElement.querySelectorAll(".recharts-xAxis-tick-labels text")
    ).map((text) => text.textContent);
    for (const label of labels) await expect(label).toMatch(/^\$\d+/);
  },
};

/** In a horizontal chart, ArrowDown and ArrowUp move between categories */
export const HorizontalKeyboard: Story = {
  render: () => <SampleChart orientation="horizontal" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
    );
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Feb")
    );
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Mar")
    );
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Feb")
    );
    // Left and right do not move in this layout
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(tooltipText(canvasElement)).toHaveTextContent("Feb");
  },
};

/** Vertical bars keep ArrowLeft and ArrowRight */
export const VerticalKeyboardUnchanged: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Feb")
    );
  },
};

/** `barSize` sets the thickness of each bar in px */
export const BarSize: Story = {
  render: () => <SampleChart barSize={10} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(4));
    await expect(Math.round(box(barPaths(canvasElement, 0)[0]).width)).toBe(10);
  },
};

/** `barGap` sets the space between the bars of one group */
export const BarGap: Story = {
  render: () => <SampleChart barGap={24} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(4));
    const gap =
      box(barPaths(canvasElement, 1)[0]).left -
      box(barPaths(canvasElement, 0)[0]).right;
    await expect(Math.round(gap)).toBeGreaterThanOrEqual(22);
  },
};

/** Without `barGap` the gap is the default of the chart */
export const DefaultBarGap: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(4));
    const gap =
      box(barPaths(canvasElement, 1)[0]).left -
      box(barPaths(canvasElement, 0)[0]).right;
    await expect(Math.round(gap)).toBeLessThan(10);
  },
};

/** `barRadius` rounds all four corners of a bar */
export const BarRadius: Story = {
  render: () => <SampleChart barRadius={6} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(4));
    await expect(arcCount(barPaths(canvasElement, 0)[0])).toBe(4);
  },
};

/** Without `barRadius` the corners are square */
export const SquareCornersByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(4));
    await expect(arcCount(barPaths(canvasElement, 0)[0])).toBe(0);
  },
};

/** In a stack only the outer ends of the stack are rounded */
export const StackedBarRadius: Story = {
  render: () => <SampleChart stacked barRadius={6} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(4));
    // Two corners each: the bottom series at the bottom, the top series on top
    await expect(arcCount(barPaths(canvasElement, 0)[0])).toBe(2);
    await expect(arcCount(barPaths(canvasElement, 1)[0])).toBe(2);
  },
};

/** `showValueLabels` writes the formatted value on each bar */
export const ValueLabels: Story = {
  render: () => (
    <SampleChart showValueLabels valueFormatter={(value) => `$${value}`} />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(labelTexts(canvasElement)).toHaveLength(8));
    await expect(labelTexts(canvasElement)).toContain("$186");
    await expect(labelTexts(canvasElement)).toContain("$80");
  },
};

/** A bar that reaches the axis maximum keeps its outside value label inside the chart */
export const OutsideValueLabelsHaveRoom: Story = {
  render: () => (
    <Box width="600px">
      {(["horizontal", "vertical"] as const).map((orientation) => (
        <BarChart
          key={orientation}
          data={[{ month: "Jan", desktop: 100 }]}
          config={config}
          xAxisKey="month"
          series={["desktop"]}
          orientation={orientation}
          showValueLabels
          showYAxis
          aria-label={orientation}
          isAnimationActive={false}
          data-testid={orientation}
        />
      ))}
    </Box>
  ),
  play: async ({ canvasElement }) => {
    for (const orientation of ["horizontal", "vertical"]) {
      const root = within(canvasElement).getByTestId(orientation);
      await findSvg(root);
      await waitFor(() =>
        expect(root.querySelectorAll(".recharts-label-list text")).toHaveLength(
          1
        )
      );
      const svg = root
        .querySelector("svg.recharts-surface")!
        .getBoundingClientRect();
      const label = root
        .querySelector(".recharts-label-list text")!
        .getBoundingClientRect();
      await expect(label.right).toBeLessThanOrEqual(svg.right);
      await expect(label.top).toBeGreaterThanOrEqual(svg.top);
    }
  },
};

/** Without `showValueLabels` no label is drawn */
export const NoValueLabelsByDefault: Story = {
  render: () => <SampleChart />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(4));
    await expect(labelTexts(canvasElement)).toHaveLength(0);
  },
};

/** Value labels also work on a stack and on horizontal bars */
export const ValueLabelsStackedAndHorizontal: Story = {
  render: () => (
    <SampleChart stacked orientation="horizontal" showValueLabels />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(labelTexts(canvasElement)).toHaveLength(8));
  },
};

/** `showCategoryLabels` writes the category name inside a horizontal bar */
export const CategoryLabelsHorizontal: Story = {
  render: () => (
    <SampleChart
      orientation="horizontal"
      series={["desktop"]}
      showCategoryLabels
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(labelTexts(canvasElement)).toHaveLength(4));
    await expect(labelTexts(canvasElement)).toEqual([
      "Jan",
      "Feb",
      "Mar",
      "Apr",
    ]);
    // The label starts inside the bar, at its left end
    const bar = box(barPaths(canvasElement, 0)[0]);
    const label = box(
      canvasElement.querySelector(".recharts-label-list text")!
    );
    await expect(label.left).toBeGreaterThanOrEqual(bar.left);
    await expect(label.right).toBeLessThanOrEqual(bar.right);
  },
};

/** Category labels on vertical bars sit above the bar */
export const CategoryLabelsVertical: Story = {
  render: () => <SampleChart series={["desktop"]} showCategoryLabels />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(labelTexts(canvasElement)).toHaveLength(4));
    await expect(labelTexts(canvasElement)[0]).toBe("Jan");
  },
};

/** The new props leave the tooltip and the live region as they are */
export const ShapeOptionsKeepTooltip: Story = {
  render: () => (
    <SampleChart
      orientation="horizontal"
      barRadius={4}
      barSize={14}
      showValueLabels
    />
  ),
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
// ============================================================
// Config icons
// ============================================================

const iconConfig = {
  desktop: {
    label: "Desktop",
    palette: "ctviolet",
    icon: (
      <svg
        data-testid="desktop-icon"
        viewBox="0 0 10 10"
        width="10"
        height="10"
      >
        <circle cx="5" cy="5" r="5" fill="currentColor" />
      </svg>
    ),
  },
  mobile: { label: "Mobile", palette: "orange" },
} as const;

/** An `icon` replaces the swatch in the legend, in the series color; the label stays */
export const ConfigIconInLegend: Story = {
  render: () => <SampleChart config={iconConfig} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    const items = canvasElement.querySelectorAll("li");
    await expect(items).toHaveLength(2);
    const [desktop, mobile] = Array.from(items);
    // The icon is there, hidden from assistive technology, and the label stays
    const icon = within(desktop as HTMLElement).getByTestId("desktop-icon");
    await expect(icon.closest("[aria-hidden='true']")).not.toBeNull();
    await expect(desktop).toHaveTextContent("Desktop");
    await expect(
      getComputedStyle(icon.closest("[aria-hidden='true']")!).color
    ).toBe(
      getComputedStyle(
        (desktop as HTMLElement).querySelector("[aria-hidden='true']")!
      ).color
    );
    // A series without an icon keeps the color swatch
    await expect(mobile.querySelector("svg")).toBeNull();
    await expect(
      getComputedStyle(mobile.querySelector("[aria-hidden='true']")!)
        .backgroundColor
    ).not.toBe("rgba(0, 0, 0, 0)");
  },
};

/** The tooltip shows the icon too, and the live region says the same as before */
export const ConfigIconInTooltip: Story = {
  render: () => <SampleChart config={iconConfig} />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Desktop186")
    );
    await expect(
      within(tooltipText(canvasElement) as HTMLElement).getByTestId(
        "desktop-icon"
      )
    ).toBeInTheDocument();
    await expect(liveRegion(canvasElement)).toHaveTextContent(
      "Jan, Desktop 186, Mobile 80"
    );
  },
};

/** An inline config with an icon element can re-render without error */
export const ConfigIconSurvivesRerender: Story = {
  render: () => {
    const Wrapper = () => {
      const [count, setCount] = useState(0);
      return (
        <>
          <button onClick={() => setCount(count + 1)}>Rerender {count}</button>
          <SampleChart
            config={{
              desktop: {
                label: "Desktop",
                icon: <span data-testid="inline-icon">*</span>,
              },
              mobile: { label: "Mobile" },
            }}
          />
        </>
      );
    };
    return <Wrapper />;
  },
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.click(within(canvasElement).getByRole("button"));
    await userEvent.click(within(canvasElement).getByRole("button"));
    await expect(
      within(canvasElement).getByTestId("inline-icon")
    ).toBeInTheDocument();
  },
};
// ============================================================
// Category and sign colors
// ============================================================

const signData = [
  { month: "Jan", desktop: 186 },
  { month: "Feb", desktop: -80 },
  { month: "Mar", desktop: 237 },
];
const categoryConfig = {
  Jan: { label: "January", palette: "ctviolet" },
  Feb: { label: "February", palette: "orange" },
  Mar: { label: "March", palette: "teal" },
} as const;
const fillsOf = (root: HTMLElement) =>
  barPaths(root, 0).map((path) => path.getAttribute("fill"));

/** `colorByCategory` colors each bar by its category, and the legend lists the categories */
export const ColorByCategory: Story = {
  render: () => (
    <SampleChart
      data={signData}
      series={["desktop"]}
      config={categoryConfig}
      colorByCategory
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(3));
    await expect(fillsOf(canvasElement)).toEqual([
      "var(--nimbus-colors-ctviolet-9)",
      "var(--nimbus-colors-orange-9)",
      "var(--nimbus-colors-teal-9)",
    ]);
    const items = Array.from(canvasElement.querySelectorAll("li")).map(
      (item) => item.textContent
    );
    await expect(items).toEqual(["January", "February", "March"]);
  },
};

/** With `colorByCategory` the tooltip shows the category and the value */
export const ColorByCategoryTooltip: Story = {
  render: () => (
    <SampleChart
      data={signData}
      series={["desktop"]}
      config={categoryConfig}
      colorByCategory
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("January186")
    );
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("February-80")
    );
    await expect(liveRegion(canvasElement)).toHaveTextContent("February -80");
  },
};

/** `colorByCategory` is ignored with more than one series, with a warning */
export const ColorByCategoryNeedsOneSeries: Story = {
  render: () => <SampleChart colorByCategory />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(4));
    await expect(fillsOf(canvasElement)[0]).toBe(
      "var(--nimbus-colors-ctviolet-9)"
    );
    await expect(canvasElement.querySelectorAll("li")).toHaveLength(2);
  },
};

/** `negativePalette` colors the bars below zero */
export const NegativePalette: Story = {
  render: () => (
    <SampleChart
      data={signData}
      series={["desktop"]}
      config={{ desktop: { label: "Desktop", palette: "ctviolet" } }}
      negativePalette="red"
      showLegend
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(3));
    await expect(fillsOf(canvasElement)).toEqual([
      "var(--nimbus-colors-ctviolet-9)",
      "var(--nimbus-colors-red-9)",
      "var(--nimbus-colors-ctviolet-9)",
    ]);
    // The legend lists the series only
    await expect(canvasElement.querySelectorAll("li")).toHaveLength(1);
  },
};

/** In a stack, a value label uses the contrast color of its segment, not the grey of the other chart labels */
export const StackedValueLabelsUseContrastColor: Story = {
  render: () => (
    <SampleChart
      data={signData}
      series={["desktop"]}
      config={{ desktop: { label: "Desktop", palette: "gold" } }}
      stacked
      negativePalette="red"
      showValueLabels
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(labelTexts(canvasElement)).toHaveLength(3));
    // The color that is drawn, not the attribute: the chart recipe sets the
    // fill of every label, and the labels in a stack must not get that grey
    const grey = getComputedStyle(
      canvasElement.querySelector(
        ".recharts-cartesian-axis-tick-value"
      ) as Element
    ).fill;
    const labels = Array.from(
      canvasElement.querySelectorAll(".recharts-label")
    );
    await expect(labels).toHaveLength(3);
    for (const label of labels) {
      await expect(getComputedStyle(label).fill).not.toBe(grey);
    }
  },
};

/** For a negative value, `negativePalette` wins over `colorByCategory` */
export const NegativePaletteWinsOverCategory: Story = {
  render: () => (
    <SampleChart
      data={signData}
      series={["desktop"]}
      config={categoryConfig}
      colorByCategory
      negativePalette="red"
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(3));
    await expect(fillsOf(canvasElement)).toEqual([
      "var(--nimbus-colors-ctviolet-9)",
      "var(--nimbus-colors-red-9)",
      "var(--nimbus-colors-teal-9)",
    ]);
  },
};

/** Without the two props every bar of a series has the series color */
export const SeriesColorByDefault: Story = {
  render: () => (
    <SampleChart
      data={signData}
      series={["desktop"]}
      config={{ desktop: { label: "Desktop", palette: "ctviolet" } }}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(3));
    await expect(new Set(fillsOf(canvasElement)).size).toBe(1);
  },
};

/** Category labels in horizontal bars use the text color of each bar color */
export const CategoryLabelColorFollowsBar: Story = {
  render: () => (
    <SampleChart
      data={signData}
      series={["desktop"]}
      config={categoryConfig}
      colorByCategory
      orientation="horizontal"
      showCategoryLabels
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(labelTexts(canvasElement)).toHaveLength(3));
    const fills = Array.from(
      canvasElement.querySelectorAll(".recharts-label-list text")
    ).map((text) => text.getAttribute("style"));
    await expect(fills[0]).toContain("ctviolet-contrast");
    await expect(fills[1]).toContain("orange-contrast");
  },
};

/** A highlighted bar keeps its rounded corners, also in a horizontal chart */
export const HighlightKeepsRadius: Story = {
  render: () => (
    <SampleChart
      orientation="horizontal"
      barRadius={6}
      highlightedIndex={1}
      series={["desktop"]}
    />
  ),
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await waitFor(() => expect(barsOf(canvasElement, 0)).toHaveLength(4));
    const paths = barPaths(canvasElement, 0);
    // Every bar is rounded, and only bar 1 has the dashed outline
    for (const path of paths) await expect(arcCount(path)).toBe(4);
    await expect(
      paths.map((path) => Boolean(path.getAttribute("stroke-dasharray")))
    ).toEqual([false, true, false, false]);
  },
};

/** In a horizontal chart, ArrowDown shows the tooltip again after Escape */
export const HorizontalEscapeThenArrowDown: Story = {
  render: () => <SampleChart orientation="horizontal" />,
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Jan")
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(tooltipText(canvasElement)).toBeNull());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(tooltipText(canvasElement)).toHaveTextContent("Feb")
    );
  },
};

/** A consumer `onKeyDownCapture` still runs on a horizontal chart */
export const HorizontalKeepsConsumerKeyHandler: Story = {
  render: () => {
    const onKeyDownCapture = fn();
    (window as unknown as { __capture: unknown }).__capture = onKeyDownCapture;
    return (
      <SampleChart
        orientation="horizontal"
        onKeyDownCapture={onKeyDownCapture}
      />
    );
  },
  play: async ({ canvasElement }) => {
    await findSvg(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    const spy = (window as unknown as { __capture: ReturnType<typeof fn> })
      .__capture;
    await waitFor(() => expect(spy).toHaveBeenCalled());
  },
};
