import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { Chart, NimbusProvider, Text } from "@commercetools/nimbus";

/**
 * @docs-section legend
 * @docs-title Legend Tests
 * @docs-description Check the series labels in the legend of a composed chart. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 1
 */
describe("Chart - Legend", () => {
  const data = [
    { month: "Jan", orders: 186, trend: 150 },
    { month: "Feb", orders: 305, trend: 220 },
  ];

  const config = {
    orders: { label: "Orders", palette: "ctviolet" },
    trend: { label: "Trend", palette: "orange" },
  } as const;

  const MixedChart = (props: { isLoading?: boolean; rows?: typeof data }) => (
    <NimbusProvider>
      <Chart.Root
        aria-label="Orders and trend per month"
        data={props.rows ?? data}
        config={config}
        isLoading={props.isLoading}
      >
        <Chart.Plot>
          <Chart.Grid />
          <Chart.XAxis dataKey="month" />
          <Chart.Tooltip />
          <Chart.Bar dataKey="orders" />
          <Chart.Line dataKey="trend" />
        </Chart.Plot>
      </Chart.Root>
    </NimbusProvider>
  );

  it("lists every series of the chart in the legend", () => {
    render(<MixedChart />);

    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Orders")).toBeInTheDocument();
    expect(within(legend).getByText("Trend")).toBeInTheDocument();
  });
});

/**
 * @docs-section empty-state
 * @docs-title Empty State Tests
 * @docs-description Check the text and the accessible name when there is no data
 * @docs-order 2
 */
describe("Chart - Empty state", () => {
  const data = [
    { month: "Jan", orders: 186, trend: 150 },
    { month: "Feb", orders: 305, trend: 220 },
  ];

  const config = {
    orders: { label: "Orders", palette: "ctviolet" },
    trend: { label: "Trend", palette: "orange" },
  } as const;

  const MixedChart = (props: { isLoading?: boolean; rows?: typeof data }) => (
    <NimbusProvider>
      <Chart.Root
        aria-label="Orders and trend per month"
        data={props.rows ?? data}
        config={config}
        isLoading={props.isLoading}
      >
        <Chart.Plot>
          <Chart.Grid />
          <Chart.XAxis dataKey="month" />
          <Chart.Tooltip />
          <Chart.Bar dataKey="orders" />
          <Chart.Line dataKey="trend" />
        </Chart.Plot>
      </Chart.Root>
    </NimbusProvider>
  );

  it("shows the empty text for an empty data array", () => {
    render(<MixedChart rows={[]} />);

    expect(
      screen.getByRole("group", { name: "Orders and trend per month" })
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
describe("Chart - Loading state", () => {
  const data = [
    { month: "Jan", orders: 186, trend: 150 },
    { month: "Feb", orders: 305, trend: 220 },
  ];

  const config = {
    orders: { label: "Orders", palette: "ctviolet" },
    trend: { label: "Trend", palette: "orange" },
  } as const;

  const MixedChart = (props: { isLoading?: boolean; rows?: typeof data }) => (
    <NimbusProvider>
      <Chart.Root
        aria-label="Orders and trend per month"
        data={props.rows ?? data}
        config={config}
        isLoading={props.isLoading}
      >
        <Chart.Plot>
          <Chart.Grid />
          <Chart.XAxis dataKey="month" />
          <Chart.Tooltip />
          <Chart.Bar dataKey="orders" />
          <Chart.Line dataKey="trend" />
        </Chart.Plot>
      </Chart.Root>
    </NimbusProvider>
  );

  it("marks the chart as busy and keeps its accessible name", () => {
    render(<MixedChart isLoading />);

    const chart = screen.getByRole("group", {
      name: "Orders and trend per month",
    });
    expect(chart).toHaveAttribute("aria-busy", "true");
  });
});

/**
 * @docs-section y-axis
 * @docs-title Y Axis and Number Format Tests
 * @docs-description Check that a composed chart with Chart.YAxis and a value format renders with its name and legend. The drawn labels need a browser, because JSDOM has no layout
 * @docs-order 4
 */
describe("Chart - Y axis and number formats", () => {
  const data = [
    { month: "Jan", orders: 186, trend: 150 },
    { month: "Feb", orders: 305, trend: 220 },
  ];

  const config = {
    orders: { label: "Orders", palette: "ctviolet" },
    trend: { label: "Trend", palette: "orange" },
  } as const;

  it("renders with Chart.YAxis and valueFormatter", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Revenue per month, with a Y axis"
          data={data}
          config={config}
          valueFormatter={(value) => `$${value}`}
        >
          <Chart.Plot>
            <Chart.XAxis dataKey="month" />
            <Chart.YAxis tickCount={4} />
            <Chart.Tooltip />
            <Chart.Bar dataKey="orders" />
            <Chart.Line dataKey="trend" />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Revenue per month, with a Y axis" })
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("list")).getAllByRole("listitem")
    ).toHaveLength(2);
  });
});

/**
 * @docs-section interaction
 * @docs-title Interaction Tests
 * @docs-description Check that a composed chart with click handlers and a default point keeps its name and legend. Clicks and the open tooltip need a browser, because JSDOM has no layout
 * @docs-order 5
 */
describe("Chart - Interaction", () => {
  const data = [
    { month: "Jan", orders: 186, trend: 150 },
    { month: "Feb", orders: 305, trend: 220 },
  ];

  const config = {
    orders: { label: "Orders", palette: "ctviolet" },
    trend: { label: "Trend", palette: "orange" },
  } as const;

  it("renders the default point and the click handlers with the name and legend", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Orders and trend per month, with a default point"
          data={data}
          config={config}
          defaultActiveIndex={1}
          onActiveDataPointChange={vi.fn()}
          onDataPointClick={vi.fn()}
        >
          <Chart.Plot>
            <Chart.Grid />
            <Chart.XAxis dataKey="month" />
            <Chart.Tooltip />
            <Chart.Bar dataKey="orders" />
            <Chart.Line dataKey="trend" />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Orders and trend per month, with a default point",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Orders")).toBeInTheDocument();
    expect(within(legend).getByText("Trend")).toBeInTheDocument();
  });
});

/**
 * @docs-section percent-stacks
 * @docs-title Percent Stack Tests
 * @docs-description Check that a composed chart with a percent stack and a Y axis keeps its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 6
 */
describe("Chart - Percent stacks", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("renders the percent stack with its name and legend", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Share of visitors per month, desktop and mobile"
          data={data}
          config={config}
        >
          <Chart.Plot stackMode="percent">
            <Chart.Grid />
            <Chart.XAxis dataKey="month" />
            <Chart.YAxis tickCount={5} />
            <Chart.Tooltip />
            <Chart.Area dataKey="desktop" stacked />
            <Chart.Area dataKey="mobile" stacked />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Share of visitors per month, desktop and mobile",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Desktop")).toBeInTheDocument();
    expect(within(legend).getByText("Mobile")).toBeInTheDocument();
  });
});

/**
 * @docs-section bar-size
 * @docs-title Bar Size and Corner Tests
 * @docs-description Check that a composed chart with stacked bars, a bar size and a corner radius keeps its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 7
 */
describe("Chart - Bar size and corners", () => {
  const data = [
    { month: "Jan", desktop: 186, mobile: 80 },
    { month: "Feb", desktop: 305, mobile: 200 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("renders the stacked bars with their name and legend", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Visitors per month, stacked bars with round corners"
          data={data}
          config={config}
        >
          <Chart.Plot>
            <Chart.Grid />
            <Chart.XAxis dataKey="month" />
            <Chart.Tooltip />
            <Chart.Bar dataKey="desktop" stacked barSize={32} barRadius={6} />
            <Chart.Bar dataKey="mobile" stacked barSize={32} barRadius={6} />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Visitors per month, stacked bars with round corners",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Desktop")).toBeInTheDocument();
    expect(within(legend).getByText("Mobile")).toBeInTheDocument();
  });
});

/**
 * @docs-section value-and-category-labels
 * @docs-title Value and Category Label Tests
 * @docs-description Check that a composed chart with value and category labels on its bars and line keeps its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 8
 */
describe("Chart - Value and category labels", () => {
  const data = [
    { month: "Jan", orders: 86, trend: 150 },
    { month: "Feb", orders: 105, trend: 170 },
  ];

  const config = {
    orders: { label: "Orders", palette: "ctviolet" },
    trend: { label: "Trend", palette: "orange" },
  } as const;

  it("renders the labels with the name and legend", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Orders and trend per month, with labels"
          data={data}
          config={config}
        >
          <Chart.Plot>
            <Chart.Grid />
            <Chart.XAxis dataKey="month" />
            <Chart.Tooltip />
            <Chart.Bar
              dataKey="orders"
              showValueLabels
              showCategoryLabels
              categoryKey="month"
            />
            <Chart.Line
              dataKey="trend"
              showValueLabels
              showCategoryLabels
              categoryKey="month"
            />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Orders and trend per month, with labels",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Orders")).toBeInTheDocument();
    expect(within(legend).getByText("Trend")).toBeInTheDocument();
  });
});

/**
 * @docs-section bar-colors
 * @docs-title Bar Color Tests
 * @docs-description Check that a composed chart with bars colored by category and a negative color keeps its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 9
 */
describe("Chart - Bar colors by category", () => {
  const data = [
    { month: "Jan", quarter: "Q1", change: 120 },
    { month: "Feb", quarter: "Q1", change: -40 },
    { month: "Apr", quarter: "Q2", change: 150 },
    { month: "May", quarter: "Q2", change: -20 },
  ];

  const config = {
    Q1: { label: "Q1", palette: "ctviolet" },
    Q2: { label: "Q2", palette: "teal" },
  } as const;

  it("lists the categories in the legend and keeps the name", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Change per month, by quarter"
          data={data}
          config={config}
          series={["Q1", "Q2"]}
        >
          <Chart.Plot>
            <Chart.Grid />
            <Chart.XAxis dataKey="month" />
            <Chart.Tooltip />
            <Chart.Bar
              dataKey="change"
              colorByCategory
              categoryKey="quarter"
              negativePalette="red"
            />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Change per month, by quarter" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Q1")).toBeInTheDocument();
    expect(within(legend).getByText("Q2")).toBeInTheDocument();
  });
});

/**
 * @docs-section line-dots-and-curves
 * @docs-title Line Curve and Dot Tests
 * @docs-description Check that a composed line with a linear curve, dots and a gap keeps its name. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 10
 */
describe("Chart - Line curves and dots", () => {
  const data = [
    { month: "Jan", trend: 150 },
    { month: "Feb", trend: 220 },
    { month: "Mar", trend: null },
    { month: "Apr", trend: 240 },
  ];

  const config = {
    trend: { label: "Trend", palette: "orange" },
  } as const;

  it("renders the line with its name", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Trend per month, with a missing month"
          data={data}
          config={config}
        >
          <Chart.Plot>
            <Chart.Grid />
            <Chart.XAxis dataKey="month" />
            <Chart.Tooltip />
            <Chart.Line
              dataKey="trend"
              curve="linear"
              showDots
              dotSize={5}
              connectNulls
            />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Trend per month, with a missing month",
      })
    ).toBeInTheDocument();
  });
});

/**
 * @docs-section custom-marks
 * @docs-title Custom Mark Tests
 * @docs-description Check that a composed line with a render function for its points keeps its name. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 11
 */
describe("Chart - Custom marks", () => {
  const data = [
    { month: "Jan", trend: 150 },
    { month: "Feb", trend: 220 },
    { month: "Mar", trend: 260 },
  ];

  const config = {
    trend: { label: "Trend", palette: "orange" },
  } as const;

  it("renders the custom marks with the name", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Trend per month, highest month marked"
          data={data}
          config={config}
        >
          <Chart.Plot>
            <Chart.Grid />
            <Chart.XAxis dataKey="month" />
            <Chart.Tooltip />
            <Chart.Line
              dataKey="trend"
              renderDot={(point) => (
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={6}
                  fill="none"
                  stroke={point.color}
                  strokeWidth={3}
                />
              )}
            />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Trend per month, highest month marked",
      })
    ).toBeInTheDocument();
  });
});

/**
 * @docs-section area-fill
 * @docs-title Area Fill Tests
 * @docs-description Check that a composed chart with a solid area and a joined gap keeps its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 12
 */
describe("Chart - Area fill", () => {
  const data = [
    { month: "Jan", visitors: 186, signups: 40 },
    { month: "Feb", visitors: 305, signups: null },
    { month: "Mar", visitors: 237, signups: 60 },
  ];

  const config = {
    visitors: { label: "Visitors", palette: "ctviolet" },
    signups: { label: "Sign-ups", palette: "teal" },
  } as const;

  it("renders the areas with the name and legend", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Visitors and sign-ups per month"
          data={data}
          config={config}
        >
          <Chart.Plot>
            <Chart.Grid />
            <Chart.XAxis dataKey="month" />
            <Chart.Tooltip />
            <Chart.Area dataKey="visitors" areaFill="solid" curve="linear" />
            <Chart.Area dataKey="signups" connectNulls />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors and sign-ups per month" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Visitors")).toBeInTheDocument();
    expect(within(legend).getByText("Sign-ups")).toBeInTheDocument();
  });
});

/**
 * @docs-section legend-icons
 * @docs-title Legend Icon Tests
 * @docs-description Check that a composed chart whose series have icons keeps its name, and that the legend still lists each series by its text label. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 13
 */
describe("Chart - Legend icons", () => {
  const data = [
    { month: "Jan", orders: 186, trend: 150 },
    { month: "Feb", orders: 305, trend: 220 },
  ];

  const icon = (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor">
      <circle cx="12" cy="12" r="10" />
    </svg>
  );

  const config = {
    orders: { label: "Orders", palette: "ctviolet", icon },
    trend: { label: "Trend", palette: "orange", icon },
  } as const;

  it("lists each series with its text label next to the icon", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Orders and trend per month, with icons in the legend"
          data={data}
          config={config}
        >
          <Chart.Plot>
            <Chart.Grid />
            <Chart.XAxis dataKey="month" />
            <Chart.Tooltip />
            <Chart.Bar dataKey="orders" />
            <Chart.Line dataKey="trend" />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Orders and trend per month, with icons in the legend",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Orders")).toBeInTheDocument();
    expect(within(legend).getByText("Trend")).toBeInTheDocument();
  });
});

/**
 * @docs-section reference-marks
 * @docs-title Reference Mark Tests
 * @docs-description Check that a composed chart with a reference line and a reference area keeps its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 14
 */
describe("Chart - Reference marks", () => {
  const data = [
    { month: "Jan", orders: 186, trend: 150 },
    { month: "Feb", orders: 305, trend: 220 },
    { month: "Mar", orders: 237, trend: 260 },
  ];

  const config = {
    orders: { label: "Orders", palette: "ctviolet" },
    trend: { label: "Trend", palette: "orange" },
  } as const;

  it("renders the reference marks with the name and legend", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Orders and trend per month, with a goal and a target"
          data={data}
          config={config}
        >
          <Chart.Plot>
            <Chart.Grid />
            <Chart.XAxis dataKey="month" />
            <Chart.YAxis tickCount={4} />
            <Chart.Tooltip />
            <Chart.ReferenceArea y1={200} y2={300} label="Goal range" />
            <Chart.ReferenceLine y={250} label="Target" />
            <Chart.ReferenceLine x="Mar" label="Launch" />
            <Chart.Bar dataKey="orders" />
            <Chart.Line dataKey="trend" />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Orders and trend per month, with a goal and a target",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Orders")).toBeInTheDocument();
    expect(within(legend).getByText("Trend")).toBeInTheDocument();
  });
});

/**
 * @docs-section margin-grid-axis-lines
 * @docs-title Plot Margin, Grid and Axis Line Tests
 * @docs-description Check that a composed chart with a plot margin, vertical grid lines and axis lines keeps its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 15
 */
describe("Chart - Plot margin, grid and axis lines", () => {
  const data = [
    { month: "Jan", orders: 186, trend: 150 },
    { month: "Feb", orders: 305, trend: 220 },
  ];

  const config = {
    orders: { label: "Orders", palette: "ctviolet" },
    trend: { label: "Trend", palette: "orange" },
  } as const;

  it("renders the margin, grid and axis lines with the name and legend", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Orders and trend per month, with vertical grid lines"
          data={data}
          config={config}
        >
          <Chart.Plot margin={{ top: 32 }}>
            <Chart.Grid vertical />
            <Chart.XAxis dataKey="month" showAxisLine showTickLine />
            <Chart.YAxis tickCount={4} showAxisLine />
            <Chart.Tooltip />
            <Chart.Bar dataKey="orders" showValueLabels />
            <Chart.Line dataKey="trend" />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Orders and trend per month, with vertical grid lines",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Orders")).toBeInTheDocument();
    expect(within(legend).getByText("Trend")).toBeInTheDocument();
  });
});

/**
 * @docs-section legend-position
 * @docs-title Legend Position Tests
 * @docs-description Check that a composed chart with the legend above the plot keeps its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 16
 */
describe("Chart - Legend position", () => {
  const data = [
    { month: "Jan", orders: 186, trend: 150 },
    { month: "Feb", orders: 305, trend: 220 },
  ];

  const config = {
    orders: { label: "Orders", palette: "ctviolet" },
    trend: { label: "Trend", palette: "orange" },
  } as const;

  it("renders the legend above the plot with the name", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Orders and trend per month, with the legend on top"
          data={data}
          config={config}
          legendPosition="top"
        >
          <Chart.Plot>
            <Chart.Grid />
            <Chart.XAxis dataKey="month" />
            <Chart.Tooltip />
            <Chart.Bar dataKey="orders" />
            <Chart.Line dataKey="trend" />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Orders and trend per month, with the legend on top",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Orders")).toBeInTheDocument();
    expect(within(legend).getByText("Trend")).toBeInTheDocument();
  });
});

/**
 * @docs-section tooltip-content
 * @docs-title Tooltip Content and Appearance Tests
 * @docs-description Check that a composed chart with a custom tooltip and line marks keeps its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 17
 */
describe("Chart - Tooltip content and appearance", () => {
  const data = [
    { month: "Jan", orders: 186, trend: 150 },
    { month: "Feb", orders: 305, trend: 220 },
  ];

  const config = {
    orders: { label: "Orders", palette: "ctviolet" },
    trend: { label: "Trend", palette: "orange" },
  } as const;

  it("renders the custom tooltip with the name and legend", () => {
    render(
      <NimbusProvider>
        <Chart.Root
          aria-label="Orders and trend per month, with a custom tooltip"
          data={data}
          config={config}
          tooltipIndicator="line"
          showTooltipCursor={false}
          renderTooltipContent={({ label, items }) => (
            <div>
              <Text fontWeight="600">{label}</Text>
              {items.map((item) => (
                <div key={item.key}>
                  {item.label}: {item.value}
                </div>
              ))}
            </div>
          )}
        >
          <Chart.Plot>
            <Chart.Grid />
            <Chart.XAxis dataKey="month" />
            <Chart.Tooltip />
            <Chart.Bar dataKey="orders" />
            <Chart.Line dataKey="trend" />
          </Chart.Plot>
        </Chart.Root>
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Orders and trend per month, with a custom tooltip",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Orders")).toBeInTheDocument();
    expect(within(legend).getByText("Trend")).toBeInTheDocument();
  });
});
