import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { PieChart, NimbusProvider } from "@commercetools/nimbus";

/**
 * @docs-section legend
 * @docs-title Legend Tests
 * @docs-description Check the category labels in the legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 1
 */
describe("PieChart - Legend", () => {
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

  it("shows the label of each category in the legend", () => {
    render(
      <NimbusProvider>
        <PieChart
          aria-label="Visitors by browser"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          config={config}
        />
      </NimbusProvider>
    );

    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
    expect(within(legend).getByText("Chrome")).toBeInTheDocument();
    expect(within(legend).getByText("Safari")).toBeInTheDocument();
  });

  it("hides the legend of a single category unless showLegend is set", () => {
    const { rerender } = render(
      <NimbusProvider>
        <PieChart
          aria-label="One category"
          data={data.slice(0, 1)}
          nameKey="browser"
          valueKey="visitors"
          config={config}
        />
      </NimbusProvider>
    );

    expect(screen.queryByRole("list")).not.toBeInTheDocument();

    rerender(
      <NimbusProvider>
        <PieChart
          aria-label="One category"
          data={data.slice(0, 1)}
          nameKey="browser"
          valueKey="visitors"
          showLegend
          config={config}
        />
      </NimbusProvider>
    );

    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.getByText("Chrome")).toBeInTheDocument();
  });
});

/**
 * @docs-section empty-state
 * @docs-title Empty State Tests
 * @docs-description Check the text and the accessible name when there is no data
 * @docs-order 2
 */
describe("PieChart - Empty state", () => {
  const config = {
    chrome: { label: "Chrome", palette: "ctviolet" },
    safari: { label: "Safari", palette: "orange" },
    firefox: { label: "Firefox", palette: "teal" },
  } as const;

  it("shows the empty text for an empty data array", () => {
    render(
      <NimbusProvider>
        <PieChart
          aria-label="Visitors by browser"
          data={[]}
          nameKey="browser"
          valueKey="visitors"
          config={config}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors by browser" })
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
describe("PieChart - Loading state", () => {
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

  it("marks the chart as busy and keeps its accessible name", () => {
    render(
      <NimbusProvider>
        <PieChart
          aria-label="Visitors by browser"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          config={config}
          isLoading
        />
      </NimbusProvider>
    );

    const chart = screen.getByRole("group", { name: "Visitors by browser" });
    expect(chart).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("No data to display")).not.toBeInTheDocument();
  });
});

/**
 * @docs-section config
 * @docs-title Config Tests
 * @docs-description Check that a category that is missing in config is not listed
 * @docs-order 4
 */
describe("PieChart - Config", () => {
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

  it("skips a category that is missing in config", () => {
    render(
      <NimbusProvider>
        <PieChart
          aria-label="Visitors by browser"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          config={{
            chrome: config.chrome,
            safari: config.safari,
          }}
        />
      </NimbusProvider>
    );

    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).queryByText("Firefox")).not.toBeInTheDocument();
  });
});

/**
 * @docs-section donut
 * @docs-title Donut Tests
 * @docs-description Check that the legend and the labels stay the same when innerRadius is set. The hole needs a browser, because JSDOM has no layout
 * @docs-order 5
 */
describe("PieChart - Donut", () => {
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

  it("keeps the legend and the labels when innerRadius is set", () => {
    render(
      <NimbusProvider>
        <PieChart
          aria-label="Visitors by browser, as a donut"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          innerRadius={60}
          config={config}
        />
      </NimbusProvider>
    );

    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
    expect(within(legend).getByText("Chrome")).toBeInTheDocument();
    expect(within(legend).getByText("Safari")).toBeInTheDocument();
    expect(
      screen.getByRole("group", { name: "Visitors by browser, as a donut" })
    ).toBeInTheDocument();
  });
});

/**
 * @docs-section number-format
 * @docs-title Number Format Tests
 * @docs-description Check that the legend and the accessible name stay the same when valueFormatter is set. The tooltip shows on hover or focus, so this test does not check it
 * @docs-order 6
 */
describe("PieChart - Number format", () => {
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

  it("keeps the legend and the accessible name when valueFormatter is set", () => {
    render(
      <NimbusProvider>
        <PieChart
          aria-label="Visitors by browser, with unit"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          valueFormatter={(value) => `${value} visits`}
          config={config}
        />
      </NimbusProvider>
    );

    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
    expect(within(legend).getByText("Chrome")).toBeInTheDocument();
    expect(
      screen.getByRole("group", { name: "Visitors by browser, with unit" })
    ).toBeInTheDocument();
  });
});

/**
 * @docs-section events
 * @docs-title Events and Default Point Tests
 * @docs-description Check that the chart renders with the event props, a default point and a highlighted slice. The tooltip and the drawn slices need a browser, because JSDOM has no layout
 * @docs-order 7
 */
describe("PieChart - Events and default point", () => {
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

  it("renders with the event props, a default point and a highlighted slice", () => {
    render(
      <NimbusProvider>
        <PieChart
          aria-label="Visitors by browser, with events"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          config={config}
          onDataPointClick={vi.fn()}
          onActiveDataPointChange={vi.fn()}
          defaultActiveIndex={1}
          highlightedIndex={0}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors by browser, with events" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
    expect(within(legend).getByText("Chrome")).toBeInTheDocument();
    expect(within(legend).getByText("Safari")).toBeInTheDocument();
    expect(within(legend).getByText("Firefox")).toBeInTheDocument();
  });
});

/**
 * @docs-section partial-pie
 * @docs-title Partial Pie Tests
 * @docs-description Check the legend and the accessible name when startAngle and endAngle are set. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 8
 */
describe("PieChart - Partial pie", () => {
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

  it("keeps the legend when the angles are set", () => {
    render(
      <NimbusProvider>
        <PieChart
          aria-label="Visitors by browser, half circle"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          startAngle={270}
          endAngle={450}
          config={config}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors by browser, half circle" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
    expect(within(legend).getByText("Chrome")).toBeInTheDocument();
  });
});

/**
 * @docs-section labels
 * @docs-title Labels Tests
 * @docs-description Check the legend and the accessible name when the slices show labels. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 9
 */
describe("PieChart - Labels", () => {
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

  it("keeps the legend when labels are shown", () => {
    render(
      <NimbusProvider>
        <PieChart
          aria-label="Visitors by browser, with labels"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          showLabels
          labelContent="percent"
          labelPosition="inside"
          config={config}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors by browser, with labels" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
    expect(within(legend).getByText("Firefox")).toBeInTheDocument();
  });
});

/**
 * @docs-section center-content
 * @docs-title Center Content Tests
 * @docs-description Check the legend and the accessible name when centerContent and centerLabel are set. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 10
 */
describe("PieChart - Center content", () => {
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

  it("keeps the legend when a center label is set", () => {
    render(
      <NimbusProvider>
        <PieChart
          aria-label="Visitors by browser, with total"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          innerRadius={60}
          centerContent={<span>662</span>}
          centerLabel="662 visitors in total"
          config={config}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors by browser, with total" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
    expect(within(legend).getByText("Safari")).toBeInTheDocument();
  });
});

/**
 * @docs-section separator
 * @docs-title Separator Tests
 * @docs-description Check the legend and the accessible name when separator is none. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 11
 */
describe("PieChart - Separator", () => {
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

  it("keeps the legend when the separator is none", () => {
    render(
      <NimbusProvider>
        <PieChart
          aria-label="Visitors by browser, without separators"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          separator="none"
          config={config}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Visitors by browser, without separators",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
    expect(within(legend).getByText("Firefox")).toBeInTheDocument();
  });
});

/**
 * @docs-section rings
 * @docs-title Rings Tests
 * @docs-description Check that the legend lists the categories when valueKey is an array. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 12
 */
describe("PieChart - Rings", () => {
  const data = [
    { browser: "chrome", desktop: 275, mobile: 100 },
    { browser: "safari", desktop: 200, mobile: 150 },
    { browser: "firefox", desktop: 187, mobile: 90 },
  ];

  const config = {
    chrome: { label: "Chrome", palette: "ctviolet" },
    safari: { label: "Safari", palette: "orange" },
    firefox: { label: "Firefox", palette: "teal" },
  } as const;

  it("lists the categories, not the rings, in the legend", () => {
    render(
      <NimbusProvider>
        <PieChart
          aria-label="Visitors by browser and device"
          data={data}
          nameKey="browser"
          valueKey={["desktop", "mobile"]}
          valueLabels={{ desktop: "Desktop", mobile: "Mobile" }}
          config={config}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors by browser and device" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
    expect(within(legend).getByText("Chrome")).toBeInTheDocument();
  });
});

/**
 * @docs-section tooltip-and-legend
 * @docs-title Tooltip and Legend Options Tests
 * @docs-description Check that the chart renders with the legend, tooltip and custom content options, with its name and legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 13
 */
describe("PieChart - Tooltip and legend options", () => {
  const data = [
    { browser: "chrome", visitors: 275 },
    { browser: "safari", visitors: 200 },
  ];

  const config = {
    chrome: { label: "Chrome", palette: "ctviolet" },
    safari: { label: "Safari", palette: "orange" },
  } as const;

  it("renders with legendPosition, tooltipIndicator, showTooltipLabel and renderTooltipContent", () => {
    render(
      <NimbusProvider>
        <PieChart
          aria-label="Visitors by browser, with options"
          data={data}
          nameKey="browser"
          valueKey="visitors"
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
      screen.getByRole("group", { name: "Visitors by browser, with options" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
  });
});
