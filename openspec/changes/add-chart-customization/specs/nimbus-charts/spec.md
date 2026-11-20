## MODIFIED Requirements

### Requirement: Chart Composition

The system SHALL export a `Chart` namespace with `Root`, `Plot`, `Bar`, `Line`,
`Area`, `XAxis`, `YAxis`, `Grid` and `Tooltip`
to compose cartesian charts, for example bars and a line in one chart.

#### Scenario: Mixed chart

- **WHEN** `Chart.Plot` contains a `Chart.Bar` and a `Chart.Line` inside
  `Chart.Root`
- **THEN** it SHALL draw both series in one chart with the colors and labels
  from `config`
- **AND** the legend and tooltip SHALL list both series

#### Scenario: Same behavior as the components

- **WHEN** a chart is composed from the parts
- **THEN** it SHALL show the empty state, the loading state, the legend rule,
  the tooltip, the keyboard behavior and the reduced-motion behavior of the six
  charts
- **AND** `aria-label` or `aria-labelledby` SHALL be required on `Chart.Root`

#### Scenario: Series parts

- **WHEN** a series part has a `dataKey` that is in `series` of `Chart.Root`
- **THEN** it SHALL take its color from the resolved `config`
- **AND** a `dataKey` that is not in `series` SHALL draw nothing
- **AND** `Chart.Line` SHALL be solid unless it has `strokeDasharray`
- **AND** `Chart.Bar` and `Chart.Area` SHALL stack with `stacked`

#### Scenario: Default series

- **WHEN** `Chart.Root` has no `series`
- **THEN** the series SHALL be the keys of `config`, in order

#### Scenario: Parts outside the root

- **WHEN** a part is used outside `Chart.Root`
- **THEN** it SHALL throw an error that names `Chart.Root`

#### Scenario: Documented

- **WHEN** a consumer reads the `Chart` documentation
- **THEN** it SHALL include a copy-ready mixed chart example from
  `chart.docs.spec.tsx`

### Requirement: Radial Rings

A `RadialChart` SHALL draw one ring for each category.

#### Scenario: Ring geometry

- **WHEN** a `RadialChart` is drawn
- **THEN** each ring SHALL start at the top and grow clockwise on a light gray
  track
- **AND** when `maxValue` is not set, the ring with the largest value SHALL be
  a full circle, and every other ring SHALL be drawn relative to it

## ADDED Requirements


## ADDED Requirements

### Requirement: Chart Compatibility of Additions

Every prop and part that this capability adds after the first release SHALL be
optional, SHALL be labeled `@experimental`, and SHALL NOT change the output of a
chart that does not use it.

#### Scenario: Existing usage is unchanged

- **WHEN** a chart is rendered with only the props that existed before this
  change
- **THEN** its output SHALL be the same as before, including the existing
  Chromatic snapshots
- **AND** existing TypeScript usage SHALL still compile

#### Scenario: No Recharts in the API

- **WHEN** a new prop, part or callback payload is documented
- **THEN** its type SHALL be a Nimbus type
- **AND** no consumer SHALL need to import from `recharts`

#### Scenario: Accessibility rules stay fixed

- **WHEN** any new prop is used
- **THEN** the legend SHALL still be shown for two or more series
- **AND** the line dash patterns, the 2 px `bg` stroke between adjacent bars and
  slices, the chart text tokens and the first and last X axis label SHALL still
  apply

### Requirement: Donut Pie

`PieChart` SHALL accept `innerRadius` to draw a donut.

#### Scenario: Default is a full pie

- **WHEN** `PieChart` has no `innerRadius`
- **THEN** it SHALL draw a full pie, as before

#### Scenario: Donut

- **WHEN** `PieChart` has an `innerRadius` greater than 0
- **THEN** it SHALL draw a hole in the center, as a percentage of the outer
  radius
- **AND** adjacent slices SHALL still be separated by a 2 px stroke in the `bg`
  color
- **AND** the legend, the tooltip and the keyboard behavior SHALL not change

### Requirement: Radial Fixed Maximum

`RadialChart` SHALL accept `maxValue` to set the value that is a full circle.

#### Scenario: Progress ring

- **WHEN** `RadialChart` has `maxValue={100}` and a category has the value 25
- **THEN** its ring SHALL cover a quarter of the circle

#### Scenario: Value above the maximum

- **WHEN** a category value is larger than `maxValue`
- **THEN** the plotted value SHALL be `maxValue`, so the ring is a full circle and
  the scale does not change
- **AND** the tooltip and the live region SHALL show the real value

#### Scenario: Not set

- **WHEN** `maxValue` is not set
- **THEN** the ring with the largest value SHALL be a full circle

### Requirement: Chart Y Axis

The cartesian charts SHALL offer an optional Y axis.

#### Scenario: Off by default

- **WHEN** `BarChart`, `LineChart` or `AreaChart` has no `showYAxis`
- **THEN** no Y axis SHALL be drawn

#### Scenario: Shown

- **WHEN** `showYAxis` is true, or `Chart.YAxis` is inside `Chart.Plot`
- **THEN** a Y axis with value labels SHALL be drawn
- **AND** its labels SHALL use the `fg.subtle` token with at least 4.5:1
  contrast in light and dark mode
- **AND** no label SHALL be cut off at the edge of the chart

#### Scenario: Formatted labels

- **WHEN** `valueFormatter` is set and the Y axis is shown
- **THEN** the Y axis labels SHALL use that formatter

#### Scenario: Tick count

- **WHEN** `Chart.YAxis` receives `tickCount`
- **THEN** the axis SHALL aim for that number of labels

### Requirement: Chart Value Formatting

All charts SHALL accept `valueFormatter`. Charts with an X axis or a category axis (Bar, Line, Area, Radar and `Chart.Root`) SHALL also accept `categoryFormatter` and `tooltipLabelFormatter`. The tooltips of Pie and Radial have no label, so they do not accept `tooltipLabelFormatter`.

#### Scenario: Default format

- **WHEN** `valueFormatter` is not set
- **THEN** values SHALL be formatted as before

#### Scenario: One format everywhere

- **WHEN** `valueFormatter` is set
- **THEN** the visible tooltip, the Y axis labels, the value labels and the live
  region text SHALL all use it
- **AND** the live region text SHALL equal the visible tooltip text

#### Scenario: Category labels

- **WHEN** `categoryFormatter` is set
- **THEN** the X axis labels SHALL use it
- **AND** the first and last X axis label SHALL still be drawn

#### Scenario: Tooltip label

- **WHEN** `tooltipLabelFormatter` is set
- **THEN** the tooltip label and the live region text SHALL use it
- **AND** the X axis labels SHALL NOT change

### Requirement: Chart Data Point Events

Charts SHALL accept `onActiveDataPointChange` and `onDataPointClick`. Their
payload SHALL be a Nimbus `ChartDataPoint` with `index` and `datum`.

#### Scenario: Active point by pointer

- **WHEN** the pointer moves to a data point
- **THEN** `onActiveDataPointChange` SHALL be called with its `index` and `datum`

#### Scenario: Active point by keyboard

- **WHEN** the user moves the active point with ArrowLeft or ArrowRight
- **THEN** `onActiveDataPointChange` SHALL be called with the new point

#### Scenario: Active point ends

- **WHEN** the pointer leaves the chart, or focus leaves the chart, or Enter
  hides the tooltip
- **THEN** `onActiveDataPointChange` SHALL be called with `undefined`

#### Scenario: Escape closes the tooltip

- **WHEN** the chart has focus and the tooltip is shown and the user presses
  Escape
- **THEN** the tooltip SHALL be hidden
- **AND** `onActiveDataPointChange` SHALL be called with `undefined`
- **AND** the tooltip SHALL show again on the next ArrowLeft, ArrowRight or
  pointer move
- **AND** the key event SHALL NOT reach parent elements, so a dialog around the
  chart stays open

#### Scenario: Escape without a shown tooltip

- **WHEN** no tooltip is shown, or the focus is not on the chart, and the user
  presses Escape
- **THEN** the chart SHALL NOT handle the key, and parent elements receive it

#### Scenario: Click

- **WHEN** the user clicks a data point
- **THEN** `onDataPointClick` SHALL be called with its `index` and `datum`
- **AND** for Bar, Pie and Radial charts the payload SHALL also have `seriesKey`
  (for Pie and Radial, the category name)

#### Scenario: Click by keyboard

- **WHEN** the chart has focus, a data point is active, and the user presses
  Space
- **THEN** `onDataPointClick` SHALL be called with that point
- **AND** Enter SHALL still show or hide the tooltip
- **AND** Space SHALL call `preventDefault` only when `onDataPointClick` is set

#### Scenario: Root events keep working

- **WHEN** a consumer passes `onClick` to a chart
- **THEN** it SHALL still be applied to the root element, as before

### Requirement: Chart Highlight and Default Active Point

`BarChart`, `PieChart` and `RadialChart` SHALL accept `highlightedIndex`. All charts SHALL accept `defaultActiveIndex`.

#### Scenario: Highlighted data point

- **WHEN** `BarChart`, `PieChart` or `RadialChart` has `highlightedIndex`
- **THEN** that data point SHALL be drawn with a second signal besides color,
  such as a larger size or an outline
- **AND** the tooltip and the keyboard behavior SHALL not change
- **AND** without `highlightedIndex` no point SHALL be highlighted

#### Scenario: Default active point

- **WHEN** a chart has `defaultActiveIndex`
- **THEN** the tooltip SHALL show that data point before any interaction
- **AND** the live region SHALL announce it
- **AND** without it the tooltip SHALL start closed
