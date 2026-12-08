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


## ADDED Requirements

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
