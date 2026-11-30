import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { AreaChart, NimbusProvider } from "@commercetools/nimbus";

/**
 * @docs-section legend
 * @docs-title Legend Tests
 * @docs-description Check the series labels in the legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 1
 */
describe("AreaChart - Legend", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("shows the label of each series in the legend", () => {
    render(
      <NimbusProvider>
        <AreaChart
          aria-label="Visitors per month"
          data={data}
          xAxisKey="month"
          series={["desktop", "mobile"]}
          config={config}
        />
      </NimbusProvider>
    );

    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Desktop")).toBeInTheDocument();
    expect(within(legend).getByText("Mobile")).toBeInTheDocument();
  });

  it("hides the legend of a single series unless showLegend is set", () => {
    const { rerender } = render(
      <NimbusProvider>
        <AreaChart
          aria-label="Desktop visitors"
          data={data}
          xAxisKey="month"
          series={["desktop"]}
          config={config}
        />
      </NimbusProvider>
    );

    expect(screen.queryByRole("list")).not.toBeInTheDocument();

    rerender(
      <NimbusProvider>
        <AreaChart
          aria-label="Desktop visitors"
          data={data}
          xAxisKey="month"
          series={["desktop"]}
          showLegend
          config={config}
        />
      </NimbusProvider>
    );

    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getByText("Desktop")).toBeInTheDocument();
  });
});

/**
 * @docs-section empty-state
 * @docs-title Empty State Tests
 * @docs-description Check the text and the accessible name when there is no data
 * @docs-order 2
 */
describe("AreaChart - Empty state", () => {
  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("shows the empty text for an empty data array", () => {
    render(
      <NimbusProvider>
        <AreaChart
          aria-label="Visitors per month"
          data={[]}
          xAxisKey="month"
          series={["desktop"]}
          config={config}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors per month" })
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("No data to display");
  });
});

/**
 * @docs-section loading-state
 * @docs-title Loading State Tests
 * @docs-description Check that the chart is marked as busy while it loads
 * @docs-order 3
 */
describe("AreaChart - Loading state", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("marks the chart as busy and keeps its accessible name", () => {
    render(
      <NimbusProvider>
        <AreaChart
          aria-label="Visitors per month"
          data={data}
          xAxisKey="month"
          series={["desktop"]}
          config={config}
          isLoading
        />
      </NimbusProvider>
    );

    const chart = screen.getByRole("group", { name: "Visitors per month" });
    expect(chart).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("No data to display")).not.toBeInTheDocument();
  });
});

/**
 * @docs-section y-axis
 * @docs-title Y Axis and Number Format Tests
 * @docs-description Check that a AreaChart with a Y axis and a value format renders with its name and legend. The drawn labels need a browser, because JSDOM has no layout
 * @docs-order 4
 */
describe("AreaChart - Y axis", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("renders with showYAxis and valueFormatter", () => {
    render(
      <NimbusProvider>
        <AreaChart
          aria-label="Visitors per month, with a Y axis"
          data={data}
          xAxisKey="month"
          series={["desktop", "mobile"]}
          config={config}
          showYAxis
          valueFormatter={(value) => `$${value}`}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors per month, with a Y axis" })
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("list")).getAllByRole("listitem")
    ).toHaveLength(2);
  });
});

/**
 * @docs-section events
 * @docs-title Events and Default Point Tests
 * @docs-description Check that the chart renders with the click, change and default point props. Clicks on the chart and the open tooltip need a browser test, because JSDOM has no layout
 * @docs-order 5
 */
describe("AreaChart - Events and default point", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("renders with onDataPointClick, onActiveDataPointChange and defaultActiveIndex", () => {
    render(
      <NimbusProvider>
        <AreaChart
          aria-label="Visitors per month, with events"
          data={data}
          xAxisKey="month"
          series={["desktop", "mobile"]}
          config={config}
          onDataPointClick={vi.fn()}
          onActiveDataPointChange={vi.fn()}
          defaultActiveIndex={1}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors per month, with events" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Desktop")).toBeInTheDocument();
    expect(within(legend).getByText("Mobile")).toBeInTheDocument();
  });
});

/**
 * @docs-section curve-types
 * @docs-title Curve Type Tests
 * @docs-description Check that the chart renders with a curve type, with its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 6
 */
describe("AreaChart - Curve types", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("renders with curve set to step", () => {
    render(
      <NimbusProvider>
        <AreaChart
          aria-label="Visitors per month, step curve"
          data={data}
          xAxisKey="month"
          series={["desktop", "mobile"]}
          config={config}
          curve="step"
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors per month, step curve" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Desktop")).toBeInTheDocument();
    expect(within(legend).getByText("Mobile")).toBeInTheDocument();
  });
});

/**
 * @docs-section fill
 * @docs-title Fill Tests
 * @docs-description Check that the chart renders with a solid fill, with its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 7
 */
describe("AreaChart - Fill", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("renders with areaFill set to solid", () => {
    render(
      <NimbusProvider>
        <AreaChart
          aria-label="Visitors per month, solid fill"
          data={data}
          xAxisKey="month"
          series={["desktop", "mobile"]}
          config={config}
          areaFill="solid"
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors per month, solid fill" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Desktop")).toBeInTheDocument();
    expect(within(legend).getByText("Mobile")).toBeInTheDocument();
  });
});

/**
 * @docs-section missing-values
 * @docs-title Missing Values Tests
 * @docs-description Check that the chart renders with connectNulls, with its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 8
 */
describe("AreaChart - Missing values", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: null, mobile: 200 },
    { month: "Mar", desktop: 237, mobile: 120 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("renders with connectNulls", () => {
    render(
      <NimbusProvider>
        <AreaChart
          aria-label="Visitors per month, connected"
          data={data}
          xAxisKey="month"
          series={["desktop", "mobile"]}
          config={config}
          connectNulls
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors per month, connected" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Desktop")).toBeInTheDocument();
    expect(within(legend).getByText("Mobile")).toBeInTheDocument();
  });
});

/**
 * @docs-section percent-stacking
 * @docs-title Percent Stacking Tests
 * @docs-description Check that the chart renders with percent stacking and a Y axis, with its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 9
 */
describe("AreaChart - Percent stacking", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("renders with stacked set to percent and showYAxis", () => {
    render(
      <NimbusProvider>
        <AreaChart
          aria-label="Share of visitors per month"
          data={data}
          xAxisKey="month"
          series={["desktop", "mobile"]}
          config={config}
          stacked="percent"
          showYAxis
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Share of visitors per month" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Desktop")).toBeInTheDocument();
    expect(within(legend).getByText("Mobile")).toBeInTheDocument();
  });
});

/**
 * @docs-section tooltip-and-legend
 * @docs-title Tooltip and Legend Options Tests
 * @docs-description Check that the chart renders with the legend, tooltip and custom content options, with its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 10
 */
describe("AreaChart - Tooltip and legend options", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("renders with legendPosition, tooltipIndicator, showTooltipLabel and renderTooltipContent", () => {
    render(
      <NimbusProvider>
        <AreaChart
          aria-label="Visitors per month, with options"
          data={data}
          xAxisKey="month"
          series={["desktop", "mobile"]}
          config={config}
          legendPosition="top"
          tooltipIndicator="dashed"
          showTooltipLabel={false}
          renderTooltipContent={({ items }) => (
            <span>{items.length} values</span>
          )}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors per month, with options" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
  });
});
