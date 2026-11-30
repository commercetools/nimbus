## Context

The charts from `add-charts` are archived in
`openspec/changes/archive/2026-11-19-add-charts/` and synced to
`openspec/specs/nimbus-charts/spec.md`. This change adds options to them.

**Principle (from the user).** Nimbus is an anti-corruption layer (ACL) for
Recharts. Nimbus has strong opinions on layout and styling, and few opinions on
charting. So: prefer optional props with Nimbus styling as the default, over
hard-coded Recharts values. Keep fixed only the accessibility rules. Consumers
never import from `recharts` (archived `design.md:144` decision 2, and
`design.md:155` decision 2a). All additions are non-breaking: existing defaults
and output stay the same. The charts are in Beta, so new props need no extra label.

### What is fixed today (verified in code)

Paths are under `packages/nimbus/src/components/`.

| Area                 | Fixed value                                                                                                                                                                  | Source                                                                                                                             |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| X axis               | `axisLine={false}`, `tickLine={false}`, `interval="preserveStartEnd"`; the only prop is `dataKey`                                                                            | `charts/chart/components/chart-x-axis.tsx:4-7,23-28`                                                                                      |
| Y axis               | does not exist                                                                                                                                                               | `charts/chart/chart.tsx:22-128` (no `YAxis` part); archived `design.md:309`                                                               |
| Grid                 | `vertical={false}`; no props                                                                                                                                                 | `charts/chart/components/chart-grid.tsx:13`                                                                                               |
| Margin               | `{ left: 12, right: 12 }` in `Chart.Plot`, `LineChart`, `AreaChart`; `BarChart` sets none                                                                                    | `charts/chart/components/chart-plot.tsx:32`, `charts/line-chart/line-chart.tsx:35`, `charts/area-chart/area-chart.tsx:39`, `charts/bar-chart/bar-chart.tsx:32` |
| Value format         | `useNumberFormatter()` with no options, in the tooltip and in the screen reader text                                                                                         | `charts/chart/components/chart-tooltip.tsx:45,66-73`                                                                                      |
| Events               | no data point callbacks. Note: the chart root takes `HTMLChakraProps<"div">`, so a root `onClick` is accepted today, but it is a plain `div` event and carries no data point | `charts/chart/chart.types.ts:93-96`, `charts/chart/chart-container.tsx:119`                                                                      |
| Tooltip and legend   | Nimbus components only; the legend is an HTML list below the plot                                                                                                            | `charts/chart/components/chart-tooltip.tsx`, `charts/chart/chart-container.tsx:125`                                                              |
| Series color         | only a palette name                                                                                                                                                          | `charts/chart/chart.types.ts:37-49`; archived `design.md:98`                                                                              |
| Bar                  | vertical bars; `fill`, 2 px `bg` stroke; no size, gap, radius or labels                                                                                                      | `charts/chart/components/chart-bar.tsx:31-38`                                                                                             |
| Line                 | `type="monotone"`, `dot={false}`; no `connectNulls`                                                                                                                          | `charts/chart/components/chart-line.tsx:55,59`                                                                                            |
| Area                 | `type="monotone"`, fixed gradient (0.8 to 0.1), `stacked` is a boolean                                                                                                       | `charts/chart/components/chart-area.tsx:36-53`, `charts/area-chart/area-chart.tsx:83`                                                            |
| Pie                  | no `innerRadius`, no angles, no labels                                                                                                                                       | `charts/pie-chart/pie-chart.tsx:28-35`                                                                                                    |
| Radar                | `PolarGrid` with defaults, no radius axis, `dot={false}`, fill opacity `0.3`                                                                                                 | `charts/radar-chart/radar-chart.tsx:14,30,41`                                                                                             |
| Radial               | `innerRadius="20%"`, `outerRadius="100%"`, `startAngle={90}`, `endAngle={-270}`; the axis domain ends at the largest value                                                   | `charts/radial-chart/radial-chart.tsx:36-63`                                                                                              |
| `xAxisKey`, `series` | plain `string` and `string[]`; `data` is `readonly object[]`                                                                                                                 | `charts/bar-chart/bar-chart.types.ts:15,20`, `charts/chart/chart.types.ts:105`                                                                   |

### Verified against Recharts 3.10.1

Installed version: `packages/nimbus/node_modules/recharts/package.json`
(`3.10.1`). Paths below are under
`packages/nimbus/node_modules/recharts/types/`. A prop is proposed only if it is
listed here.

| Feature           | Recharts prop                                                                                                                                                                 | Source                                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Y axis            | `YAxis` with `hide`, `tickCount`, `tickFormatter`, `domain`, `width` (`number` or `'auto'`)                                                                                   | `cartesian/YAxis.d.ts:5,53,107`; `util/types.d.ts:744,767,793`; `state/cartesianAxisSlice.d.ts:121`      |
| X axis formatter  | `XAxis` extends the same axis props, so `tickFormatter` applies                                                                                                               | `cartesian/XAxis.d.ts:5`                                                                                 |
| Grid              | `CartesianGrid` `horizontal`, `vertical`                                                                                                                                      | `cartesian/CartesianGrid.d.ts:65,71`                                                                     |
| Bar               | `barSize`, `maxBarSize`, `radius`, `label`, `background`, `onClick`                                                                                                           | `cartesian/Bar.d.ts:75,117,175,259,279`                                                                  |
| Bar gaps          | chart-level `barGap` (default `4`), `barCategoryGap` (default `"10%"`)                                                                                                        | `util/types.d.ts:1323,1331`; `chart/CartesianChart.d.ts:8-9`                                             |
| Horizontal bars   | chart-level `layout` (`'horizontal'` or `'vertical'`); "defines the orientation of axes, graphical items, and tooltip"                                                        | `util/types.d.ts:1360-1367`                                                                              |
| Line              | `connectNulls`, `dot`, `activeDot`, `type`                                                                                                                                    | `cartesian/Line.d.ts:43,102,116,201`                                                                     |
| Curve types       | `linear`, `step`, `monotone`, `natural` and more                                                                                                                              | `shape/Curve.d.ts:11`                                                                                    |
| Area              | `connectNulls`, `baseValue`, `stackId`, `type`                                                                                                                                | `cartesian/Area.d.ts:108,116,202,221`                                                                    |
| 100% stacking     | chart-level `stackOffset`, type includes `'expand'`                                                                                                                           | `util/types.d.ts:33,1396`; `ComposedChart` takes `CartesianChartProps` (`chart/ComposedChart.d.ts:1-12`) |
| Pie               | `innerRadius` (`number` or `string`), `startAngle`, `endAngle`, `paddingAngle`, `cornerRadius`, `label`, `minAngle`, `onClick`                                                | `polar/Pie.d.ts:27,31,38,43,50,100,230,252`                                                              |
| Radar             | `dot`, `activeDot`, `label`; `fillOpacity` is an SVG prop (`Props` includes `SVGProps`)                                                                                       | `polar/Radar.d.ts:26,89,112,153`                                                                         |
| Radar grid        | `PolarGrid` `gridType: 'polygon' or 'circle'` (default `'polygon'`)                                                                                                           | `polar/PolarGrid.d.ts:50,103`                                                                            |
| Radar radius axis | `PolarRadiusAxis` with `domain`, `angle`, `tick`, `axisLine`                                                                                                                  | `polar/PolarRadiusAxis.d.ts:21,30,72,154`                                                                |
| Radial            | `RadialBar` `background`, `cornerRadius`, `label`, `onClick`; `PolarAngleAxis` has `domain`                                                                                   | `polar/RadialBar.d.ts:20,96,126,148`; `polar/PolarAngleAxis.d.ts:64-73`                                  |
| Chart events      | `onClick`, `onMouseEnter`, `onMouseMove`, `onMouseLeave` receive `MouseHandlerDataParam` (with `activeIndex`, `isTooltipActive`); cartesian and polar charts both extend this | `chart/types.d.ts:5-30`; `util/types.d.ts:1217,1315,1399`; `synchronisation/types.d.ts:7-19`             |
| Tooltip           | `content`, `formatter`, `labelFormatter`                                                                                                                                      | `component/Tooltip.d.ts:65,88,122`                                                                       |
| Reference marks   | `ReferenceLine` (`x`, `y`, `segment`, `label`, SVG props); `ReferenceArea` (`x1`, `x2`, `y1`, `y2`, `label`)                                                                  | `cartesian/ReferenceLine.d.ts:44,53,57,102`; `cartesian/ReferenceArea.d.ts:21-57,88`                     |

### Recharts internals (reviewer round, read from the installed `es6/` source)

Paths are under `packages/nimbus/node_modules/recharts/es6/`; line numbers are
approximate (from a source-reading review, not re-checked by me). "Verified"
means read in source. Spikes in `tasks.md` re-check what matters.

- **Y axis with `stackOffset="expand"`:** the numeric domain is `[0,1]`
  (`state/selectors/axisSelectors.js:805,820`); `tickFormatter` gets the tick
  value, a fraction (`cartesian/getTicks.js:146`). Verified.
- **`RadialBar` above the angle domain:** `PolarAngleAxis` hard-codes
  `allowDataOverflow: false` (`polar/PolarAngleAxis.js:258`) and the domain is
  widened to include the data (`util/isDomainSpecifiedByUser.js:21-33`), so the
  ring is rescaled, not clipped. Verified. Nimbus therefore clamps the plotted
  value (decision in change `add-chart-customization`).
- **Sweep above 360 degrees:** `Pie` clamps to 360 (`polar/Pie.js:178`).
  `RadialBar` does not clamp, but `Sector` caps an arc at 359.999
  (`shape/Sector.js:13`). Verified. Nimbus caps the sweep at 360.
- **`connectNulls`:** default `false` for `Line` (`cartesian/Line.js:124`).
- **Horizontal bars:** `ComposedChart` forwards `layout`. A vertical layout
  needs `XAxis type="number"` and `YAxis type="category"` with a `dataKey`
  (`axisSelectors.js:76,121`). `CartesianGrid` ignores the layout, so Nimbus
  must flip `vertical`/`horizontal`. The bar-shaped cursor is used only for
  `BarChart` (`component/Cursor.js`), so in `ComposedChart` it is a line.
  Keyboard handles only ArrowLeft, ArrowRight, Enter
  (`state/keyboardEventsMiddleware.js:~45`).
- **`shape` / `activeBar` / `activeShape`:** they only draw. Keyboard state is
  in the Redux middleware, so they do not break the keyboard tooltip. A `shape`
  gets `index`; for `Bar` it is the render index, the data index is
  `originalDataIndex`. An `activeShape` with a string `fill` changes the tooltip
  color (`Pie.js:~97`). Verified.
- **Controlled active index:** there is no public setter. Precedence: mouse,
  keyboard, sync, `active` prop, `defaultIndex`
  (`combineTooltipInteractionState.js`). `defaultIndex` applies only until the
  first hover. `cursor={false}` works (`component/Cursor.js:56`). So
  `highlightedIndex` must be drawn with `Cell` or `shape`, not by driving the
  tooltip. Verified.
- **Several `Pie` children:** tooltip data is the concatenation of each item's
  data (`axisSelectors.js:280`), so keyboard can step to indexes beyond one ring
  (2N); keyboard tooltip shows only the first `Pie`; both rings highlight the
  same index; hover is per ring. Verified; the 2N step is confirmed in B0.2 for `data` on each `Pie`.
- **Stacked `RadialBar`:** polar axes ignore stack totals; values are truncated
  to the axis domain (`RadialBar.js:~366`). An explicit
  `PolarAngleAxis type="number" domain=[0,total]` is needed, plus one `stackId`.
  Verified.
- **Render function props:** `Line dot` gets
  `cx, cy, index, dataKey, value, payload, points, r`; `PolarAngleAxis tick`
  gets `x, y, textAnchor, index, payload` (label is `payload.value`;
  `tickFormatter` is not applied); `Pie label` gets
  `x, y, textAnchor, midAngle, percent, name, value, payload, index`;
  `LabelList content` gets `value, index, viewBox, x, y` and no `payload` (look
  up the row by `index`). Verified.
- **`PolarGrid`:** `polarRadius` values are pixels, used as circle radius
  (`polar/PolarGrid.js`); not responsive. `opacity` dims lines too;
  `fillOpacity` dims only the fill. Verified.

Still not verified: how Recharts places a donut center label (Nimbus draws it in
HTML), and the five basic variants marked "name" below (not analyzed in detail).

## Coverage of the 70 chart variants

The goal is that Nimbus covers **all** 70 variants of the chart types. All 70 are covered below. Where a variant needs a
design step, a spike in `tasks.md` checks it before the work starts.

**Variants.** 70 variants: area (10), bar (10), line (10), pie (11), radial (6), radar (14) and tooltip (9). Five basic variants are marked "name" (area `default`, area `stacked`, bar `default`, line `default` and line `multiple`). They use features that exist, so they were not analyzed further.

**Effort** is my estimate and was not measured. S: one optional prop on an
existing code path. M: needs a design step or a new data shape rule. L: a new
data shape (several values per category).

One difference is not a gap: most area variants use `type="natural"`.
Nimbus keeps `monotone` on purpose (archived `design.md`, decision 8a).

| Type    | Variant              | What the code shows                                                                                                       | Covered by                                                                   | Phase, effort                       |
| ------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------- |
| Area    | default              | basic (name)                                                                                                              | existing                                                                     | none                                |
| Area    | stacked              | `stackId="a"` (code of `axes`)                                                                                            | existing `stacked`                                                           | none                                |
| Area    | legend               | `ChartLegend`, stacked                                                                                                    | existing legend rule                                                         | none                                |
| Area    | linear               | `type="linear"`, flat fill `fillOpacity={0.4}`                                                                            | `curve="linear"`, `areaFill="solid"`                                         | 4, S                                |
| Area    | step                 | `type="step"`, flat fill, tooltip `hideLabel`                                                                             | `curve="step"`, `areaFill="solid"`, `showTooltipLabel`                       | 4 and 6, S                          |
| Area    | stacked-expand       | `stackOffset="expand"`, no Y axis                                                                                         | `stacked="percent"`                                                          | 4, S                                |
| Area    | gradient             | gradients 0.8 to 0.1, `fillOpacity={0.4}`, natural                                                                        | the default `areaFill="gradient"` (already today's Nimbus fill)              | none                                |
| Area    | axes                 | `XAxis tickFormatter`, `YAxis tickCount={3}`, stacked, flat fill                                                          | Y axis, `tickCount`, `categoryFormatter`, `areaFill="solid"`                 | 2 and 4, S                          |
| Area    | icons                | `icon` per series in the config, legend, tooltip `indicator="line"`                                                       | `icon`, `tooltipIndicator="line"`                                            | 5 and 6, S                          |
| Area    | interactive          | a Select outside the chart filters `data`                                                                                 | docs example                                                                 | 3, S                                |
| Bar     | default              | basic (name)                                                                                                              | existing                                                                     | none                                |
| Bar     | multiple             | two bars, `radius={4}`, tooltip `indicator="dashed"`                                                                      | existing, `barRadius`, `tooltipIndicator="dashed"`                           | 4 and 6, S                          |
| Bar     | stacked              | `stackId`, `radius={[0,0,4,4]}` and `[4,4,0,0]` (outer ends only), legend                                                 | existing `stacked`, `barRadius` (rounds the outer ends of a stack)           | 4, S                                |
| Bar     | horizontal           | `layout="vertical"`, `YAxis type="category"` with `tickFormatter`, hidden `XAxis`, `radius={5}`                           | `orientation="horizontal"`, `categoryFormatter`, `barRadius`                 | 4, M                                |
| Bar     | label                | `LabelList position="top" offset={12}`                                                                                    | `showValueLabels`                                                            | 4, S                                |
| Bar     | label-custom         | horizontal; `LabelList` category at `insideLeft`, value at `right`                                                        | `orientation`, `showCategoryLabels`, `showValueLabels`                       | 4, M                                |
| Bar     | mixed                | a `fill` in each row, horizontal, label through `tickFormatter` from config, tooltip `hideLabel`                          | `colorByCategory`, `orientation`, `showTooltipLabel`                         | 5, M                                |
| Bar     | negative             | `Cell` fill by sign, `LabelList` shows the month, no axes                                                                 | `negativePalette`, `showCategoryLabels`                                      | 5, S                                |
| Bar     | active               | `shape` function for index 2: opacity 0.8 and dashed outline                                                              | `highlightedIndex`                                                           | 3, M                                |
| Bar     | interactive          | buttons outside the chart switch `dataKey`                                                                                | docs example                                                                 | 3, S                                |
| Line    | default              | basic (name)                                                                                                              | existing                                                                     | none                                |
| Line    | multiple             | several lines (name)                                                                                                      | existing                                                                     | none                                |
| Line    | linear               | `type="linear"`, `dot={false}`                                                                                            | `curve="linear"`                                                             | 4, S                                |
| Line    | step                 | `type="step"`, `dot={false}`                                                                                              | `curve="step"`                                                               | 4, S                                |
| Line    | dots                 | `dot={{ fill }}`, `activeDot={{ r: 6 }}`                                                                                  | `showDots`, `dotSize`                                                        | 4, S                                |
| Line    | dots-custom          | `dot` render function that draws an icon (`GitCommitVertical`)                                                            | `renderDot`                                                                  | 4, M                                |
| Line    | dots-colors          | `dot` render function, color from `payload.fill` of each row                                                              | `renderDot` (gets `datum` and `color`)                                       | 4, M                                |
| Line    | label                | `LabelList position="top" offset={12}`, `margin.top` 20                                                                   | `showValueLabels` (adds room at the top)                                     | 4, S                                |
| Line    | label-custom         | `LabelList` with a `formatter` that turns the browser key into its label; x axis is the browser                           | `showCategoryLabels`                                                         | 4, S                                |
| Line    | interactive          | buttons outside the chart switch `dataKey`                                                                                | docs example                                                                 | 3, S                                |
| Pie     | simple               | basic, tooltip `hideLabel`                                                                                                | existing, `showTooltipLabel`                                                 | 6, S                                |
| Pie     | legend               | `ChartLegend nameKey="browser"`                                                                                           | existing legend rule                                                         | none                                |
| Pie     | donut                | `innerRadius={60}`                                                                                                        | `innerRadius`                                                                | 1, S                                |
| Pie     | donut-text           | `Label content` in the center: total and caption                                                                          | `centerContent`                                                              | 4, M                                |
| Pie     | donut-active         | `shape` function: `Sector` with `outerRadius + 10` for index 0                                                            | `highlightedIndex`, `innerRadius`                                            | 3, M                                |
| Pie     | interactive          | a Select sets the active slice; the center shows its value                                                                | `highlightedIndex`, `centerContent`, docs example                            | 3 and 4, M                          |
| Pie     | label                | bare `label` prop: values outside, with leader lines                                                                      | `showLabels` (defaults: value, outside, lines)                               | 4, S                                |
| Pie     | label-list           | `LabelList dataKey="browser"` with a `formatter`: names inside the slices                                                 | `showLabels`, `labelContent="name"`, `labelPosition="inside"`                | 4, S                                |
| Pie     | label-custom         | `label` render function that shows the value, `labelLine={false}`                                                         | `showLabels`, `labelContent="value"`, `showLabelLines={false}`               | 4, S                                |
| Pie     | separator-none       | `stroke="0"`                                                                                                              | `separator="none"` (decided by the user, see decision 11)                    | 4, S                                |
| Pie     | stacked              | two `Pie`: solid to radius 60, ring 70 to 90                                                                              | `valueKey` as an array: concentric rings (decision 12)                       | 4, L                                |
| Radar   | default              | basic                                                                                                                     | existing                                                                     | none                                |
| Radar   | multiple             | two `Radar`, `fillOpacity={0.6}`, tooltip `indicator="line"`                                                              | existing, `polygonFillOpacity`, `tooltipIndicator`                           | 4 and 6, S                          |
| Radar   | legend               | legend below, margins                                                                                                     | existing legend rule, `legendPosition`                                       | none                                |
| Radar   | dots                 | `dot={{ r: 4, fillOpacity: 1 }}`, `fillOpacity={0.6}`                                                                     | `showDots`, `dotSize`, `polygonFillOpacity`                                  | 4, S                                |
| Radar   | lines-only           | `fillOpacity={0}`, `radialLines={false}`, two series                                                                      | `polygonFillOpacity={0}`, `showRadialLines={false}`                          | 4, S                                |
| Radar   | grid-circle          | `PolarGrid gridType="circle"`                                                                                             | `gridShape="circle"`                                                         | 4, S                                |
| Radar   | grid-circle-no-lines | `gridType="circle"`, `radialLines={false}`                                                                                | `gridShape`, `showRadialLines={false}`                                       | 4, S                                |
| Radar   | grid-circle-fill     | `PolarGrid` class fill with the series color at 0.2, circle                                                               | `gridShape`, `gridFill`                                                      | 4, S                                |
| Radar   | grid-fill            | the same, polygon                                                                                                         | `gridFill`                                                                   | 4, S                                |
| Radar   | grid-none            | no `PolarGrid`                                                                                                            | existing `showGrid={false}` (`radar-chart.tsx:81`)                           | none                                |
| Radar   | grid-custom          | `radialLines={false}`, `polarRadius={[90]}`, `strokeWidth={1}`                                                            | `showRadialLines={false}`, `gridRadii`                                       | 4, S                                |
| Radar   | icons                | `icon` per series in the config, legend, tooltip `indicator="line"`                                                       | `icon`, `tooltipIndicator`                                                   | 5, S                                |
| Radar   | label-custom         | `PolarAngleAxis tick` render function: two values and the category on a second line                                       | `renderCategoryLabel`                                                        | 4, M                                |
| Radar   | radius               | `PolarRadiusAxis angle={60}`                                                                                              | radius axis option                                                           | 4, S                                |
| Radial  | simple               | `innerRadius={30}`, `outerRadius={110}`, `background`                                                                     | existing, `innerRadius`                                                      | none                                |
| Radial  | label                | `LabelList position="insideStart"` shows the name; `startAngle={-90}`, `endAngle={380}` (470 degrees), `innerRadius={30}` | `showLabels`, `labelContent="name"`, `startAngle`, `endAngle`, `innerRadius` | 4, M (sweep capped at 360, decided) |
| Radial  | grid                 | `PolarGrid gridType="circle"`, `innerRadius={30}`                                                                         | `showGrid`, `innerRadius`                                                    | 4, S                                |
| Radial  | text                 | `startAngle={0}`, `endAngle={250}`, `cornerRadius={10}`, `Label` in the center                                            | angles, `cornerRadius`, `centerContent`                                      | 4, M                                |
| Radial  | shape                | `endAngle={100}`, `PolarGrid polarRadius={[86, 74]}`, `background`, center total                                          | angles, `centerContent`; the track exists                                    | 4, M                                |
| Radial  | stacked              | one ring, two series with `stackId`, `endAngle={180}`, center total                                                       | `valueKey` as an array with `stacked` (decision 12), angles, `centerContent` | 4, L                                |
| Tooltip | default              | stacked bars, `defaultIndex={1}`, `cursor={false}`                                                                        | existing, `defaultActiveIndex`, `showTooltipCursor`                          | 3 and 6, S                          |
| Tooltip | formatter            | `formatter` adds the unit "kcal", no swatch                                                                               | `valueFormatter`, `tooltipIndicator="none"`                                  | 2 and 6, S                          |
| Tooltip | label-formatter      | `labelFormatter` shows a long date; the axis uses a separate short format                                                 | `tooltipLabelFormatter` and `categoryFormatter`                              | 2, S                                |
| Tooltip | label-custom         | `labelKey="activities"` (a config label as header), `indicator="line"`, `defaultIndex={1}`                                | `tooltipLabelFormatter`, `tooltipIndicator`, `defaultActiveIndex`            | 2, 3 and 6, S                       |
| Tooltip | label-none           | `hideIndicator`, `hideLabel`, `defaultIndex={1}`                                                                          | `showTooltipLabel={false}`, `tooltipIndicator="none"`                        | 6, S                                |
| Tooltip | indicator-line       | `indicator="line"`                                                                                                        | `tooltipIndicator="line"`                                                    | 6, S                                |
| Tooltip | indicator-none       | `hideIndicator`                                                                                                           | `tooltipIndicator="none"`                                                    | 6, S                                |
| Tooltip | icons                | `icon` in the config, `hideLabel`                                                                                         | `icon`, `showTooltipLabel`                                                   | 5 and 6, S                          |
| Tooltip | advanced             | `formatter` with units and a Total row, `hideLabel`, `defaultIndex={1}`                                                   | custom tooltip content                                                       | 6, M                                |

**Result.** All 70 are covered. 16 already work. 4 need only a docs example or
are already today's Nimbus look (area `gradient`, and the `interactive` demos of
area, bar and line). The rest need the props listed. Two are large (pie and
radial `stacked`). The `cursor={false}` that most tooltip variants use is covered
by `showTooltipCursor`.

Recharts props behind the new rows, checked in
`packages/nimbus/node_modules/recharts/types/`: Bar `shape`
(`cartesian/Bar.d.ts:137`) and `activeBar` (`:153`); Pie `shape`
(`polar/Pie.d.ts:283`), `activeShape` (`:142`), `paddingAngle` (`:38`), `label`
(`:230`); RadialBar `activeShape` (`polar/RadialBar.d.ts:24`), `cornerRadius`
(`:96`) and `stackId` (`:191`); `PolarGrid` `radialLines` (`:54`), `polarRadius`
(`:45`) and `fill` (`:93`); `PolarAngleAxis` `tick`
(`polar/PolarAngleAxis.d.ts:122`); Line `dot` as a render function
(`cartesian/Line.d.ts:105-118`); Tooltip `defaultIndex`
(`component/Tooltip.d.ts:78`) and `cursor` (`:77`); `ImplicitLabelListType`
includes a content function (`component/LabelList.d.ts:140`).

## How the work is split (decided by the user, 2026-11-19)

The first proposal was one change with 7 phases. Reviewers found the spec and
design too big to review as one unit, so the work is three OpenSpec changes. The
phase numbers of the first proposal are kept in the coverage table.

| Change                            | Phases  | Content                                                                                       |
| --------------------------------- | ------- | --------------------------------------------------------------------------------------------- |
| `add-chart-customization`         | 1 to 3  | donut and `maxValue`; Y axis and formatters; events, highlight, default active point          |
| `add-chart-shape-options`         | 4 and 5 | shape and label options per chart type; `icon`, `colorByCategory`, `negativePalette`          |
| `add-chart-reference-and-tooltip` | 6       | reference marks, margin, legend position, tooltip content and appearance, grid and axis props |
| none (dropped for now)            | 7       | series colors that are not palette names                                                      |

Order: `add-chart-customization` first (it adds `valueFormatter`, which labels
use). `add-chart-shape-options` second. `add-chart-reference-and-tooltip` last.
Archive in that order. Both `add-chart-customization` and
`add-chart-reference-and-tooltip` MODIFY the requirement "Chart Composition"
(new parts); the later one contains the text of the earlier one.

## Decisions made after the reviewer round (2026-11-19)

Chosen by the user:

- Three changes (above). Flat props; only names that collide with Chakra style
  props on the chart root are renamed. Keep `string` typing (no generic `<T>`; a
  tsc test showed a generic breaks `string` variables as keys, union rows,
  `object[]` and `Parameters<typeof Chart>`).
  `ChartDataPoint<TDatum extends object = object>` is exported so a generic can
  come later.
- Space calls `onDataPointClick` for the active point (Enter keeps the tooltip
  toggle). Escape to dismiss the tooltip is a spike, shipped only if feasible.
- `maxValue` clamps the plotted value; sweeps above 360 degrees are capped.
- Pie rings: spike first (data on `PieChart`, one `dataKey` per `Pie`), document
  limits that remain.
- `separator="none"`: docs only.
- Render props: decorative wrapper (`aria-hidden`, no pointer events, no focus,
  no `tabIndex` or `role`), and an optional `centerLabel` string in the
  accessible description. Signatures: `(props) => ReactElement | null`.

Also chosen by the user (asked at the end of the review round):

- Y axis off by default (`showYAxis={false}`).
- Documented grid and axis line props (`vertical`, `horizontal`, `showAxisLine`,
  `showTickLine`; lines only). `interval="preserveStartEnd"` stays fixed.
- No custom legend content. Only `legendPosition` and `config.icon`.
- Series colors that are not palette names: **dropped for now** (no change
  planned). Phase 7 is not written.
- Types: `valueKey: string | readonly string[]`, `series: readonly string[]`,
  `stacked: boolean | "percent"` with `"percent"` on Area only.
- Spikes and the screen reader test stay tasks for the apply run.

Renames to avoid silent collisions with Chakra style props on the root
(`margin`, `fill`, `fillOpacity` exist there): `AreaChart` and `Chart.Area`
`fill` is `areaFill`; Radar `fillOpacity` is `polygonFillOpacity`. `Chart.Plot`
keeps `margin` (it is not a Chakra element).

Angle convention for `startAngle` and `endAngle` on Pie and Radial: degrees,
clockwise from 12 o'clock. Nimbus converts to the Recharts convention
(counterclockwise from 3 o'clock): `recharts = 90 - nimbus`.

## Goals / Non-Goals

**Goals:** every shape, label, grid, center content, render function, separator,
multi-value and config option needed for the 70 variants (see the coverage
table), optional and non-breaking.

**Non-Goals:** Y axis, formatters and events (change `add-chart-customization`),
reference marks and tooltip appearance (change
`add-chart-reference-and-tooltip`), series colors (dropped for now).

## Decisions

### 6. Shape options (Phase 4)

- **Bar:** `orientation="horizontal"` needs the axes to swap. `Chart.XAxis`
  always draws a category axis, so the spike in `tasks.md` decides if a new part
  is needed. `barSize`, `barGap` and `barRadius` are numbers. `showValueLabels`
  draws value labels with the same `valueFormatter` and the `fg.subtle` text
  token.
- **Area:** `stacked="percent"` (Area only; Bar percent is cut because no
  variant needs it) maps to the chart-level `stackOffset="expand"`. The Y axis
  tick value in this mode is a fraction (0 to 1, see "Recharts internals"). The
  part-level `stacked` boolean of `Chart.Area` and `Chart.Bar` cannot set a
  chart-level value, so `Chart.Plot` gets the prop for the stacking mode (name
  decided in the spec). The tick value in this mode is not verified (see above).
- **Pie:** `startAngle` and `endAngle` in degrees, `showLabels` for value or
  name labels, `centerContent` as a `ReactNode` placed over the donut hole. The
  center content is drawn by Nimbus in HTML, so Recharts is not involved. Text
  in it must use the Nimbus text tokens.
- **Radar:** a radius axis through `PolarRadiusAxis` (`showRadiusAxis`,
  `radiusAxisAngle`), `showDots`, `polygonFillOpacity` (0 to 1), `gridShape`.
- **Radial:** `innerRadius`, `startAngle`, `endAngle`, `cornerRadius`,
  `showGrid`, `showLabels`, `centerContent`. `maxValue` is in change
  `add-chart-customization`.
- **More from the variants:** `areaFill` on `AreaChart` and `Chart.Area`
  (`"gradient"` or `"solid"`, default gradient; solid uses opacity 0.4); `showValueLabels` on Line; `showCategoryLabels` on horizontal Bar;
  `labelContent` on Pie; `showRadialLines` and `gridFill` on Radar.

### 9. Config-driven options (Phase 5)

- `icon` is an optional field of `ChartConfigEntry` (`chart.types.ts:37-49`), a
  `ReactNode`. Legend and tooltip show it next to the label, and the text label
  stays. An icon never replaces the label, so the rule that color is not the
  only signal is not weakened. Icons are `aria-hidden`, as the swatch is
  (`chart-legend.tsx:27`).
- `colorByCategory` (single-series Bar): each bar takes its color from the
  `config` entry named by its `xAxisKey` value, as `PieChart` does for its
  `nameKey` today (`pie-chart.tsx:23`). The legend then lists the categories,
  which satisfies the legend rule for two or more categories. The exact data
  rules are decided in a spike.
- `negativePalette` (Bar): a value below zero uses this palette. The sign is
  also shown by the bar position relative to the zero line, so color is not the
  only signal. The legend does not list it (one series).
- Per-row dot colors (`line dots-colors`) use `renderDot`, which gets the row
  (`datum`) and the series `color` (decision 11).

### 10. Labels and center content

- `showValueLabels` and `showLabels` draw text with the `fg` or `fg.subtle`
  token, formatted with `valueFormatter`.
- `centerContent` is an HTML element that Nimbus places in the hole of a donut
  or a radial ring. It takes a `ReactNode`. Nimbus text tokens apply. It is not
  part of the accessible name of the chart; a consumer that needs the value
  announced sets `centerLabel` (a string), which Nimbus adds to the accessible
  description of the chart group.

### 11. Render function props, separator and label options

- `renderDot` (Line) and `renderCategoryLabel` (Radar) are render functions with
  Nimbus types. They cover the variants that are custom by nature
  (`dots-custom`, `dots-colors`, radar `label-custom`). `renderDot` gets
  `{ x, y, index, datum, color, seriesKey }` and returns `ReactElement | null`
  (not `SVGElement`: JSX types are `JSX.Element`; not `ReactNode`: text is not
  valid in SVG). `renderCategoryLabel` gets
  `{ x, y, index, value, datum, textAnchor }`. **Safeguards (decided by the
  user):** Nimbus wraps every output in
  `<g aria-hidden="true" pointer-events="none" focusable="false">` and allows no
  `tabIndex` or `role`. The docs say that the consumer does not use color as the
  only signal. The payload has no Recharts types.
- `separator` on `PieChart` and `RadialChart`: `"stroke"` (default, the 2 px
  `bg` stroke that is an accessibility rule today) or `"none"` (variant `separator-none`). **Decided by the user** for this change. The docs say that
  with `"none"` neighbouring slice colors touch, so a consumer must check that
  they stay apart (the default palette order was built for the stroke, archived
  `design.md`, decision 5). The docs say that labels or the legend must carry
  meaning.
- Pie labels: `showLabels`, `labelContent` (`"value"`, `"name"`, `"percent"`),
  `labelPosition` (`"outside"`, `"inside"`) and `showLabelLines`. `label-custom` is `labelContent="value"` with `showLabelLines={false}`.
- `barRadius` on stacked bars rounds the outer ends of the stack only (variant `bar stacked`).
- `valueLabels` names the value keys when `valueKey` is an array (decision 12).

### 12. Several values per category (pie and radial `stacked`)

- `PieChart` `valueKey` accepts `string | string[]`. With an array, one ring is
  drawn per key, from the center out, with a small gap. Colors come from the
  category (`nameKey`) as today. The tooltip shows one row per ring. The first
  ring may be solid (variant `pie stacked`); the exact radii are set in the spec
  step.
- `RadialChart` `valueKey` accepts `string | string[]`. With an array and
  `stacked`, each category is a ring whose segments are the keys, end to end
  (variant `radial stacked`, `RadialBar stackId`, `RadialBar.d.ts:191`). In that
  mode the colors come from the value keys in `config`, as in a cartesian chart,
  and the legend lists the keys.
- A string `valueKey` works as before. Widening `string` to `string | string[]`
  keeps old code valid.
- Both need a spike (tasks 1.3 (h), (i)): how `config` keys and ring names
  interact, the legend rule, and what the live region announces.

### Defaults that keep output unchanged (this change)

| New prop                                             | Default                           | Reason                                                                                                          |
| ---------------------------------------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `orientation` (Bar)                                  | `"vertical"`                      | vertical bars, as today                                                                                         |
| `curve`                                              | `"monotone"`                      | archived `design.md`, decision 8a                                                                               |
| `showDots`                                           | `false`                           | `dot={false}` today                                                                                             |
| `connectNulls`                                       | `false`                           | Recharts default is `false` for Area (`Area.d.ts:260`); for Line I did not check the default. A task checks it. |
| `polygonFillOpacity` (Radar)                         | `0.3`                             | `radar-chart.tsx:14`                                                                                            |
| `gridShape` (Radar)                                  | `"polygon"`                       | `PolarGrid.d.ts:103`                                                                                            |
| `stacked`                                            | `false`; also accepts `"percent"` | widening a boolean input type keeps old code valid                                                              |
| `areaFill` (Area)                                    | `"gradient"`                      | the current gradient (`chart-area.tsx:36-41`)                                                                   |
| `showValueLabels`                                    | `false`                           | no labels today                                                                                                 |
| `showLabels`, `labelContent` (Pie, Radial)           | `false`                           | no labels today                                                                                                 |
| `showRadialLines` (Radar)                            | `true`                            | `PolarGrid.d.ts:104`                                                                                            |
| `gridFill` (Radar)                                   | `false`                           | no grid fill today                                                                                              |
| `showGrid` (Radial)                                  | `false`                           | no grid today                                                                                                   |
| `cornerRadius` (Radial)                              | `0`                               | square ends today                                                                                               |
| `centerContent`                                      | not set                           | nothing in the middle                                                                                           |
| `icon` (config)                                      | not set                           | the color swatch                                                                                                |
| `colorByCategory`                                    | `false`                           | one color per series                                                                                            |
| `negativePalette`                                    | not set                           | one color per series                                                                                            |
| `showCategoryLabels` (Bar, Line)                     | `false`                           | no labels today                                                                                                 |
| `dotSize` (Line, Radar)                              | not set                           | Recharts chooses                                                                                                |
| `renderDot` (Line), `renderCategoryLabel` (Radar)    | not set                           | default dots and labels                                                                                         |
| `gridRadii` (Radar)                                  | not set                           | the default grid rings                                                                                          |
| `separator` (Pie, Radial)                            | `"stroke"`                        | the 2 px `bg` stroke (`pie-chart.tsx:40-41`)                                                                    |
| `labelPosition` (Pie)                                | `"outside"`                       | the Recharts default                                                                                            |
| `showLabelLines` (Pie)                               | `true`                            | the Recharts default                                                                                            |
| `valueKey` as an array (Pie, Radial)                 | a single string                   | one ring, as today                                                                                              |
| `valueLabels` (Pie, Radial with an array `valueKey`) | not set                           | the value keys                                                                                                  |

## Spike results

### B0.2 Concentric pie rings (2026-11-20)

Test: a throwaway story with two `Pie` children inside one `ChartContainer` and
`PieChart`, 5 rows, one `dataKey` per `Pie` (`desktop`, `mobile`), real hover
and keyboard in Chromium, Recharts 3.10.1. The story was deleted after the run.

| Check | `data` on each `Pie` | `data` on `PieChart` (no `data` on the `Pie`s) |
| --- | --- | --- |
| Keyboard, ArrowRight from the first stop | 5 stops with a tooltip, then 5 more stops (index 5 to 9, 2N in total) with no tooltip and an empty live region; the index stops at 9 and does not wrap | 5 stops (N), then stays on the last one |
| ArrowLeft after many ArrowRight | needed 4 extra presses before the tooltip came back (the index was 9) | goes straight back, no extra presses |
| Hover on a slice | tooltip with that category and the value of the hovered ring (inner ring 305, outer ring 200) | same |
| Tooltip rows | one row, the hovered ring only; by keyboard always the first `Pie` (186) | same |
| Highlight with a `shape` per `Pie` that grows index 1 | index 1 grew by 8 px in both rings | same |

**Chosen approach:** put `data` on the `PieChart` and give each `Pie` only its
`dataKey`. The keyboard then has N stops, not 2N. Each ring gets the same
`highlightedIndex` through its own `shape`.

**Limits that remain:**

- Recharts shows one tooltip row, for the hovered ring (by keyboard: the first
  ring). The tooltip row per ring that decision 12 asks for is not what
  Recharts does. The tooltip receives the full data row, so Nimbus can build one
  row per value key from that row. This is not tested yet; B2.1 tests it.
- Hover is per ring. An exact radius for the inner solid ring and the outer ring
  is not decided; it is set in B2.1.

### B0.3 Horizontal bars (2026-11-20)

Test: a throwaway story with `BarChart` and `ComposedChart` from Recharts 3.10.1
(`layout="vertical"`), the Nimbus `ChartBar` and tooltip parts, 5 categories, two
series, grouped and stacked. Real hover and keyboard in Chromium. The story was
deleted after the run.

| Check | Result |
| --- | --- |
| Axes | `XAxis type="number"` and `YAxis type="category" dataKey="month" width="auto"`. The category labels are all drawn and not cut off. The number axis ticks were `0 80 160 240 320` (grouped) and `0 150 300 450 600` (stacked) |
| Bars | grouped: 23 px high and 301 px wide for the first bar; stacked: 49 px high |
| Grid | `CartesianGrid horizontal={false}` draws 5 vertical lines and no horizontal line. So `Chart.Grid` must flip `vertical` and `horizontal` for this layout |
| Hover | tooltip shows the category with all series (`February`, `Desktop 305`, `Mobile 200`); same as vertical bars |
| Cursor | `BarChart`: a rectangle over the whole category band (516 x 62 px). `ComposedChart`: a line (height 0) |
| Keyboard | Recharts moves the active index only with ArrowLeft and ArrowRight, and in this layout the direction is reversed: ArrowLeft goes to the next category, ArrowRight to the previous, ArrowUp and ArrowDown do nothing. Bars are stacked top to bottom, so this does not match what the user sees |
| Key remap | A capture handler on the chart root that maps ArrowDown to ArrowLeft and ArrowUp to ArrowRight (it re-dispatches a keydown on the same target, with a guard flag so it does not remap its own event) and ignores the original ArrowLeft and ArrowRight: ArrowDown went January, February, March; ArrowUp went back. The original Left and Right did nothing |

**Decisions for the tasks:**

- `orientation="horizontal"` on `BarChart` swaps the axes as in the table. The
  number axis uses `valueFormatter` as its `tickFormatter` (not tested here, it is
  the same prop as `Chart.YAxis`). The category axis uses `categoryFormatter`.
- Use `BarChart` (the cursor is a band). `Chart.Plot` is a `ComposedChart`
  and its cursor would be a line; horizontal bars in `Chart.Plot` are not part of
  this change.
- Nimbus remaps the arrow keys for horizontal bars as in the table (B1.2).
- Not tested here: the highlight shape, `barRadius`, labels and
  `colorByCategory` in horizontal layout. B1.2 tests them.

### B0.4 Stacked radial (2026-11-20)

Test: a throwaway story with `RadialBarChart` (`startAngle={180}`,
`endAngle={0}`), two rows, two `RadialBar` with one `stackId` and the data keys
`desktop` and `mobile`, an explicit `PolarAngleAxis type="number"
domain={[0, 1830]}` (the largest row total), `config` keys from the value keys,
inside `ChartContainer` with `ChartTooltip`. Hover and keyboard in Chromium. The
story was deleted after the run.

| Check | Result |
| --- | --- |
| Drawing | 4 sectors (2 rows x 2 keys). In the largest row the second segment starts where the first ends and ends at the right end of the half circle, so the stack fills the arc exactly when the total equals the domain end |
| Legend | 2 items, one per value key (`Desktop`, `Mobile`) |
| Tooltip | one tooltip per row with one line per value key (`Desktop 1,260`, `Mobile 570`), by hover on any segment of the row. **The label is the row index** (`0`, `1`), not the category name |
| Keyboard | 2 stops (one per row), then stays on the last one; no empty stops |
| Live region | `1, Desktop 500, Mobile 300`: the same label problem |

**Decisions for the tasks:**

- The domain is `[0, largest row total]`, computed by Nimbus. Colors come from the
  value keys in `config`; a row (category) has no color of its own in this mode.
- `ChartTooltip` needs the row's category name as the label in this mode, read
  from the data row with `nameKey`. Today `nameKey` leaves the label out and takes
  the category from the row (single value mode). B2.2 adds a way to show the
  category name as the label while the lines come from the value keys.
- The `startAngle` and `endAngle` of the test are Recharts angles. Nimbus
  converts its own angles as in the prop table.

### B0.5 `colorByCategory` (2026-11-20)

Test: a throwaway story with a Recharts `BarChart`, one `Bar dataKey="visitors"`
with a `Cell` per row, `ChartContainer` with `seriesKeys` set to the category
values (`chrome`, `safari`, `firefox`), `config` keyed by category, and
`ChartTooltip nameKey="browser"`. One row had a negative value. The story was
deleted after the run.

| Check | Result |
| --- | --- |
| Legend | 3 items, one per category: `Chrome`, `Safari`, `Firefox` (the legend rule for two or more entries applies) |
| Bar colors | `var(--nimbus-colors-ctviolet-9)`, `orange-9`, `teal-9`: from the config entry of each category |
| Tooltip by keyboard | `Chrome 275`, `Safari 200`, `Firefox -50`; one row with the category label and value, no extra label line (with `nameKey` the label is left out) |
| Live region | `Firefox -50` |

**Decisions for the tasks:**

- `colorByCategory` needs no change in `ChartTooltip`. `BarChart` passes the
  distinct `xAxisKey` values as `seriesKeys` and `nameKey={xAxisKey}` to the
  tooltip.
- It applies to one series. With two or more `series` it is ignored and, in
  development, logs one warning.
- `negativePalette` colors a bar by the sign of its value. A value below 0 uses
  that palette, also with `colorByCategory` (the sign wins). The legend lists
  categories only. This is a design choice; the test did not combine both.

## Decisions made during the build (2026-11-20)

Where the build differs from the plan above. Each one was chosen to keep today's
output unchanged, or because a spike result required it.

- **Pie default angles.** Today's pie starts at 3 o'clock and runs
  counterclockwise. In Nimbus angles (degrees clockwise from 12 o'clock) that is
  `startAngle` 90 and `endAngle` -270, not 0 and 360 as the first table said. The
  defaults are these values, so a pie without the props is drawn as before.
  `RadialChart` defaults are 0 and 360, which is today's output.
- **`orientation` and `barGap` are on `BarChart` only.** `Chart.Plot` is a
  `ComposedChart`: its cursor is a line (B0.3) and its axes are the fixed
  `Chart.XAxis` and `Chart.YAxis`. `Chart.Bar` reads the layout from Recharts
  (`useChartLayout`) and draws labels and radius correctly in both layouts.
- **Arrow keys in horizontal bars.** Recharts moves with ArrowLeft and
  ArrowRight, and in this layout in reverse. `BarChart` remaps ArrowDown to
  "next" and ArrowUp to "previous" and ignores ArrowLeft and ArrowRight
  (`charts/chart/utils/chart-keys.ts`).
- **`categoryKey` on `Chart.Bar` and `Chart.Line`.** A part does not know the
  x axis key. `showCategoryLabels` on a part needs `categoryKey` (set by
  `BarChart` and `LineChart` themselves). Same for `colorByCategory`.
- **Text on a series color.** Labels inside bars, slices and rings use the
  palette `contrast` step (`var(--nimbus-colors-<palette>-contrast)`), as
  `colors.mdx` says for solid steps 9 and 10 (`getChartContrastColor`).
- **`icon` replaces the swatch.** The icon takes the series color and the text
  label stays. `config` is read from the chart context at draw time because an
  icon is a React element: it is left out of the memo key of the container.
- **Pie rings.** `data` is on the `PieChart`, each `Pie` has only its `dataKey`
  (B0.2). Rings share the range from the hole to the outer radius, with a 2
  percent gap. The tooltip builds one row per value key from the data row.
  Labels are drawn on the outer ring only.
- **Radial with an array `valueKey`.** One `RadialBar` per key. With `stacked`
  they share a `stackId` and the scale ends at the largest row total. The
  header of the tooltip is the row name (`labelKey`). Labels and the `maxValue`
  clamp work with a single `valueKey` only; `maxValue` only sets the end of the
  scale in the array form.
- **Percent stacking.** `AreaChart` `stacked="percent"` and `Chart.Plot`
  `stackMode="percent"` set `stackOffset="expand"`. `Chart.YAxis` reads the mode
  from a small context and formats ticks as percent. The tooltip keeps the real
  values.

## Risks / Trade-offs

- [Concentric pies: tooltip shows one row] -> `data` on `PieChart` keeps the keyboard at N stops (B0.2); one row per ring is built from the data row (B2.1).
- [Stacked radial needs an explicit domain `[0,total]`] -> computed by Nimbus.
- [Colors touch with `separator="none"`] -> docs.
- [Render functions cannot be checked] -> decorative wrapper and docs duty.
- [Many props] -> each is optional; phases can be split further.

## Migration Plan

No migration. Every addition is optional. Roll back a phase by reverting its
pull request.

## Coverage result (2026-11-20)

All 70 variants have one story each in
`packages/nimbus/src/components/charts/chart/chart.variants-coverage.stories.tsx`
(70 `export const`). `pnpm test` on that file passes: 70 of 70. The 16 variants
that needed the props of `add-chart-reference-and-tooltip` were added after those
props existed.
