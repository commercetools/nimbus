## ADDED Requirements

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
