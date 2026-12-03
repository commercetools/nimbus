import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { BarChart, NimbusProvider } from "@commercetools/nimbus";

/**
 * @docs-section legend
 * @docs-title Legend Tests
 * @docs-description Check the series labels in the legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 1
 */
describe("BarChart - Legend", () => {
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
        <BarChart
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
        <BarChart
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
        <BarChart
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
describe("BarChart - Empty state", () => {
  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("shows the empty text for an empty data array", () => {
    render(
      <NimbusProvider>
        <BarChart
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
describe("BarChart - Loading state", () => {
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
        <BarChart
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
 * @docs-description Check that a BarChart with a Y axis and a value format renders with its name and legend. The drawn labels need a browser, because JSDOM has no layout
 * @docs-order 4
 */
describe("BarChart - Y axis", () => {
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
        <BarChart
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
 * @docs-description Check that the chart renders with the click, change and default point props. Clicks on bars and the open tooltip need a browser test, because JSDOM has no layout
 * @docs-order 5
 */
describe("BarChart - Events and default point", () => {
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
        <BarChart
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
 * @docs-section horizontal
 * @docs-title Horizontal Bars Tests
 * @docs-description Check that a horizontal chart renders with its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 6
 */
describe("BarChart - Horizontal bars", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("renders with orientation horizontal and shows the legend", () => {
    render(
      <NimbusProvider>
        <BarChart
          aria-label="Visitors per month, horizontal"
          data={data}
          xAxisKey="month"
          series={["desktop", "mobile"]}
          config={config}
          orientation="horizontal"
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors per month, horizontal" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
  });
});

/**
 * @docs-section bar-size
 * @docs-title Bar Size, Gap and Radius Tests
 * @docs-description Check that the chart renders with barSize, barGap and barRadius, with its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 7
 */
describe("BarChart - Bar size, gap and radius", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("renders with barSize, barGap and barRadius", () => {
    render(
      <NimbusProvider>
        <BarChart
          aria-label="Visitors per month, thick bars"
          data={data}
          xAxisKey="month"
          series={["desktop", "mobile"]}
          config={config}
          barSize={20}
          barGap={8}
          barRadius={4}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors per month, thick bars" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
  });
});

/**
 * @docs-section labels
 * @docs-title Bar Labels Tests
 * @docs-description Check that the chart renders with value and category labels, with its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 8
 */
describe("BarChart - Labels on bars", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("renders with showValueLabels and showCategoryLabels", () => {
    render(
      <NimbusProvider>
        <BarChart
          aria-label="Visitors per month, with labels"
          data={data}
          xAxisKey="month"
          series={["desktop", "mobile"]}
          config={config}
          showValueLabels
          showCategoryLabels
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors per month, with labels" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
  });
});

/**
 * @docs-section colors
 * @docs-title Colors by Category and Sign Tests
 * @docs-description Check that the legend lists the categories, and that the negative color is not added to the legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 9
 */
describe("BarChart - Colors by category and sign", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: -80, mobile: 200 },
    { month: "Mar", desktop: 237, mobile: 120 },
  ];

  const categoryConfig = {
    Jan: { label: "January", palette: "ctviolet" },
    Feb: { label: "February", palette: "orange" },
    Mar: { label: "March", palette: "teal" },
  } as const;

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("lists the categories in the legend with colorByCategory", () => {
    render(
      <NimbusProvider>
        <BarChart
          aria-label="Desktop visitors, by month"
          data={data}
          xAxisKey="month"
          series={["desktop"]}
          config={categoryConfig}
          colorByCategory
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Desktop visitors, by month" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
    expect(within(legend).getByText("January")).toBeInTheDocument();
  });

  it("does not add the negative color to the legend", () => {
    render(
      <NimbusProvider>
        <BarChart
          aria-label="Visitors per month, by sign"
          data={data}
          xAxisKey="month"
          series={["desktop", "mobile"]}
          config={config}
          negativePalette="red"
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors per month, by sign" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
  });
});

/**
 * @docs-section icons
 * @docs-title Config Icon Tests
 * @docs-description Check that a series with an icon keeps its label in the legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 10
 */
describe("BarChart - Config icons", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: {
      label: "Desktop",
      palette: "ctviolet",
      icon: (
        <svg viewBox="0 0 10 10" width="10" height="10">
          <circle cx="5" cy="5" r="5" fill="currentColor" />
        </svg>
      ),
    },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("keeps the label of a series with an icon in the legend", () => {
    render(
      <NimbusProvider>
        <BarChart
          aria-label="Visitors per month, with icons"
          data={data}
          xAxisKey="month"
          series={["desktop", "mobile"]}
          config={config}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors per month, with icons" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Desktop")).toBeInTheDocument();
  });
});

/**
 * @docs-section tooltip-and-legend
 * @docs-title Tooltip and Legend Options Tests
 * @docs-description Check that the chart renders with the legend, tooltip and custom content options, with its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 11
 */
describe("BarChart - Tooltip and legend options", () => {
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
        <BarChart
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
