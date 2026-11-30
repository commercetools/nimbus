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
- **Horizontal bars:** `ComposedChart` forwards `layout`. A vertical layout needs
  `XAxis type="number"` and `YAxis type="category"` with a `dataKey`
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
  keyboard, sync, `active` prop, `defaultIndex` (`combineTooltipInteractionState.js`).
  `defaultIndex` applies only until the first hover. `cursor={false}` works
  (`component/Cursor.js:56`). So `highlightedIndex` must be drawn with `Cell` or
  `shape`, not by driving the tooltip. Verified.
- **Several `Pie` children:** tooltip data is the concatenation of each item's
  data (`axisSelectors.js:280`), so keyboard can step to indexes beyond one
  ring (2N); keyboard tooltip shows only the first `Pie`; both rings highlight
  the same index; hover is per ring. Verified (inference for the 2N step).
- **Stacked `RadialBar`:** polar axes ignore stack totals; values are truncated
  to the axis domain (`RadialBar.js:~366`). An explicit
  `PolarAngleAxis type="number" domain=[0,total]` is needed, plus one `stackId`.
  Verified.
- **Render function props:** `Line dot` gets `cx, cy, index, dataKey, value,
  payload, points, r`; `PolarAngleAxis tick` gets `x, y, textAnchor, index,
  payload` (label is `payload.value`; `tickFormatter` is not applied);
  `Pie label` gets `x, y, textAnchor, midAngle, percent, name, value, payload,
  index`; `LabelList content` gets `value, index, viewBox, x, y` and no
  `payload` (look up the row by `index`). Verified.
- **`PolarGrid`:** `polarRadius` values are pixels, used as circle radius
  (`polar/PolarGrid.js`); not responsive. `opacity` dims lines too; `fillOpacity`
  dims only the fill. Verified.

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

| Type | Variant | What the code shows | Covered by | Phase, effort |
| --- | --- | --- | --- | --- |
| Area | default | basic (name) | existing | none |
| Area | stacked | `stackId="a"` (code of `axes`) | existing `stacked` | none |
| Area | legend | `ChartLegend`, stacked | existing legend rule | none |
| Area | linear | `type="linear"`, flat fill `fillOpacity={0.4}` | `curve="linear"`, `areaFill="solid"` | 4, S |
| Area | step | `type="step"`, flat fill, tooltip `hideLabel` | `curve="step"`, `areaFill="solid"`, `showTooltipLabel` | 4 and 6, S |
| Area | stacked-expand | `stackOffset="expand"`, no Y axis | `stacked="percent"` | 4, S |
| Area | gradient | gradients 0.8 to 0.1, `fillOpacity={0.4}`, natural | the default `areaFill="gradient"` (already today's Nimbus fill) | none |
| Area | axes | `XAxis tickFormatter`, `YAxis tickCount={3}`, stacked, flat fill | Y axis, `tickCount`, `categoryFormatter`, `areaFill="solid"` | 2 and 4, S |
| Area | icons | `icon` per series in the config, legend, tooltip `indicator="line"` | `icon`, `tooltipIndicator="line"` | 5 and 6, S |
| Area | interactive | a Select outside the chart filters `data` | docs example | 3, S |
| Bar | default | basic (name) | existing | none |
| Bar | multiple | two bars, `radius={4}`, tooltip `indicator="dashed"` | existing, `barRadius`, `tooltipIndicator="dashed"` | 4 and 6, S |
| Bar | stacked | `stackId`, `radius={[0,0,4,4]}` and `[4,4,0,0]` (outer ends only), legend | existing `stacked`, `barRadius` (rounds the outer ends of a stack) | 4, S |
| Bar | horizontal | `layout="vertical"`, `YAxis type="category"` with `tickFormatter`, hidden `XAxis`, `radius={5}` | `orientation="horizontal"`, `categoryFormatter`, `barRadius` | 4, M |
| Bar | label | `LabelList position="top" offset={12}` | `showValueLabels` | 4, S |
| Bar | label-custom | horizontal; `LabelList` category at `insideLeft`, value at `right` | `orientation`, `showCategoryLabels`, `showValueLabels` | 4, M |
| Bar | mixed | a `fill` in each row, horizontal, label through `tickFormatter` from config, tooltip `hideLabel` | `colorByCategory`, `orientation`, `showTooltipLabel` | 5, M |
| Bar | negative | `Cell` fill by sign, `LabelList` shows the month, no axes | `negativePalette`, `showCategoryLabels` | 5, S |
| Bar | active | `shape` function for index 2: opacity 0.8 and dashed outline | `highlightedIndex` | 3, M |
| Bar | interactive | buttons outside the chart switch `dataKey` | docs example | 3, S |
| Line | default | basic (name) | existing | none |
| Line | multiple | several lines (name) | existing | none |
| Line | linear | `type="linear"`, `dot={false}` | `curve="linear"` | 4, S |
| Line | step | `type="step"`, `dot={false}` | `curve="step"` | 4, S |
| Line | dots | `dot={{ fill }}`, `activeDot={{ r: 6 }}` | `showDots`, `dotSize` | 4, S |
| Line | dots-custom | `dot` render function that draws an icon (`GitCommitVertical`) | `renderDot` | 4, M |
| Line | dots-colors | `dot` render function, color from `payload.fill` of each row | `renderDot` (gets `datum` and `color`) | 4, M |
| Line | label | `LabelList position="top" offset={12}`, `margin.top` 20 | `showValueLabels` (adds room at the top) | 4, S |
| Line | label-custom | `LabelList` with a `formatter` that turns the browser key into its label; x axis is the browser | `showCategoryLabels` | 4, S |
| Line | interactive | buttons outside the chart switch `dataKey` | docs example | 3, S |
| Pie | simple | basic, tooltip `hideLabel` | existing, `showTooltipLabel` | 6, S |
| Pie | legend | `ChartLegend nameKey="browser"` | existing legend rule | none |
| Pie | donut | `innerRadius={60}` | `innerRadius` | 1, S |
| Pie | donut-text | `Label content` in the center: total and caption | `centerContent` | 4, M |
| Pie | donut-active | `shape` function: `Sector` with `outerRadius + 10` for index 0 | `highlightedIndex`, `innerRadius` | 3, M |
| Pie | interactive | a Select sets the active slice; the center shows its value | `highlightedIndex`, `centerContent`, docs example | 3 and 4, M |
| Pie | label | bare `label` prop: values outside, with leader lines | `showLabels` (defaults: value, outside, lines) | 4, S |
| Pie | label-list | `LabelList dataKey="browser"` with a `formatter`: names inside the slices | `showLabels`, `labelContent="name"`, `labelPosition="inside"` | 4, S |
| Pie | label-custom | `label` render function that shows the value, `labelLine={false}` | `showLabels`, `labelContent="value"`, `showLabelLines={false}` | 4, S |
| Pie | separator-none | `stroke="0"` | `separator="none"` (decided by the user, see decision 11) | 4, S |
| Pie | stacked | two `Pie`: solid to radius 60, ring 70 to 90 | `valueKey` as an array: concentric rings (decision 12) | 4, L |
| Radar | default | basic | existing | none |
| Radar | multiple | two `Radar`, `fillOpacity={0.6}`, tooltip `indicator="line"` | existing, `polygonFillOpacity`, `tooltipIndicator` | 4 and 6, S |
| Radar | legend | legend below, margins | existing legend rule, `legendPosition` | none |
| Radar | dots | `dot={{ r: 4, fillOpacity: 1 }}`, `fillOpacity={0.6}` | `showDots`, `dotSize`, `polygonFillOpacity` | 4, S |
| Radar | lines-only | `fillOpacity={0}`, `radialLines={false}`, two series | `polygonFillOpacity={0}`, `showRadialLines={false}` | 4, S |
| Radar | grid-circle | `PolarGrid gridType="circle"` | `gridShape="circle"` | 4, S |
| Radar | grid-circle-no-lines | `gridType="circle"`, `radialLines={false}` | `gridShape`, `showRadialLines={false}` | 4, S |
| Radar | grid-circle-fill | `PolarGrid` class fill with the series color at 0.2, circle | `gridShape`, `gridFill` | 4, S |
| Radar | grid-fill | the same, polygon | `gridFill` | 4, S |
| Radar | grid-none | no `PolarGrid` | existing `showGrid={false}` (`radar-chart.tsx:81`) | none |
| Radar | grid-custom | `radialLines={false}`, `polarRadius={[90]}`, `strokeWidth={1}` | `showRadialLines={false}`, `gridRadii` | 4, S |
| Radar | icons | `icon` per series in the config, legend, tooltip `indicator="line"` | `icon`, `tooltipIndicator` | 5, S |
| Radar | label-custom | `PolarAngleAxis tick` render function: two values and the category on a second line | `renderCategoryLabel` | 4, M |
| Radar | radius | `PolarRadiusAxis angle={60}` | radius axis option | 4, S |
| Radial | simple | `innerRadius={30}`, `outerRadius={110}`, `background` | existing, `innerRadius` | none |
| Radial | label | `LabelList position="insideStart"` shows the name; `startAngle={-90}`, `endAngle={380}` (470 degrees), `innerRadius={30}` | `showLabels`, `labelContent="name"`, `startAngle`, `endAngle`, `innerRadius` | 4, M (sweep capped at 360, decided) |
| Radial | grid | `PolarGrid gridType="circle"`, `innerRadius={30}` | `showGrid`, `innerRadius` | 4, S |
| Radial | text | `startAngle={0}`, `endAngle={250}`, `cornerRadius={10}`, `Label` in the center | angles, `cornerRadius`, `centerContent` | 4, M |
| Radial | shape | `endAngle={100}`, `PolarGrid polarRadius={[86, 74]}`, `background`, center total | angles, `centerContent`; the track exists | 4, M |
| Radial | stacked | one ring, two series with `stackId`, `endAngle={180}`, center total | `valueKey` as an array with `stacked` (decision 12), angles, `centerContent` | 4, L |
| Tooltip | default | stacked bars, `defaultIndex={1}`, `cursor={false}` | existing, `defaultActiveIndex`, `showTooltipCursor` | 3 and 6, S |
| Tooltip | formatter | `formatter` adds the unit "kcal", no swatch | `valueFormatter`, `tooltipIndicator="none"` | 2 and 6, S |
| Tooltip | label-formatter | `labelFormatter` shows a long date; the axis uses a separate short format | `tooltipLabelFormatter` and `categoryFormatter` | 2, S |
| Tooltip | label-custom | `labelKey="activities"` (a config label as header), `indicator="line"`, `defaultIndex={1}` | `tooltipLabelFormatter`, `tooltipIndicator`, `defaultActiveIndex` | 2, 3 and 6, S |
| Tooltip | label-none | `hideIndicator`, `hideLabel`, `defaultIndex={1}` | `showTooltipLabel={false}`, `tooltipIndicator="none"` | 6, S |
| Tooltip | indicator-line | `indicator="line"` | `tooltipIndicator="line"` | 6, S |
| Tooltip | indicator-none | `hideIndicator` | `tooltipIndicator="none"` | 6, S |
| Tooltip | icons | `icon` in the config, `hideLabel` | `icon`, `showTooltipLabel` | 5 and 6, S |
| Tooltip | advanced | `formatter` with units and a Total row, `hideLabel`, `defaultIndex={1}` | custom tooltip content | 6, M |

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
(`:45`) and `fill` (`:93`); `PolarAngleAxis` `tick` (`polar/PolarAngleAxis.d.ts:122`);
Line `dot` as a render function (`cartesian/Line.d.ts:105-118`); Tooltip
`defaultIndex` (`component/Tooltip.d.ts:78`) and `cursor` (`:77`);
`ImplicitLabelListType` includes a content function
(`component/LabelList.d.ts:140`).

## How the work is split (decided by the user, 2026-11-19)

The first proposal was one change with 7 phases. Reviewers found the spec and
design too big to review as one unit, so the work is three OpenSpec changes.
The phase numbers of the first proposal are kept in the coverage table.

| Change | Phases | Content |
| --- | --- | --- |
| `add-chart-customization` | 1 to 3 | donut and `maxValue`; Y axis and formatters; events, highlight, default active point |
| `add-chart-shape-options` | 4 and 5 | shape and label options per chart type; `icon`, `colorByCategory`, `negativePalette` |
| `add-chart-reference-and-tooltip` | 6 | reference marks, margin, legend position, tooltip content and appearance, grid and axis props |
| none (dropped for now) | 7 | series colors that are not palette names |

Order: `add-chart-customization` first (it adds `valueFormatter`, which labels
use). `add-chart-shape-options` second. `add-chart-reference-and-tooltip` last.
Archive in that order. Both `add-chart-customization` and
`add-chart-reference-and-tooltip` MODIFY the requirement "Chart Composition"
(new parts); the later one contains the text of the earlier one.

## Decisions made after the reviewer round (2026-11-19)

Chosen by the user:

- Three changes (above). Flat props; only names that collide with Chakra style
  props on the chart root are renamed. Keep `string` typing (no generic
  `<T>`; a tsc test showed a generic breaks `string` variables as keys, union
  rows, `object[]` and `Parameters<typeof Chart>`). `ChartDataPoint<TDatum extends
  object = object>` is exported so a generic can come later.
- Space calls `onDataPointClick` for the active point (Enter keeps the tooltip
  toggle). Escape to dismiss the tooltip is a spike, shipped only if feasible.
- `maxValue` clamps the plotted value; sweeps above 360 degrees are capped.
- Pie rings: spike first (data on `PieChart`, one `dataKey` per `Pie`), document
  limits that remain.
- `separator="none"`: development warning below 3:1 plus docs.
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

**Goals:** donut pie, radial fixed maximum, Y axis, value and label formatting,
event callbacks, highlight and default active point, all optional and
non-breaking, with Nimbus styling as the default.

**Non-Goals:** shape options, config options, reference marks, tooltip
appearance, series colors (other changes).

## Decisions

### 1. Props use Nimbus words and Nimbus types

A prop name does not copy Recharts names when the Recharts name is unclear.
Examples: `orientation` (not `layout`, because in Recharts `layout="vertical"`
means horizontal bars), `showDots` (not `dot`), `curve` (not `type`),
`barRadius` (not `radius`). A callback payload is a Nimbus type:

```ts
type ChartDataPoint<TDatum extends object = object> = {
  /** Index of the row in `data` */
  index: number;
  /** The row itself */
  datum: TDatum;
  /** Series key (for Pie and Radial, the category name), only where the chart
   *  knows it (see decision 5) */
  seriesKey?: string;
};
```

`xAxisKey` stays `string`, `series` becomes `readonly string[]` (a plain
`string[]` rejects `as const` arrays), `data` stays `readonly object[]`.

Alternative: pass Recharts props through (`<Chart.Bar {...barProps}>`).
Rejected: it makes the whole Recharts API the Nimbus API (archived
`design.md:155`).

### 4. Y axis and value formatter

- `Chart.YAxis` is an opt-in part (leave it out to hide it). The six prop-based
  cartesian charts get `showYAxis`, default `false`. The axis reads
  `valueFormatter` from `Chart.Root` (through context), so the axis, the tooltip
  and the screen reader text always use the same format.
- The formatter receives a number and returns a string:
  `valueFormatter?: (value: number) => string`. It replaces the plain number
  formatter in `chart-tooltip.tsx:66-67`, in the same function that builds the
  live-region text (`:68-73`). So the announcement and the visible tooltip stay
  equal.
- Y axis text uses the same text tokens as the X axis (`fg.subtle`) and must
  keep 4.5:1 (spec "Text contrast"). The existing contrast test
  (`charts/chart/utils/chart-text-contrast.spec.ts`) is extended.
- `Chart.Plot` keeps its 12 px side margin. Whether a Y axis with `width="auto"`
  (`cartesianAxisSlice.d.ts:121`) needs a larger left margin is a task to check
  in a story with long labels.
- `categoryFormatter` changes the text of X axis labels. `tooltipLabelFormatter`
  changes the tooltip label and the live region text. They are separate
  (variant `tooltip label-formatter`). The `interval="preserveStartEnd"` rule
  stays (spec "Chart Axis Labels").

### 5. Event callbacks

- `onActiveDataPointChange(point | undefined)` fires when the active point
  changes by pointer or by keyboard (ArrowLeft and ArrowRight move it,
  `keyboardEventsMiddleware.js:41`), and with `undefined` when the pointer or
  focus leaves the chart or Enter hides the tooltip. It is read-only.
- `onDataPointClick(point)`:
  - Bar, Pie and Radial have item-level `onClick` (`Bar.d.ts:279`,
    `Pie.d.ts:100`, `RadialBar.d.ts:148`), so `seriesKey` can be filled.
  - Line, Area and Radar use the chart-level `onClick` and the `activeIndex`
    (`synchronisation/types.d.ts:14-19`). There `seriesKey` is not set.
  - **Keyboard (decided by the user).** Recharts handles only ArrowLeft,
    ArrowRight and Enter (`es6/state/keyboardEventsMiddleware.js:41`), and Enter
    hides or shows the tooltip (`:52`). Nimbus adds a `keydown` handler on the
    chart root: Space calls `onDataPointClick` for the active point (WCAG
    2.1.1). `preventDefault` only when the callback is set, so page scroll is
    not blocked otherwise. Enter is not changed.
  - **Escape.** The tooltip cannot be closed from outside Recharts (no public
    setter, see "Recharts internals"). Escape-to-dismiss is a spike (task
    A0.6); ship it only if it is feasible.
- A root `onClick` on the `div` keeps working as before, so the new names must
  not collide with it. Hence `onDataPointClick`, not `onClick`.

### 8. Pie and radial geometry

- `innerRadius` on `PieChart` is a percentage of the outer radius. Recharts
  accepts `number | string` (`Pie.d.ts:43`); the exact Nimbus range is set in
  the spec.
- `RadialChart` `maxValue` sets the `domain` of the `PolarAngleAxis` to
  `[0, maxValue]`, the same place that `radial-chart.tsx:58-63` sets it today.
  Recharts widens the domain to the data, so a value above `maxValue` would
  rescale the ring. **Decided by the user:** Nimbus plots `min(value, maxValue)`
  (a full ring), and the tooltip and the live region show the real value.
- A sweep above 360 degrees is capped at 360 (Pie clamps, `Sector` caps an arc;
  see "Recharts internals"). Angle convention: see "How the work is split".

### 9. Highlight and default active point

- `highlightedIndex` (Bar, Pie, Radial) is a controlled prop (the index in
  `data`). It is drawn with `Cell` or `shape` (Bar `shape`, Pie `shape`, Radial
  `shape`), not through the tooltip, because Recharts has no setter for the
  active index. The highlight is not color only: a larger slice (Pie, 10 px)
  or a dashed outline and 0.8 opacity (Bar), as in the variants. The
  highlight needs 3:1 against its neighbours. It is visual only and not
  announced; the docs say so. A string `fill` in an active shape changes the
  tooltip color, so shapes must not set one.
- `defaultActiveIndex` opens the tooltip at that index before any interaction
  and announces it. It uses Recharts `defaultIndex`, which applies only until
  the first hover (`combineTooltipInteractionState.js`).

### Defaults that keep output unchanged (this change)

| New prop | Default | Reason |
| --- | --- | --- |
| `innerRadius` (Pie)   | `0`                               | full pie, as today                                                                                              |
| `maxValue` (Radial)   | not set                           | domain ends at the largest value (`radial-chart.tsx:36-44`)                                                     |
| `showYAxis`           | `false`                           | A visible Y axis changes the plot width and the output. Confirmed by the user.                       |
| `valueFormatter`      | not set                           | the current number formatter is used                                                                            |
| `categoryFormatter`   | not set                           | the raw value is shown                                                                                          |
| `tickCount` (Y axis) | not set | Recharts chooses |
| `highlightedIndex` | not set | no highlighted point |
| `defaultActiveIndex` | not set | the tooltip starts closed |
| `tooltipLabelFormatter` | not set | the label is shown as is |

## Risks / Trade-offs

- [A formatter changes the text a screen reader hears] -> tooltip text and
  live-region text come from one function; a story checks both.
- [A Y axis changes the plot width] -> off by default; story with long labels.
- [Space and page scroll] -> `preventDefault` only when the callback is set.
- [Click callbacks and Escape] -> Escape is a spike.
- [Bundle size] -> `pnpm check:bundle-size` per phase; effect unknown.

## Migration Plan

No migration. Every addition is optional. Roll back a phase by reverting its pull
request.

## Spike results (apply run, 2026-11-20)

Both spikes used a throwaway story with Recharts 3.10.1 `BarChart`, `accessibilityLayer`, one `Tooltip`, and a
wrapper `div role="group"` with `onKeyDown`. The story was run with `pnpm test:dev` and removed afterwards.

**A0.4, Space handler: feasible.**

- `useIsTooltipActive()`, `useActiveTooltipLabel()` and `useActiveTooltipDataPoints()`, called in a child of the
  chart, report the active point. After Tab: `active: true`, label `"Jan"`, points `[{ month: "Jan", a: 10 }]`.
  After ArrowRight: label `"Feb"`. At the start, before any interaction: `active: false`.
- The wrapper `onKeyDown` receives `" "` (Space) and the arrow keys. So the root can handle Space.
- The data point is an object from `data`, so its index is `data.indexOf(point)`.

**A0.5, Escape: feasible.**

- `<Tooltip active={hidden ? false : undefined} />`, with `hidden` set to true by Escape in the wrapper
  `onKeyDown`, hides the tooltip. ArrowLeft or ArrowRight (set `hidden` back to false) shows it again.
- Enter still toggles the tooltip as before (it hid it in the same run).
- The hooks keep reporting the old point after Escape (`active: true`, label `"Feb"`): they show the Recharts
  state, not the visibility. So `onActiveDataPointChange(undefined)` on Escape must be sent by Nimbus code, and
  the hidden state must be part of the "active point" that Nimbus reports.
- Not checked: pointer hover while `hidden` is true. The pointer must also reset `hidden`; add this to the story.

**A0.2, how MCP data is produced: generated, nothing to edit by hand.**

- `packages/nimbus-mcp/scripts/copy-docs-data.ts:6` copies `apps/docs/src/data` into `packages/nimbus-mcp/data/docs`.
  `apps/docs/src/data` is produced by the docs build: `pnpm build:docs-data` runs `pnpm --filter docs build:docs`
  (`package.json:12`). `scripts/prebuild.ts` then builds the search index and the other data from it.
- The folder `packages/nimbus-mcp/data/` is git-ignored (`packages/nimbus-mcp/.gitignore:3`).
- Checked on 2026-11-20: `pnpm build:docs-data` generated 191 routes, including one route per chart
  (`components-charts-area-chart.json` and the five others, `components-charts-chart.json`), and
  `pnpm --filter @commercetools/nimbus-mcp build` then succeeded. So the new chart docs reach the MCP data
  without a manual change.
- Without a docs build, `nimbus-mcp` cannot be built (`search-index.json` is missing), and `pnpm check:package-shape`
  then reports publint errors for `nimbus-mcp` and `design-token-ts-plugin` (no `dist`). These are not caused by the charts.

