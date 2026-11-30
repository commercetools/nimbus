## Purpose

Charts that show data series in Area, Bar, Line, Pie, Radar and Radial form,
with Nimbus colors, tooltips, legends and accessible keyboard and screen reader
behavior.

## Requirements

### Requirement: Chart Components

The system SHALL export `AreaChart`, `BarChart`, `LineChart`, `PieChart`,
`RadarChart` and `RadialChart` from `@commercetools/nimbus`.

#### Scenario: Chart renders data

- **WHEN** a chart receives `data`, `config` and `aria-label`
- **THEN** it SHALL render an SVG chart that shows each configured series
- **AND** it SHALL set `displayName`

#### Scenario: Cartesian chart props

- **WHEN** `AreaChart`, `BarChart`, `LineChart` or `RadarChart` is used
- **THEN** it SHALL accept `xAxisKey` and `series`
- **AND** SHALL accept `showGrid` and `showTooltip`
- **AND** SHALL accept `showLegend`, which is effective only for a single series

#### Scenario: Stacked series

- **WHEN** `AreaChart` or `BarChart` receives `stacked`
- **THEN** it SHALL stack the series on top of each other

#### Scenario: Category chart props

- **WHEN** `PieChart` or `RadialChart` is used
- **THEN** it SHALL accept `nameKey` and `valueKey` instead of `xAxisKey` and
  `series`
- **AND** each category SHALL take its color from the `config` entry for its
  name

#### Scenario: Recharts is not part of the public API

- **WHEN** a consumer imports from `@commercetools/nimbus`
- **THEN** the six charts, the `Chart` namespace and the shared chart types
  SHALL be exported for charts
- **AND** no Recharts component, hook or type SHALL be exported or required to
  use a chart
- **AND** charts SHALL accept only the documented props, not Recharts parts as
  children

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

### Requirement: Recharts Dependency

The system SHALL treat Recharts as an external, regular dependency of
`@commercetools/nimbus`.

#### Scenario: Package setup

- **WHEN** the `@commercetools/nimbus` package is built and published
- **THEN** `recharts` and `react-is` SHALL be dependencies, and `recharts` SHALL
  be external in the library build
- **AND** `pnpm check:bundle-size` and `pnpm check:bundler-compat` SHALL pass

#### Scenario: Installation docs

- **WHEN** a consumer reads the installation docs
- **THEN** a "Charts" section SHALL say that nothing needs to be installed

### Requirement: Chart Config

The system SHALL accept a `ChartConfig` that maps each data key to a label and a
chart palette name.

#### Scenario: Palette is optional

- **WHEN** a config entry has no `palette`
- **THEN** the chart SHALL use the palette of the default order that matches the
  position of the series (or category)

#### Scenario: Palette color

- **WHEN** a config entry has `palette: "violet"`
- **THEN** the series SHALL be drawn with `var(--nimbus-colors-violet-9)`, the
  palette solid (step 9), unchanged
- **AND** the color SHALL change with light and dark mode without JavaScript
- **AND** the chart SHALL add no color tokens, because Nimbus verifies the
  solids with APCA

#### Scenario: Palette names are typed

- **WHEN** a consumer writes a palette name in `config`
- **THEN** TypeScript SHALL accept only the chart palette names
- **AND** SHALL report an error for a palette with a black contrast color (for
  example `yellow`)

#### Scenario: Labels

- **WHEN** a config entry has a `label`
- **THEN** the tooltip and the legend SHALL show that label and the same color
  as the series

#### Scenario: Unknown series key

- **WHEN** `series` contains a key that is not in `config`
- **THEN** the chart SHALL skip that series
- **AND** SHALL log a warning in development

#### Scenario: Invalid palette at run time

- **WHEN** a config entry has a palette name that is not a chart palette (for
  example from untyped data)
- **THEN** the chart SHALL log a warning in development
- **AND** SHALL use the first palette in the default order in production

### Requirement: Chart Accessibility

Charts SHALL meet WCAG 2.1 AA.

#### Scenario: Required label

- **WHEN** a consumer uses a chart without `aria-label` or `aria-labelledby`, or
  with both
- **THEN** TypeScript SHALL report an error

#### Scenario: Recharts defaults are kept

- **WHEN** a chart is rendered
- **THEN** it SHALL keep the Recharts accessibility layer defaults, which are
  `role="application"` and `tabIndex={0}`
- **AND** a story test SHALL check both

#### Scenario: Keyboard navigation

- **WHEN** the chart has focus and the user presses ArrowRight or ArrowLeft
- **THEN** the active data point SHALL move to the next or previous point
- **AND** the tooltip SHALL show that point
- **AND** the chart SHALL be reachable with the Tab key
- **AND** pressing Enter SHALL hide or show the tooltip

#### Scenario: Screen reader

- **WHEN** the active data point changes
- **THEN** the tooltip content SHALL be announced through a live region that
  stays mounted
- **AND** the live region SHALL have `role="status"` and `aria-live="polite"`
- **AND** the visible tooltip SHALL be hidden from assistive technology

#### Scenario: Legend with two or more series

- **WHEN** a chart has two or more series or categories
- **THEN** the legend SHALL be shown with a text label for each series
- **AND** `showLegend` SHALL have no effect on that chart

#### Scenario: Single series legend

- **WHEN** a chart has one series
- **THEN** the legend SHALL be shown only when `showLegend` is true

#### Scenario: Separation of adjacent shapes

- **WHEN** a Bar chart has adjacent bars, or a Pie or Radial chart has adjacent
  slices
- **THEN** they SHALL be separated by a 2 px stroke in the `bg` color

#### Scenario: Series with many lines

- **WHEN** a `LineChart` has more than 3 series
- **THEN** each line SHALL also have a dash pattern from a list of six different
  patterns
- **AND** with more than 6 series the patterns SHALL repeat

#### Scenario: Default palette order

- **WHEN** a chart assigns palettes by default order
- **THEN** the default order SHALL have exactly 11 palettes, in this order:
  `ctviolet`, `orange`, `teal`, `crimson`, `blue`, `grass`, `plum`, `bronze`,
  `cyan`, `red`, `slate`
- **AND** a chart with more than 11 series SHALL warn in development and reuse
  palettes in the same order
- **AND** a consumer MAY choose any other chart palette by name
- **AND** a unit test SHALL check the order

#### Scenario: Text contrast

- **WHEN** a chart shows text (axis labels, legend, tooltip, empty state)
- **THEN** the text SHALL use the `fg` or `fg.subtle` token
- **AND** SHALL have at least 4.5:1 contrast against its background in light and
  dark mode

#### Scenario: Grid lines

- **WHEN** a chart shows grid lines
- **THEN** they SHALL be decorative and need not reach 3:1

### Requirement: Chart Axis Labels

Cartesian charts SHALL keep the first and last x axis label.

#### Scenario: Long or many labels

- **WHEN** a Bar, Line or Area chart has x axis labels that do not all fit
- **THEN** the first and the last label SHALL be drawn and lie inside the chart
- **AND** labels in between that would overlap SHALL be dropped
- **AND** Line and Area charts SHALL keep a 12 px margin on the left and right

### Requirement: Radial Rings

A `RadialChart` SHALL draw one ring for each category.

#### Scenario: Ring geometry

- **WHEN** a `RadialChart` is drawn
- **THEN** each ring SHALL start at the top and grow clockwise on a light gray
  track
- **AND** when `maxValue` is not set, the ring with the largest value SHALL be
  a full circle, and every other ring SHALL be drawn relative to it

### Requirement: Chart Appearance

Charts SHALL have a clean, light look in Nimbus colors.

#### Scenario: Visual traits

- **WHEN** a chart is rendered
- **THEN** its grid, axes, bar and slice shapes, tooltip and legend SHALL follow
  the visual traits recorded in `design.md`
- **AND** all colors SHALL come from Nimbus tokens

#### Scenario: Smooth curves without overshoot

- **WHEN** a `LineChart` or an `AreaChart` draws a series
- **THEN** it SHALL use monotone interpolation, so a curve never goes below the
  lowest or above the highest value of the data

#### Scenario: Area fill

- **WHEN** an `AreaChart` draws the area under a line
- **THEN** the area SHALL use a vertical gradient of the series color, from
  about 0.8 opacity at the line to about 0.1 opacity at the baseline
- **AND** the line on top SHALL use the full series color

### Requirement: Chart Motion

Charts SHALL respect the reduced motion preference.

#### Scenario: Animation prop

- **WHEN** a chart receives `isAnimationActive`
- **THEN** it SHALL turn the Recharts draw animation on or off accordingly

#### Scenario: Reduced motion

- **WHEN** `isAnimationActive` is not set and the user prefers reduced motion
- **THEN** the chart SHALL draw without animation

### Requirement: Chart States

Charts SHALL show clear empty and loading states.

#### Scenario: Empty data

- **WHEN** `data` is an empty array
- **THEN** the chart SHALL show an empty state instead of a blank area

#### Scenario: Loading

- **WHEN** `isLoading` is true
- **THEN** the chart SHALL show the Nimbus skeleton

#### Scenario: Container size

- **WHEN** the parent has no fixed height
- **THEN** the chart SHALL use a default aspect ratio and SHALL NOT collapse to
  zero height

### Requirement: Chart Tooltip and Legend

Charts SHALL show a Nimbus-styled tooltip and legend that read the shared
config.

#### Scenario: Tooltip

- **WHEN** `showTooltip` is true and the user hovers or focuses a data point
- **THEN** a tooltip SHALL show the label, color and value of each series at
  that point

#### Scenario: Legend content

- **WHEN** the legend is shown
- **THEN** it SHALL show the label and color of each series

### Requirement: Chart Tests and Docs

Each chart SHALL have Storybook tests, documentation and a consumer example.

#### Scenario: Story tests

- **WHEN** story tests run for a chart
- **THEN** they SHALL cover render, empty state, loading state, tooltip and
  legend, keyboard navigation, and light and dark mode
- **AND** the same cases SHALL be covered for every chart type, with the cases
  that do not apply to a type recorded in its story file
- **AND** snapshotted chart stories SHALL turn off or finish the Recharts
  animation, because Chromatic does not pause JavaScript animations

#### Scenario: Consumer example

- **WHEN** a consumer reads the developer documentation of a chart
- **THEN** it SHALL include a copy-ready example from `*.docs.spec.tsx`

### Requirement: Chart Compatibility of Additions

Every prop and part that this capability adds after the first release SHALL be
optional and SHALL NOT change the output of a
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

### Requirement: Chart Labels and Center Content

Charts SHALL accept optional text labels on data marks and optional content in
the center of a donut or a radial ring.

#### Scenario: Value labels

- **WHEN** `BarChart`, `LineChart`, `Chart.Bar` or `Chart.Line` receives
  `showValueLabels`
- **THEN** each data mark SHALL show its value, formatted with `valueFormatter`
  when it is set
- **AND** the text SHALL use the `fg` or `fg.subtle` token
- **AND** without `showValueLabels` no value labels SHALL be shown

#### Scenario: Category labels

- **WHEN** `BarChart`, `LineChart`, `Chart.Bar` or `Chart.Line` receives
  `showCategoryLabels` (the parts also need `categoryKey`)
- **THEN** each data mark SHALL show its category name
- **AND** a horizontal bar SHALL show it inside the bar, at the start, in the
  text color of the bar color, and a vertical bar SHALL show it above the bar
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

#### Scenario: Center content

- **WHEN** `PieChart` (with `innerRadius`) or `RadialChart` receives
  `centerContent`
- **THEN** the content SHALL be drawn in the center of the hole
- **AND** text in it SHALL use the Nimbus text tokens
- **AND** without `centerContent` nothing SHALL be drawn there

#### Scenario: Center label for assistive technology

- **WHEN** `centerLabel` (a string) is set
- **THEN** it SHALL be part of the accessible description of the chart group
- **AND** `centerContent` itself SHALL stay outside the accessible name

### Requirement: Chart Shape Options

Charts SHALL accept optional props for the shape of their data marks.

#### Scenario: Bar options

- **WHEN** `BarChart` receives `orientation`, `barGap`, `barSize` or
  `barRadius`, or `Chart.Bar` receives `barSize` or `barRadius`
- **THEN** with `orientation="horizontal"` (`BarChart` only) the bars SHALL grow
  from left to right, the category axis SHALL be vertical, and the value axis
  SHALL be hidden unless `showYAxis` is set
- **AND** in a horizontal chart ArrowDown and ArrowUp SHALL move the active data
  point to the next and previous category, and ArrowLeft and ArrowRight SHALL
  not move it
- **AND** `barSize` SHALL set the bar thickness in px, `barGap` (`BarChart` only)
  the gap between bars of a group in px, and `barRadius` the corner radius in px
  (for stacked bars only the outer ends of the stack)
- **AND** without them the bars SHALL be vertical with today's size, gap and
  corners

#### Scenario: Line options

- **WHEN** `LineChart` or `Chart.Line` receives `curve`, `showDots`, `dotSize`
  or `connectNulls`
- **THEN** `showDots` SHALL draw a dot of `dotSize` px radius at each point,
  `curve` SHALL change the interpolation, and `connectNulls` SHALL join the
  line across missing values
- **AND** `curve` SHALL accept only `"monotone"`, `"linear"` and `"step"`
- **AND** without them the line SHALL be monotone, without dots, and SHALL have
  a gap at a missing value

#### Scenario: Area options

- **WHEN** `AreaChart` or `Chart.Area` receives `curve`, `areaFill` or `connectNulls`
- **THEN** the area SHALL change accordingly
- **AND** the gradient SHALL stay as described in "Area fill"

#### Scenario: Percent stacking

- **WHEN** `AreaChart` has `stacked="percent"`
- **THEN** each category SHALL add up to the full height
- **AND** `stacked={true}` SHALL still stack the absolute values
- **AND** `Chart.Plot` SHALL accept `stackMode="percent"` for composed charts

#### Scenario: Pie options

- **WHEN** `PieChart` receives `startAngle`, `endAngle`, `showLabels` or
  `centerContent`
- **THEN** `startAngle` and `endAngle` SHALL set the sweep in degrees
- **AND** without them the pie SHALL start at 3 o'clock and run counterclockwise,
  as before (`startAngle` 90 and `endAngle` -270)
- **AND** text in `centerContent` SHALL use the Nimbus text tokens

#### Scenario: Radar options

- **WHEN** `RadarChart` receives a radius axis option, `showDots`, `dotSize`,
  `polygonFillOpacity`, `gridShape` or `gridRadii`
- **THEN** `showRadiusAxis` with `radiusAxisAngle` SHALL draw a radius axis at
  that angle, `showDots` SHALL draw dots of `dotSize` px radius,
  `polygonFillOpacity` SHALL set the polygon fill opacity from 0 to 1,
  `gridShape` SHALL be `"polygon"` or `"circle"`, and `gridRadii` SHALL draw
  grid rings at those pixel radii
- **AND** without them the grid SHALL be a polygon, there SHALL be no dots, and
  the fill opacity SHALL be 0.3

#### Scenario: Radial options

- **WHEN** `RadialChart` receives `innerRadius`, `startAngle` or `endAngle`
- **THEN** `innerRadius` SHALL set the hole as a percentage of the outer radius,
  `startAngle` and `endAngle` the sweep, and `cornerRadius` the corner radius of
  the ring ends in px
- **AND** a sweep larger than 360 degrees SHALL be limited to 360 degrees
- **AND** angles SHALL be degrees, clockwise from 12 o'clock
- **AND** without them the geometry SHALL be as described in "Ring geometry"

### Requirement: Chart Fill and Grid Options

Charts SHALL accept optional props for the fill and the grid.

#### Scenario: Area fill

- **WHEN** `AreaChart` or `Chart.Area` receives `areaFill="solid"`
- **THEN** the area SHALL use one flat opacity of the series color
- **AND** with `areaFill="gradient"` or no `areaFill`, the area SHALL use the gradient
  described in "Area fill"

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

### Requirement: Chart Custom Marks

Charts SHALL accept render functions with Nimbus types for marks that props
cannot describe.

#### Scenario: Custom dot

- **WHEN** `LineChart` or `Chart.Line` receives `renderDot`
- **THEN** it SHALL call the function for each data point with `x`, `y`,
  `index`, `datum`, the series `color` and the `seriesKey`
- **AND** it SHALL draw the returned SVG element at that point
- **AND** the payload SHALL contain no Recharts type

#### Scenario: Custom category label

- **WHEN** `RadarChart` receives `renderCategoryLabel`
- **THEN** it SHALL call the function for each spoke label with `x`, `y`,
  `textAnchor`, `index`, `value` and `datum`
- **AND** it SHALL draw the returned SVG element instead of the default label

#### Scenario: Decorative wrapper

- **WHEN** a render function returns an element
- **THEN** Nimbus SHALL wrap it in a `g` element with `aria-hidden="true"`,
  `pointer-events="none"` and `focusable="false"`
- **AND** the consumer SHALL NOT be able to set `tabIndex` or `role` on the
  wrapper

#### Scenario: Documented duty

- **WHEN** a consumer reads the documentation of a render function prop
- **THEN** it SHALL say that the consumer does not use color as the only signal

### Requirement: Chart Multi-Value Pie and Radial

`PieChart` and `RadialChart` SHALL accept an array as `valueKey`.

#### Scenario: Concentric pie rings

- **WHEN** `PieChart` has `valueKey` as an array of two or more keys
- **THEN** it SHALL draw one ring per key, from the center out
- **AND** each slice SHALL take its color from its category in `config`
- **AND** the tooltip SHALL show one row per ring, named by `valueLabels` or by
  the key
- **AND** the keyboard SHALL have one stop per category, not one per ring

#### Scenario: Stacked radial segments

- **WHEN** `RadialChart` has `valueKey` as an array and `stacked`
- **THEN** each category SHALL be a ring whose segments are the keys, end to
  end
- **AND** the colors SHALL come from the value keys in `config`
- **AND** the legend SHALL list the value keys

#### Scenario: Separate radial rings

- **WHEN** `RadialChart` has `valueKey` as an array and `stacked` is not set
- **THEN** each value key SHALL draw its own ring next to the others, with the
  colors from the value keys

#### Scenario: String valueKey

- **WHEN** `valueKey` is a string
- **THEN** the chart SHALL behave as before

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

### Requirement: Chart Config Icons

`ChartConfigEntry` SHALL accept an optional `icon`.

#### Scenario: Icon in legend and tooltip

- **WHEN** a config entry has an `icon`
- **THEN** the legend and the tooltip SHALL show the icon, in the series color,
  in place of the color swatch, next to the text label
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
- **AND** with more than one series the option SHALL be ignored

#### Scenario: Negative values

- **WHEN** `negativePalette` is set and a value is below zero
- **THEN** that bar SHALL use the `negativePalette` color
- **AND** bars with other values SHALL keep the series color

#### Scenario: Not set

- **WHEN** neither prop is set
- **THEN** all bars of a series SHALL use the series color

#### Scenario: Exception to the fixed separator rule

- **WHEN** a consumer sets `separator="none"` on purpose
- **THEN** it SHALL be the only way to remove the 2 px `bg` stroke between
  adjacent slices or rings
- **AND** all other fixed accessibility rules SHALL still apply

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

- **WHEN** `renderTooltipContent` is set on `Chart.Tooltip` or a chart
- **THEN** it SHALL receive the label and a list of series entries with `key`,
  `label`, `color` and `value`
- **AND** its output SHALL be drawn instead of the default rows

#### Scenario: Announcement is kept

- **WHEN** custom tooltip content is shown
- **THEN** the live region SHALL still announce the default text for the active
  data point
- **AND** the visible content SHALL be hidden from assistive technology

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
