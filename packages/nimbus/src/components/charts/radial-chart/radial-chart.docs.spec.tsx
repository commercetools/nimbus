import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { RadialChart, NimbusProvider } from "@commercetools/nimbus";

/**
 * @docs-section legend
 * @docs-title Legend Tests
 * @docs-description Check the category labels in the legend. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 1
 */
describe("RadialChart - Legend", () => {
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
        <RadialChart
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
        <RadialChart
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
        <RadialChart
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
describe("RadialChart - Empty state", () => {
  const config = {
    chrome: { label: "Chrome", palette: "ctviolet" },
    safari: { label: "Safari", palette: "orange" },
    firefox: { label: "Firefox", palette: "teal" },
  } as const;

  it("shows the empty text for an empty data array", () => {
    render(
      <NimbusProvider>
        <RadialChart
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
describe("RadialChart - Loading state", () => {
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
        <RadialChart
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
describe("RadialChart - Config", () => {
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
        <RadialChart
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
 * @docs-section progress-ring
 * @docs-title Progress Ring Tests
 * @docs-description Check that the legend and the accessible name stay the same when maxValue is set. The arc needs a browser, because JSDOM has no layout
 * @docs-order 5
 */
describe("RadialChart - Progress ring", () => {
  const data = [{ step: "uploaded", progress: 25 }];

  const config = {
    uploaded: { label: "Uploaded", palette: "teal" },
  } as const;

  it("keeps the legend and the accessible name when maxValue is set", () => {
    render(
      <NimbusProvider>
        <RadialChart
          aria-label="Upload progress"
          data={data}
          nameKey="step"
          valueKey="progress"
          maxValue={100}
          showLegend
          config={config}
        />
      </NimbusProvider>
    );

    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(1);
    expect(within(legend).getByText("Uploaded")).toBeInTheDocument();
    expect(
      screen.getByRole("group", { name: "Upload progress" })
    ).toBeInTheDocument();
  });
});

/**
 * @docs-section number-format
 * @docs-title Number Format Tests
 * @docs-description Check that the legend and the accessible name stay the same when valueFormatter is set. The tooltip shows on hover or focus, so this test does not check it
 * @docs-order 6
 */
describe("RadialChart - Number format", () => {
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
        <RadialChart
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
 * @docs-description Check that the chart renders with the event props, a default point and a highlighted ring. The tooltip and the drawn rings need a browser, because JSDOM has no layout
 * @docs-order 7
 */
describe("RadialChart - Events and default point", () => {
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

  it("renders with the event props, a default point and a highlighted ring", () => {
    render(
      <NimbusProvider>
        <RadialChart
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
 * @docs-section shape
 * @docs-title Shape Tests
 * @docs-description Check the legend and the accessible name when the hole, the angles and the corner radius are set. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 8
 */
describe("RadialChart - Shape", () => {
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

  it("keeps the legend and the accessible name with a hole and a partial ring", () => {
    render(
      <NimbusProvider>
        <RadialChart
          aria-label="Visitors, three quarters"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          config={config}
          innerRadius={60}
          startAngle={0}
          endAngle={270}
          cornerRadius={8}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors, three quarters" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
  });
});

/**
 * @docs-section grid
 * @docs-title Grid Tests
 * @docs-description Check the legend and the accessible name when the grid is shown. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 9
 */
describe("RadialChart - Grid", () => {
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

  it("keeps the legend and the accessible name when showGrid is set", () => {
    render(
      <NimbusProvider>
        <RadialChart
          aria-label="Visitors by browser, with grid"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          config={config}
          showGrid
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", { name: "Visitors by browser, with grid" })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
  });
});

/**
 * @docs-section labels
 * @docs-title Labels Tests
 * @docs-description Check the legend and the accessible name when labels are shown on the rings. The drawn labels need a browser, because JSDOM has no layout
 * @docs-order 10
 */
describe("RadialChart - Labels", () => {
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

  it("keeps the legend and the accessible name when labels are shown", () => {
    render(
      <NimbusProvider>
        <RadialChart
          aria-label="Visitors by browser, with name labels"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          config={config}
          showLabels
          labelContent="name"
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Visitors by browser, with name labels",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
    expect(within(legend).getByText("Chrome")).toBeInTheDocument();
  });
});

/**
 * @docs-section center-content
 * @docs-title Center Content Tests
 * @docs-description Check the legend and the accessible name when content is shown in the middle. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 11
 */
describe("RadialChart - Center content", () => {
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

  it("keeps the legend and the accessible name with center content", () => {
    render(
      <NimbusProvider>
        <RadialChart
          aria-label="Visitors by browser, total in the middle"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          config={config}
          innerRadius={50}
          centerContent={<span>662</span>}
          centerLabel="662 visitors in total"
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Visitors by browser, total in the middle",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
  });
});

/**
 * @docs-section separator
 * @docs-title Separator Tests
 * @docs-description Check the legend and the accessible name when the separator is set to none. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 12
 */
describe("RadialChart - Separator", () => {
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

  it("keeps the legend and the accessible name when separator is none", () => {
    render(
      <NimbusProvider>
        <RadialChart
          aria-label="Visitors by browser, without separator"
          data={data}
          nameKey="browser"
          valueKey="visitors"
          config={config}
          separator="none"
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Visitors by browser, without separator",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(3);
  });
});

/**
 * @docs-section several-values
 * @docs-title Several Values Tests
 * @docs-description Check that the legend lists the value keys, with and without stacked. The drawn marks need a browser, because JSDOM has no layout
 * @docs-order 13
 */
describe("RadialChart - Several values", () => {
  const data = [
    { month: "jan", desktop: 1260, mobile: 570 },
    { month: "feb", desktop: 500, mobile: 300 },
  ];

  const config = {
    desktop: { label: "Desktop", palette: "ctviolet" },
    mobile: { label: "Mobile", palette: "orange" },
  } as const;

  it("lists the value keys in the legend when stacked is set", () => {
    render(
      <NimbusProvider>
        <RadialChart
          aria-label="Visitors by month and device, half circle"
          data={data}
          nameKey="month"
          valueKey={["desktop", "mobile"]}
          config={config}
          stacked
          startAngle={270}
          endAngle={450}
        />
      </NimbusProvider>
    );

    expect(
      screen.getByRole("group", {
        name: "Visitors by month and device, half circle",
      })
    ).toBeInTheDocument();
    const legend = screen.getByRole("list");
    expect(within(legend).getAllByRole("listitem")).toHaveLength(2);
    expect(within(legend).getByText("Desktop")).toBeInTheDocument();
    expect(within(legend).getByText("Mobile")).toBeInTheDocument();
  });

  it("keeps the config labels in the legend when valueLabels is set", () => {
    render(
      <NimbusProvider>
        <RadialChart
          aria-label="Visitors by month and device, separate rings"
          data={data}
          nameKey="month"
          valueKey={["desktop", "mobile"]}
          config={config}
          valueLabels={{ desktop: "On desktop", mobile: "On mobile" }}
        />
      </NimbusProvider>
    );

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
 * @docs-order 14
 */
describe("RadialChart - Tooltip and legend options", () => {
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
        <RadialChart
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
