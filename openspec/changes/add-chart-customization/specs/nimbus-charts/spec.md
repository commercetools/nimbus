## MODIFIED Requirements

### Requirement: Chart Composition

The system SHALL export a `Chart` namespace with `Root`, `Plot`, `Bar`, `Line`,
`Area`, `XAxis`, `YAxis`, `Grid`, `Tooltip`, `ReferenceLine` and `ReferenceArea`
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
- **AND** the only exception is `separator="none"`, which a consumer sets on
  purpose (see "Chart Separators")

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
- **THEN** the ring SHALL NOT be drawn beyond a full circle
- **AND** the tooltip SHALL show the real value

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

### Requirement: Chart Value Formatting

Charts SHALL accept `valueFormatter` and `categoryFormatter`.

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

- **WHEN** the tooltip goes away
- **THEN** `onActiveDataPointChange` SHALL be called with `undefined`

#### Scenario: Click

- **WHEN** the user clicks a data point
- **THEN** `onDataPointClick` SHALL be called with its `index` and `datum`
- **AND** for Bar, Pie and Radial charts the payload SHALL also have `seriesKey`

#### Scenario: Documented limit

- **WHEN** a consumer reads the documentation of `onDataPointClick`
- **THEN** it SHALL say that the callback is for pointer use and that the same
  action must also be available through another control

#### Scenario: Root events keep working

- **WHEN** a consumer passes `onClick` to a chart
- **THEN** it SHALL still be applied to the root element, as before

### Requirement: Chart Shape Options

Charts SHALL accept optional props for the shape of their data marks.

#### Scenario: Bar options

- **WHEN** `BarChart` or `Chart.Bar` receives `orientation`, `barSize`,
  `barGap`, `barRadius` or `showValueLabels`
- **THEN** the bars SHALL change accordingly
- **AND** without them the bars SHALL be vertical with today's size, gap and
  corners

#### Scenario: Line options

- **WHEN** `LineChart` or `Chart.Line` receives `curve`, `showDots`, `dotSize`
  or `connectNulls`
- **THEN** the line SHALL change accordingly
- **AND** `curve` SHALL accept only `"monotone"`, `"linear"` and `"step"`
- **AND** without them the line SHALL be monotone, without dots, and SHALL have
  a gap at a missing value

#### Scenario: Area options

- **WHEN** `AreaChart` or `Chart.Area` receives `curve` or `connectNulls`
- **THEN** the area SHALL change accordingly
- **AND** the gradient SHALL stay as described in "Area fill"

#### Scenario: Percent stacking

- **WHEN** `AreaChart` or `BarChart` has `stacked="percent"`
- **THEN** each category SHALL add up to the full height
- **AND** `stacked={true}` SHALL still stack the absolute values

#### Scenario: Pie options

- **WHEN** `PieChart` receives `startAngle`, `endAngle`, `showLabels` or
  `centerContent`
- **THEN** the pie SHALL change accordingly
- **AND** text in `centerContent` SHALL use the Nimbus text tokens

#### Scenario: Radar options

- **WHEN** `RadarChart` receives a radius axis option, `showDots`, `dotSize`,
  `fillOpacity`, `gridShape` or `gridRadii`
- **THEN** the radar SHALL change accordingly
- **AND** without them the grid SHALL be a polygon, there SHALL be no dots, and
  the fill opacity SHALL be 0.3

#### Scenario: Radial options

- **WHEN** `RadialChart` receives `innerRadius`, `startAngle` or `endAngle`
- **THEN** the rings SHALL change accordingly
- **AND** a sweep larger than 360 degrees SHALL either be drawn without overlap
  errors or be limited to 360 degrees, as the spike decides
- **AND** without them the geometry SHALL be as described in "Ring geometry"

### Requirement: Chart Reference Marks

The `Chart` namespace SHALL offer `Chart.ReferenceLine` and
`Chart.ReferenceArea`.

#### Scenario: Reference line

- **WHEN** `Chart.ReferenceLine` has a value and a `label`
- **THEN** a line SHALL be drawn at that value with a visible text label
- **AND** `label` SHALL be required by the types

#### Scenario: Reference area

- **WHEN** `Chart.ReferenceArea` has a range and a `label`
- **THEN** an area SHALL be drawn over that range with a visible text label
- **AND** it SHALL be drawn behind the series

#### Scenario: Colors

- **WHEN** a reference mark is drawn
- **THEN** it SHALL use Nimbus tokens only

### Requirement: Chart Layout Options

Charts SHALL accept optional layout props.

#### Scenario: Margin

- **WHEN** `Chart.Plot` receives a partial `margin`
- **THEN** it SHALL be merged over the default 12 px side margins

#### Scenario: Legend position

- **WHEN** a chart receives `legendPosition`
- **THEN** the legend SHALL be drawn above or below the plot
- **AND** without it the legend SHALL be below the plot

#### Scenario: Grid lines

- **WHEN** `Chart.Grid` receives `vertical` or `horizontal`
- **THEN** the grid lines of that direction SHALL be shown or hidden
- **AND** without them only horizontal lines SHALL be shown

#### Scenario: Axis lines

- **WHEN** `Chart.XAxis` or `Chart.YAxis` receives `showAxisLine` or
  `showTickLine`
- **THEN** that line SHALL be shown
- **AND** without them both SHALL be hidden

### Requirement: Chart Tooltip Content

`Chart.Tooltip` and the six charts SHALL accept custom tooltip content.

#### Scenario: Custom content

- **WHEN** a render function for the tooltip content is set
- **THEN** it SHALL receive the label and a list of series entries with `key`,
  `label`, `color` and `value`
- **AND** its output SHALL be drawn instead of the default rows

#### Scenario: Announcement is kept

- **WHEN** custom tooltip content is shown
- **THEN** the live region SHALL still announce the default text for the active
  data point
- **AND** the visible content SHALL be hidden from assistive technology

### Requirement: Chart Labels and Center Content

Charts SHALL accept optional text labels on data marks and optional content in
the center of a donut or a radial ring.

#### Scenario: Value labels

- **WHEN** `BarChart`, `LineChart` or `Chart.Bar` receives `showValueLabels`
- **THEN** each data mark SHALL show its value, formatted with `valueFormatter`
  when it is set
- **AND** the text SHALL use the `fg` or `fg.subtle` token
- **AND** without `showValueLabels` no value labels SHALL be shown

#### Scenario: Category labels

- **WHEN** `BarChart`, `LineChart` or `Chart.Bar` and `Chart.Line` receive
  `showCategoryLabels`
- **THEN** each data mark SHALL show its category name
- **AND** a horizontal bar SHALL show it inside the bar, at the start
- **AND** without `showCategoryLabels` no category labels SHALL be shown

#### Scenario: Pie and radial labels

- **WHEN** `PieChart` or `RadialChart` receives `showLabels`
- **THEN** each slice or ring SHALL show a label
- **AND** `labelContent` SHALL choose between the category name, the value and
  (for `PieChart`) the percent
- **AND** `PieChart` `labelPosition` SHALL place labels outside or inside the
  slices, and `showLabelLines` SHALL show or hide the leader lines of outside
  labels
- **AND** without them a pie SHALL show the value outside with leader lines
- **AND** a label drawn on a colored shape SHALL have at least 4.5:1 contrast
  against that color in light and dark mode

#### Scenario: Center content

- **WHEN** `PieChart` (with `innerRadius`) or `RadialChart` receives
  `centerContent`
- **THEN** the content SHALL be drawn in the center of the hole
- **AND** text in it SHALL use the Nimbus text tokens
- **AND** without `centerContent` nothing SHALL be drawn there

### Requirement: Chart Highlight and Default Active Point

Charts SHALL accept `highlightedIndex` and `defaultActiveIndex`.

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

### Requirement: Chart Config Icons

`ChartConfigEntry` SHALL accept an optional `icon`.

#### Scenario: Icon in legend and tooltip

- **WHEN** a config entry has an `icon`
- **THEN** the legend and the tooltip SHALL show the icon next to the text label
- **AND** the text label SHALL still be shown
- **AND** the icon SHALL be hidden from assistive technology

#### Scenario: No icon

- **WHEN** a config entry has no `icon`
- **THEN** the legend and the tooltip SHALL show the color swatch, as before

### Requirement: Chart Category and Sign Colors

`BarChart` and `Chart.Bar` SHALL accept `colorByCategory` and `negativePalette`.

#### Scenario: Color by category

- **WHEN** a single-series bar chart has `colorByCategory`
- **THEN** each bar SHALL take its color from the `config` entry that is named
  by its `xAxisKey` value
- **AND** the legend SHALL list the categories

#### Scenario: Negative values

- **WHEN** `negativePalette` is set and a value is below zero
- **THEN** that bar SHALL use the `negativePalette` color
- **AND** bars with other values SHALL keep the series color

#### Scenario: Not set

- **WHEN** neither prop is set
- **THEN** all bars of a series SHALL use the series color

### Requirement: Chart Fill and Grid Options

Charts SHALL accept optional props for the fill and the grid.

#### Scenario: Area fill

- **WHEN** `AreaChart` or `Chart.Area` receives `fill="solid"`
- **THEN** the area SHALL use one flat opacity of the series color
- **AND** with `fill="gradient"` or no `fill`, the area SHALL use the gradient
  described in "Area fill"

#### Scenario: Y axis tick count

- **WHEN** `Chart.YAxis` receives `tickCount`
- **THEN** the axis SHALL aim for that number of labels

#### Scenario: Radar grid

- **WHEN** `RadarChart` receives `showRadialLines` or `gridFill`
- **THEN** the spokes SHALL be shown or hidden, and the grid area SHALL be
  filled or not
- **AND** without them the spokes SHALL be shown and the grid SHALL not be
  filled

#### Scenario: Radial grid and ends

- **WHEN** `RadialChart` receives `showGrid` or `cornerRadius`
- **THEN** a circle grid SHALL be drawn behind the rings, or the ring ends SHALL
  be rounded
- **AND** without them there SHALL be no grid and the ends SHALL be square

### Requirement: Chart Tooltip Appearance

Charts SHALL accept `tooltipIndicator` and `showTooltipLabel`.

#### Scenario: Indicator

- **WHEN** `tooltipIndicator` is `"line"`, `"dashed"` or `"none"`
- **THEN** the visible tooltip mark of each row SHALL be a line, a dashed line
  or SHALL be left out
- **AND** each row SHALL still show the series label
- **AND** the live region text SHALL not change

#### Scenario: Hidden label

- **WHEN** `showTooltipLabel` is false
- **THEN** the visible tooltip SHALL not show the category label
- **AND** the live region SHALL still announce it

#### Scenario: Cursor

- **WHEN** `showTooltipCursor` is false
- **THEN** no cursor highlight SHALL be drawn when the tooltip is active
- **AND** without it the cursor SHALL be drawn as before

#### Scenario: Defaults

- **WHEN** none of the tooltip appearance props is set
- **THEN** the tooltip SHALL show the color swatch and the label, as before

### Requirement: Chart Separators

`PieChart` and `RadialChart` SHALL accept `separator`.

#### Scenario: Default separator

- **WHEN** `separator` is not set or is `"stroke"`
- **THEN** adjacent slices and rings SHALL be separated by a 2 px stroke in the
  `bg` color, as before

#### Scenario: No separator

- **WHEN** `separator` is `"none"`
- **THEN** no stroke SHALL be drawn between slices or rings
- **AND** the documentation SHALL say that neighbouring colors then touch and
  must be checked by the consumer

### Requirement: Chart Custom Marks

Charts SHALL accept render functions with Nimbus types for marks that props
cannot describe.

#### Scenario: Custom dot

- **WHEN** `LineChart` or `Chart.Line` receives `renderDot`
- **THEN** it SHALL call the function for each data point with `x`, `y`,
  `index`, `datum` and the series `color`
- **AND** it SHALL draw the returned SVG element at that point
- **AND** the payload SHALL contain no Recharts type

#### Scenario: Custom category label

- **WHEN** `RadarChart` receives `renderCategoryLabel`
- **THEN** it SHALL call the function for each spoke label with `x`, `y`,
  `textAnchor`, `index`, `value` and `datum`
- **AND** it SHALL draw the returned SVG element instead of the default label

#### Scenario: Documented duty

- **WHEN** a consumer reads the documentation of a render function prop
- **THEN** it SHALL say that the consumer keeps the text contrast and does not
  use color as the only signal

### Requirement: Chart Multi-Value Pie and Radial

`PieChart` and `RadialChart` SHALL accept an array as `valueKey`.

#### Scenario: Concentric pie rings

- **WHEN** `PieChart` has `valueKey` as an array of two or more keys
- **THEN** it SHALL draw one ring per key, from the center out
- **AND** each slice SHALL take its color from its category in `config`
- **AND** the tooltip SHALL show one row per ring, named by `valueLabels` or by
  the key

#### Scenario: Stacked radial segments

- **WHEN** `RadialChart` has `valueKey` as an array and `stacked`
- **THEN** each category SHALL be a ring whose segments are the keys, end to
  end
- **AND** the colors SHALL come from the value keys in `config`
- **AND** the legend SHALL list the value keys

#### Scenario: String valueKey

- **WHEN** `valueKey` is a string
- **THEN** the chart SHALL behave as before
