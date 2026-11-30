import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { RadarChart, NimbusProvider } from "@commercetools/nimbus";

/**
 * @docs-section legend
 * @docs-title Legend Tests
 * @docs-description Check the series labels in the legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 1
 */
describe("RadarChart - Legend", () => {
  const data = [
    { skill: "Speed", alpha: 120, beta: 80 },
    { skill: "Power", alpha: 98, beta: 130 },
    { skill: "Range", alpha: 86, beta: 100 },
  ];

  const config = {
    alpha: { label: "Alpha", palette: "ctviolet" },
    beta: { label: "Beta", palette: "orange" },
  } as const;

  it("shows the label of each series in the legend", () => {
    render(
      <NimbusProvider>
        <RadarChart
          aria-label="Skills by player"
          data={data}
          xAxisKey="skill"
          series={["alpha", "beta"]}
          config={config}
        />
      </NimbusProvider>
    );

    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Alpha")).toBeInTheDocument();
    expect(within(legend).getByText("Beta")).toBeInTheDocument();
  });

  it("hides the legend of a single series unless showLegend is set", () => {
    const { rerender } = render(
      <NimbusProvider>
        <RadarChart
          aria-label="One series"
          data={data}
          xAxisKey="skill"
          series={["alpha"]}
          config={config}
        />
      </NimbusProvider>
    );

    expect(screen.queryByRole("list")).not.toBeInTheDocument();

    rerender(
      <NimbusProvider>
        <RadarChart
          aria-label="One series"
          data={data}
          xAxisKey="skill"
          series={["alpha"]}
          showLegend
          config={config}
        />
      </NimbusProvider>
    );

    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getByText("Alpha")).toBeInTheDocument();
  });
});

/**
 * @docs-section empty-state
 * @docs-title Empty State Tests
 * @docs-description Check the text and the accessible name when there is no data
 * @docs-order 2
 */
describe("RadarChart - Empty state", () => {
  const config = {
    alpha: { label: "Alpha", palette: "ctviolet" },
    beta: { label: "Beta", palette: "orange" },
  } as const;

  it("shows the empty text for an empty data array", () => {
    render(
      <NimbusProvider>
        <RadarChart
          aria-label="Skills by player"
          data={[]}
          xAxisKey="skill"
          series={["alpha"]}
          config={config}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Skills by player" })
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
describe("RadarChart - Loading state", () => {
  const data = [
    { skill: "Speed", alpha: 120, beta: 80 },
    { skill: "Power", alpha: 98, beta: 130 },
    { skill: "Range", alpha: 86, beta: 100 },
  ];

  const config = {
    alpha: { label: "Alpha", palette: "ctviolet" },
    beta: { label: "Beta", palette: "orange" },
  } as const;

  it("marks the chart as busy and keeps its accessible name", () => {
    render(
      <NimbusProvider>
        <RadarChart
          aria-label="Skills by player"
          data={data}
          xAxisKey="skill"
          series={["alpha"]}
          config={config}
          isLoading
        />
      </NimbusProvider>
    );

    const chart = screen.getByRole("group", { name: "Skills by player" });
    expect(chart).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("No data to display")).not.toBeInTheDocument();
  });
});

/**
 * @docs-section number-and-label-format
 * @docs-title Number and Label Format Tests
 * @docs-description Check that a RadarChart with formatters renders with its name and legend. The drawn labels need a browser, because JSDOM has no layout
 * @docs-order 4
 */
describe("RadarChart - Number and label format", () => {
  const data = [
    { skill: "Speed", alpha: 120, beta: 80 },
    { skill: "Power", alpha: 98, beta: 130 },
    { skill: "Range", alpha: 86, beta: 100 },
  ];

  const config = {
    alpha: { label: "Alpha", palette: "ctviolet" },
    beta: { label: "Beta", palette: "orange" },
  } as const;

  it("renders with the formatter props", () => {
    render(
      <NimbusProvider>
        <RadarChart
          aria-label="Skills by player, formatted"
          data={data}
          xAxisKey="skill"
          series={["alpha", "beta"]}
          config={config}
          categoryFormatter={(value) => value.toUpperCase()}
          valueFormatter={(value) => `${value} pts`}
          tooltipLabelFormatter={(label) => `Skill: ${label}`}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Skills by player, formatted" })
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("list")).getAllByRole("listitem")
    ).toHaveLength(2);
  });
});

/**
 * @docs-section events
 * @docs-title Events and Default Point Tests
 * @docs-description Check that the chart renders with the event props and a default point. The tooltip and the drawn marks need a browser, because JSDOM has no layout
 * @docs-order 5
 */
describe("RadarChart - Events and default point", () => {
  const data = [
    { skill: "Speed", alpha: 120, beta: 80 },
    { skill: "Power", alpha: 98, beta: 130 },
    { skill: "Range", alpha: 86, beta: 100 },
  ];

  const config = {
    alpha: { label: "Alpha", palette: "ctviolet" },
    beta: { label: "Beta", palette: "orange" },
  } as const;

  it("renders with the event props and a default point", () => {
    render(
      <NimbusProvider>
        <RadarChart
          aria-label="Skills by player, with events"
          data={data}
          xAxisKey="skill"
          series={["alpha", "beta"]}
          config={config}
          onDataPointClick={vi.fn()}
          onActiveDataPointChange={vi.fn()}
          defaultActiveIndex={1}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Skills by player, with events" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Alpha")).toBeInTheDocument();
    expect(within(legend).getByText("Beta")).toBeInTheDocument();
  });
});

/**
 * @docs-section grid-options
 * @docs-title Grid Options Tests
 * @docs-description Check that the chart renders with the grid options. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 6
 */
describe("RadarChart - Grid options", () => {
  const data = [
    { skill: "Speed", alpha: 120, beta: 80 },
    { skill: "Power", alpha: 98, beta: 130 },
    { skill: "Range", alpha: 86, beta: 100 },
  ];

  const config = {
    alpha: { label: "Alpha", palette: "ctviolet" },
    beta: { label: "Beta", palette: "orange" },
  } as const;

  it("renders with the grid props", () => {
    render(
      <NimbusProvider>
        <RadarChart
          aria-label="Skills by player, grid options"
          data={data}
          xAxisKey="skill"
          series={["alpha", "beta"]}
          config={config}
          gridShape="circle"
          showRadialLines={false}
          gridFill
          gridRadii={[40, 90]}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Skills by player, grid options" })
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("list")).getAllByRole("listitem")
    ).toHaveLength(2);
  });
});

/**
 * @docs-section dots-and-fill
 * @docs-title Dots and Polygon Fill Tests
 * @docs-description Check that the chart renders with dots and a polygon fill. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 7
 */
describe("RadarChart - Dots and polygon fill", () => {
  const data = [
    { skill: "Speed", alpha: 120, beta: 80 },
    { skill: "Power", alpha: 98, beta: 130 },
    { skill: "Range", alpha: 86, beta: 100 },
  ];

  const config = {
    alpha: { label: "Alpha", palette: "ctviolet" },
    beta: { label: "Beta", palette: "orange" },
  } as const;

  it("renders with the dot and fill props", () => {
    render(
      <NimbusProvider>
        <RadarChart
          aria-label="Skills by player, dots"
          data={data}
          xAxisKey="skill"
          series={["alpha", "beta"]}
          config={config}
          showDots
          dotSize={5}
          polygonFillOpacity={0}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Skills by player, dots" })
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("list")).getAllByRole("listitem")
    ).toHaveLength(2);
  });
});

/**
 * @docs-section radius-axis
 * @docs-title Radius Axis Tests
 * @docs-description Check that the chart renders with a radius axis and its formatter. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 8
 */
describe("RadarChart - Radius axis", () => {
  const data = [
    { skill: "Speed", alpha: 120, beta: 80 },
    { skill: "Power", alpha: 98, beta: 130 },
    { skill: "Range", alpha: 86, beta: 100 },
  ];

  const config = {
    alpha: { label: "Alpha", palette: "ctviolet" },
    beta: { label: "Beta", palette: "orange" },
  } as const;

  it("renders with the radius axis props", () => {
    render(
      <NimbusProvider>
        <RadarChart
          aria-label="Skills by player, radius axis"
          data={data}
          xAxisKey="skill"
          series={["alpha", "beta"]}
          config={config}
          showRadiusAxis
          radiusAxisAngle={0}
          valueFormatter={(value) => `${value} pts`}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Skills by player, radius axis" })
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("list")).getAllByRole("listitem")
    ).toHaveLength(2);
  });
});

/**
 * @docs-section custom-spoke-labels
 * @docs-title Custom Spoke Label Tests
 * @docs-description Check that the chart renders with a custom spoke label. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 9
 */
describe("RadarChart - Custom spoke labels", () => {
  const data = [
    { skill: "Speed", alpha: 120, beta: 80 },
    { skill: "Power", alpha: 98, beta: 130 },
    { skill: "Range", alpha: 86, beta: 100 },
  ];

  const config = {
    alpha: { label: "Alpha", palette: "ctviolet" },
    beta: { label: "Beta", palette: "orange" },
  } as const;

  it("renders with a custom spoke label", () => {
    render(
      <NimbusProvider>
        <RadarChart
          aria-label="Skills by player, custom labels"
          data={data}
          xAxisKey="skill"
          series={["alpha", "beta"]}
          config={config}
          renderCategoryLabel={(point) => (
            <text x={point.x} y={point.y} textAnchor={point.textAnchor}>
              {point.value.toUpperCase()}
            </text>
          )}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Skills by player, custom labels" })
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("list")).getAllByRole("listitem")
    ).toHaveLength(2);
  });
});

/**
 * @docs-section tooltip-and-legend
 * @docs-title Tooltip and Legend Options Tests
 * @docs-description Check that the chart renders with the legend, tooltip and custom content options, with its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 10
 */
describe("RadarChart - Tooltip and legend options", () => {
  const data = [
    { skill: "Speed", alpha: 120, beta: 80 },
    { skill: "Power", alpha: 98, beta: 130 },
    { skill: "Range", alpha: 86, beta: 100 },
  ];

  const config = {
    alpha: { label: "Alpha", palette: "ctviolet" },
    beta: { label: "Beta", palette: "orange" },
  } as const;

  it("renders with legendPosition, tooltipIndicator, showTooltipLabel and renderTooltipContent", () => {
    render(
      <NimbusProvider>
        <RadarChart
          aria-label="Skills by player, with options"
          data={data}
          xAxisKey="skill"
          series={["alpha", "beta"]}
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
      screen.getByRole("group", { name: "Skills by player, with options" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
  });
});
