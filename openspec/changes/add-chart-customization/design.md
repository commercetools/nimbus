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
and output stay the same. Everything is labeled Experimental, as in
`add-charts`.

### What is fixed today (verified in code)

Paths are under `packages/nimbus/src/components/`.

| Area                 | Fixed value                                                                                                                                                                  | Source                                                                                                                             |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| X axis               | `axisLine={false}`, `tickLine={false}`, `interval="preserveStartEnd"`; the only prop is `dataKey`                                                                            | `chart/components/chart-x-axis.tsx:4-7,23-28`                                                                                      |
| Y axis               | does not exist                                                                                                                                                               | `chart/chart.tsx:22-128` (no `YAxis` part); archived `design.md:309`                                                               |
| Grid                 | `vertical={false}`; no props                                                                                                                                                 | `chart/components/chart-grid.tsx:13`                                                                                               |
| Margin               | `{ left: 12, right: 12 }` in `Chart.Plot`, `LineChart`, `AreaChart`; `BarChart` sets none                                                                                    | `chart/components/chart-plot.tsx:32`, `line-chart/line-chart.tsx:35`, `area-chart/area-chart.tsx:39`, `bar-chart/bar-chart.tsx:32` |
| Value format         | `useNumberFormatter()` with no options, in the tooltip and in the screen reader text                                                                                         | `chart/components/chart-tooltip.tsx:45,66-73`                                                                                      |
| Events               | no data point callbacks. Note: the chart root takes `HTMLChakraProps<"div">`, so a root `onClick` is accepted today, but it is a plain `div` event and carries no data point | `chart/chart.types.ts:93-96`, `chart/chart-container.tsx:119`                                                                      |
| Tooltip and legend   | Nimbus components only; the legend is an HTML list below the plot                                                                                                            | `chart/components/chart-tooltip.tsx`, `chart/chart-container.tsx:125`                                                              |
| Series color         | only a palette name                                                                                                                                                          | `chart/chart.types.ts:37-49`; archived `design.md:98`                                                                              |
| Bar                  | vertical bars; `fill`, 2 px `bg` stroke; no size, gap, radius or labels                                                                                                      | `chart/components/chart-bar.tsx:31-38`                                                                                             |
| Line                 | `type="monotone"`, `dot={false}`; no `connectNulls`                                                                                                                          | `chart/components/chart-line.tsx:55,59`                                                                                            |
| Area                 | `type="monotone"`, fixed gradient (0.8 to 0.1), `stacked` is a boolean                                                                                                       | `chart/components/chart-area.tsx:36-53`, `area-chart/area-chart.tsx:83`                                                            |
| Pie                  | no `innerRadius`, no angles, no labels                                                                                                                                       | `pie-chart/pie-chart.tsx:28-35`                                                                                                    |
| Radar                | `PolarGrid` with defaults, no radius axis, `dot={false}`, fill opacity `0.3`                                                                                                 | `radar-chart/radar-chart.tsx:14,30,41`                                                                                             |
| Radial               | `innerRadius="20%"`, `outerRadius="100%"`, `startAngle={90}`, `endAngle={-270}`; the axis domain ends at the largest value                                                   | `radial-chart/radial-chart.tsx:36-63`                                                                                              |
| `xAxisKey`, `series` | plain `string` and `string[]`; `data` is `readonly object[]`                                                                                                                 | `bar-chart/bar-chart.types.ts:15,20`, `chart/chart.types.ts:105`                                                                   |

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

Not verified, so not stated as fact:

- Item-level click on `Line`, `Area` and `Radar`. I did not find `onClick` in
  `Line.d.ts` or `Area.d.ts`, and `Radar.d.ts` has only `onMouseEnter` as its
  own prop (`:126`). I don't know what data they pass. The design below uses the
  chart-level handler for these three.
- What `tickFormatter` receives when `stackOffset="expand"` is used (0 to 1, or
  a percent). I don't know.
- What `RadialBar` draws when a value is larger than the `PolarAngleAxis`
  domain. I don't know.
- Whether horizontal bars (`layout`) work with the Nimbus X axis part, which
  always draws a category axis. A spike is in `tasks.md`.
- A center label for a donut. I did not check how Recharts places one. Nimbus draws it in HTML (decision 10), so this does not block the plan.
- The five variants marked "name" in the coverage table (area `default` and `stacked`, bar `default`, line `default` and `multiple`). I did not read their code.
- Whether Recharts draws a radial sweep above 360 degrees correctly (radial `label` uses 470). A spike checks it.
- Whether label text on a colored slice (`labelPosition="inside"`) has 4.5:1 contrast. Task 1.1 computes it.
- Whether `shape` and `activeBar` can mark one bar without breaking the keyboard tooltip. A story must check it.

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
| Area | linear | `type="linear"`, flat fill `fillOpacity={0.4}` | `curve="linear"`, `fill="solid"` | 4, S |
| Area | step | `type="step"`, flat fill, tooltip `hideLabel` | `curve="step"`, `fill="solid"`, `showTooltipLabel` | 4 and 6, S |
| Area | stacked-expand | `stackOffset="expand"`, no Y axis | `stacked="percent"` | 4, S |
| Area | gradient | gradients 0.8 to 0.1, `fillOpacity={0.4}`, natural | the default `fill="gradient"` (already today's Nimbus fill) | none |
| Area | axes | `XAxis tickFormatter`, `YAxis tickCount={3}`, stacked, flat fill | Y axis, `tickCount`, `categoryFormatter`, `fill="solid"` | 2 and 4, S |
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
| Radar | multiple | two `Radar`, `fillOpacity={0.6}`, tooltip `indicator="line"` | existing, `fillOpacity`, `tooltipIndicator` | 4 and 6, S |
| Radar | legend | legend below, margins | existing legend rule, `legendPosition` | none |
| Radar | dots | `dot={{ r: 4, fillOpacity: 1 }}`, `fillOpacity={0.6}` | `showDots`, `dotSize`, `fillOpacity` | 4, S |
| Radar | lines-only | `fillOpacity={0}`, `radialLines={false}`, two series | `fillOpacity={0}`, `showRadialLines={false}` | 4, S |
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
| Radial | label | `LabelList position="insideStart"` shows the name; `startAngle={-90}`, `endAngle={380}` (470 degrees), `innerRadius={30}` | `showLabels`, `labelContent="name"`, `startAngle`, `endAngle`, `innerRadius` | 4, M (spike: sweep above 360) |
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

## Goals / Non-Goals

**Goals:**

- Remove the limits found in review without a consumer import from `recharts`.
- Every addition is an optional prop or an opt-in part with Nimbus styling as
  the default. No existing output changes.
- Ship in phases, highest value first.
- Keep every accessibility rule of `add-charts` unchanged.

**Non-Goals:**

- Re-exporting Recharts components, types or hooks.
- Brush, zoom, export, custom shapes, scatter, funnel, treemap.
- Composition of the polar charts (same as `add-charts`).
- Changing any current default (curve, gradient, margins, grid, stroke width).
- Replacing the Recharts accessibility layer.

## Decisions

### 1. Props use Nimbus words and Nimbus types

A prop name does not copy Recharts names when the Recharts name is unclear.
Examples: `orientation` (not `layout`, because in Recharts `layout="vertical"`
means horizontal bars), `showDots` (not `dot`), `curve` (not `type`),
`barRadius` (not `radius`). A callback payload is a Nimbus type:

```ts
type ChartDataPoint = {
  /** Index of the row in `data` */
  index: number;
  /** The row itself */
  datum: object;
  /** Series key, only where the chart knows it (see decision 5) */
  seriesKey?: string;
};
```

Alternative: pass Recharts props through (`<Chart.Bar {...barProps}>`).
Rejected: it makes the whole Recharts API the Nimbus API (archived
`design.md:155`).

### 2. Phases

| Phase | Content | Why this order |
| --- | --- | --- |
| 1 | Pie `innerRadius`; Radial `maxValue` | Two small props. Today a progress ring is impossible and there is no donut. |
| 2 | `Chart.YAxis` (with `tickCount`), `showYAxis`, `valueFormatter`, `categoryFormatter`, `tooltipLabelFormatter` | Needed by most real dashboards; touches the tooltip and the screen reader text, so it needs care. |
| 3 | `onDataPointClick`, `onActiveDataPointChange`, `highlightedIndex`, `defaultActiveIndex` | The interaction props. Needs the keyboard decision (open decision 4). |
| 4 | Shape and label options per chart type (the variants of curve, fill, dots, labels, grid, angles, center content) | Independent of each other; can be split. |
| 5 | Config-driven options: `icon` in the config, `colorByCategory`, `negativePalette` | Touches the shared config and the legend; needs the contrast task first. |
| 6 | Reference marks, margin, legend position, tooltip content, tooltip indicator and label, grid and axis props | Cartesian composition and tooltip extras. |
| 7 | Series colors that are not palette names | Needs the contrast calculation first. |

The order of phases 1 to 3 is the suggested order from the review. Phases 4 to 7
are my proposal. The variants map to phases in "Coverage of the chart variants".

### 3. Defaults that keep output unchanged

| New prop              | Default                           | Reason                                                                                                          |
| --------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `innerRadius` (Pie)   | `0`                               | full pie, as today                                                                                              |
| `maxValue` (Radial)   | not set                           | domain ends at the largest value (`radial-chart.tsx:36-44`)                                                     |
| `showYAxis`           | `false`                           | A visible Y axis changes the plot width and the output. Recommended; see open decision 2.                       |
| `valueFormatter`      | not set                           | the current number formatter is used                                                                            |
| `categoryFormatter`   | not set                           | the raw value is shown                                                                                          |
| `orientation` (Bar)   | `"vertical"`                      | vertical bars, as today                                                                                         |
| `curve`               | `"monotone"`                      | archived `design.md`, decision 8a                                                                               |
| `showDots`            | `false`                           | `dot={false}` today                                                                                             |
| `connectNulls`        | `false`                           | Recharts default is `false` for Area (`Area.d.ts:260`); for Line I did not check the default. A task checks it. |
| `fillOpacity` (Radar) | `0.3`                             | `radar-chart.tsx:14`                                                                                            |
| `gridShape` (Radar)   | `"polygon"`                       | `PolarGrid.d.ts:103`                                                                                            |
| `stacked`             | `false`; also accepts `"percent"` | widening a boolean input type keeps old code valid                                                              |
| `legendPosition`      | `"bottom"`                        | `chart-container.tsx:125`                                                                                       |
| `margin`              | the current 12 px sides           | `chart-plot.tsx:32`; a partial margin is merged over it                                                         |
| `fill` (Area) | `"gradient"` | the current gradient (`chart-area.tsx:36-41`) |
| `tickCount` (Y axis) | not set | Recharts chooses |
| `showValueLabels` | `false` | no labels today |
| `showLabels`, `labelContent` (Pie, Radial) | `false` | no labels today |
| `showRadialLines` (Radar) | `true` | `PolarGrid.d.ts:104` |
| `gridFill` (Radar) | `false` | no grid fill today |
| `showGrid` (Radial) | `false` | no grid today |
| `cornerRadius` (Radial) | `0` | square ends today |
| `centerContent` | not set | nothing in the middle |
| `highlightedIndex` | not set | no highlighted point |
| `defaultActiveIndex` | not set | the tooltip starts closed |
| `icon` (config) | not set | the color swatch |
| `colorByCategory` | `false` | one color per series |
| `negativePalette` | not set | one color per series |
| `tooltipIndicator` | `"swatch"` (also `"line"`, `"dashed"`, `"none"`) | `chart-tooltip.tsx:91-94` |
| `showTooltipLabel` | `true` | the label is shown today |
| `tooltipLabelFormatter` | not set | the label is shown as is |
| `showTooltipCursor` | `true` | the Recharts default cursor (`Tooltip.d.ts:77`) |
| `showCategoryLabels` (Bar, Line) | `false` | no labels today |
| `dotSize` (Line, Radar) | not set | Recharts chooses |
| `renderDot` (Line), `renderCategoryLabel` (Radar) | not set | default dots and labels |
| `gridRadii` (Radar) | not set | the default grid rings |
| `separator` (Pie, Radial) | `"stroke"` | the 2 px `bg` stroke (`pie-chart.tsx:40-41`) |
| `labelPosition` (Pie) | `"outside"` | the Recharts default |
| `showLabelLines` (Pie) | `true` | the Recharts default |
| `valueKey` as an array (Pie, Radial) | a single string | one ring, as today |
| `valueLabels` (Pie, Radial with an array `valueKey`) | not set | the value keys |

`curve` accepts only curves that never leave the data range (`"monotone"`,
`"linear"`, `"step"`). `"natural"` is left out, for the reason in archived
`design.md` decision 8a: natural interpolation can draw below the data minimum.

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
  (`chart/utils/chart-text-contrast.spec.ts`) is extended.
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
  `keyboardEventsMiddleware.js:41`), and with `undefined` when the tooltip goes
  away. It is read-only, so it has no keyboard problem.
- `onDataPointClick(point)`:
  - Bar, Pie and Radial have item-level `onClick` (`Bar.d.ts:279`,
    `Pie.d.ts:100`, `RadialBar.d.ts:148`), so `seriesKey` can be filled.
  - Line, Area and Radar use the chart-level `onClick` and the `activeIndex`
    (`synchronisation/types.d.ts:14-19`). There `seriesKey` is not set.
  - **Keyboard.** Recharts handles only ArrowLeft, ArrowRight and Enter
    (`es6/state/keyboardEventsMiddleware.js:41`), and Enter hides or shows the
    tooltip (`:52`). A click callback therefore has no keyboard equivalent today
    (WCAG 2.1.1). See open decision 4.
- A root `onClick` on the `div` keeps working as before, so the new names must
  not collide with it. Hence `onDataPointClick`, not `onClick`.

### 6. Shape options (Phase 4)

- **Bar:** `orientation="horizontal"` needs the axes to swap. `Chart.XAxis`
  always draws a category axis, so the spike in `tasks.md` decides if a new part
  is needed. `barSize`, `barGap` and `barRadius` are numbers. `showValueLabels`
  draws value labels with the same `valueFormatter` and the `fg.subtle` text
  token.
- **Area:** `stacked="percent"` maps to the chart-level `stackOffset="expand"`.
  The part-level `stacked` boolean of `Chart.Area` and `Chart.Bar` cannot set a
  chart-level value, so `Chart.Plot` gets the prop for the stacking mode (name
  decided in the spec). The tick value in this mode is not verified (see above).
- **Pie:** `startAngle` and `endAngle` in degrees, `showLabels` for value or
  name labels, `centerContent` as a `ReactNode` placed over the donut hole. The
  center content is drawn by Nimbus in HTML, so Recharts is not involved. Text
  in it must use the Nimbus text tokens.
- **Radar:** a radius axis through `PolarRadiusAxis`, `showDots`, `fillOpacity`
  (0 to 1), `gridShape`.
- **Radial:** `innerRadius`, `startAngle`, `endAngle`, `cornerRadius`,
  `showGrid`, `showLabels`, `centerContent`. `maxValue` is Phase 1.
- **More from the variants:** `fill` on `AreaChart` and `Chart.Area`
  (`"gradient"` or `"solid"`, default gradient); `tickCount` on `Chart.YAxis`;
  `showValueLabels` on Line; `showCategoryLabels` on horizontal Bar;
  `labelContent` on Pie; `showRadialLines` and `gridFill` on Radar.

### 7. Reference marks and tooltip content (Phase 6)

- `Chart.ReferenceLine` and `Chart.ReferenceArea` take values in data units
  (`y`, `x`, or `y1/y2`, `x1/x2`) and a `label`. Proposed: `label` is required,
  so the meaning of a mark is never only a color or a dash. This extends the
  rule of archived `design.md` decision 5; it is a proposal, not a Recharts
  requirement.
- Custom tooltip content is a render function that gets Nimbus data (`label`,
  and a list of `{ key, label, color, value }`), not a Recharts payload. The
  Nimbus live region announcement stays and is not replaced, so a screen reader
  still hears the default text. The visible content stays `aria-hidden`, as in
  `chart-tooltip.tsx:85`.
- Custom legend content is **not** proposed. See open decision 5.

### 8. Pie and radial geometry

- `innerRadius` on `PieChart` is a percentage of the outer radius. Recharts
  accepts `number | string` (`Pie.d.ts:43`); the exact Nimbus range is set in
  the spec.
- `RadialChart` `maxValue` sets the `domain` of the `PolarAngleAxis` to
  `[0, maxValue]`, the same place that `radial-chart.tsx:58-63` sets it today.
  Behavior for a value above `maxValue` is not known (see above). A story and a
  decision (clip or warn) are tasks.

### 9. Config-driven options (Phase 5)

- `icon` is an optional field of `ChartConfigEntry` (`chart.types.ts:37-49`),
  a `ReactNode`. Legend and tooltip show it next to the label, and the text
  label stays. An icon never replaces the label, so the rule that color is not
  the only signal is not weakened. Icons are `aria-hidden`, as the swatch is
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

### 10. Highlight, labels and center content (Phases 3 and 4)

- `highlightedIndex` is a controlled prop (the index in `data`). Bar uses
  `shape` or `activeBar`, Pie uses `shape`, Radial uses `shape` or
  `activeShape` (types listed above). The highlight must not be color only:
  the code uses a larger slice, an opacity change and a dashed outline.
  The same form (size or outline) is proposed. It does not replace the tooltip.
- `showValueLabels` and `showLabels` draw text with the `fg` or `fg.subtle`
  token, formatted with `valueFormatter`. A label inside a colored shape (pie
  `label-list`) must have 4.5:1 against the palette solid. The chart palettes
  are the ones whose solid works with white text (`chart.types.ts:27-31`), but
  I did not compute the ratio. Task 1.1 computes it for text on the solid too.
- `centerContent` is an HTML element that Nimbus places in the hole of a donut
  or a radial ring. It takes a `ReactNode`. Nimbus text tokens apply. It is not
  part of the accessible name of the chart; a consumer that needs the value
  announced puts it in text near the chart or uses the tooltip.
- `tooltipIndicator` (`"swatch"`, `"line"`, `"dashed"`, `"none"`) only changes the visible
  tooltip mark. The label text and the live region stay the same. With
  `"none"` the row still shows the series label, so color is not the only
  signal.

### 11. Render function props, separator and label options

- `renderDot` (Line) and `renderCategoryLabel` (Radar) are render functions
  with Nimbus types. They cover the variants that are custom by nature
  (`dots-custom`, `dots-colors`, radar `label-custom`). `renderDot` gets
  `{ x, y, index, datum, color }` and returns an SVG element. It is the only
  place where a consumer draws SVG, and the docs say that the consumer must keep
  contrast and must not use color as the only signal. The payload has no
  Recharts types.
- `separator` on `PieChart` and `RadialChart`: `"stroke"` (default, the 2 px
  `bg` stroke that is an accessibility rule today) or `"none"` (variant `separator-none`). **Decided by the user** for this change. The docs say that
  with `"none"` neighbouring slice colors touch, so a consumer must check that
  they stay apart (the default palette order was built for the stroke, archived
  `design.md`, decision 5). The spec change below keeps the default.
- Pie labels: `showLabels`, `labelContent` (`"value"`, `"name"`, `"percent"`),
  `labelPosition` (`"outside"`, `"inside"`) and `showLabelLines`. `label-custom` is `labelContent="value"` with `showLabelLines={false}`.
- Tooltip: `tooltipLabelFormatter` formats the tooltip label and the live region
  text; `categoryFormatter` formats the axis. They are separate, as in `label-formatter`.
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

## Open decisions (for the user)

The delta spec and `tasks.md` follow the recommended option of each decision.
If you choose differently, they must change.

1. **Typing of `xAxisKey` and `series`.**
   - A. Keep `string`. `datum` in callbacks is `object`, and the consumer casts
     it. No risk. _Recommended for this change._
   - B. A generic `<T extends object>` with `keyof T`. It makes `xAxisKey`,
     `series` and `datum` strict, but it is a breaking change later if done
     after this change. The charts are `@experimental`, so a break is allowed by
     the label, but I don't know if a default type parameter can keep old code
     valid. A spike in `tasks.md` tests it.
2. **Y axis and formatter default.** Shown by default would change existing
   output. _Recommended: off by default (`showYAxis={false}`), formatter not
   set._
3. **Grid and tick options.** A. Documented props: `vertical` and `horizontal`
   on `Chart.Grid`; `showAxisLine` and `showTickLine` on `Chart.XAxis` and
   `Chart.YAxis`. B. Keep fixed. _Recommended: A, because it follows the
   principle (props over fixed values)._ `interval="preserveStartEnd"` stays
   fixed in both, because the spec requires the first and last label (spec
   "Chart Axis Labels").
4. **Click callbacks and keyboard.** A. `onDataPointClick` is documented as a
   pointer feature, and the docs say to offer the same action in another
   control. B. Nimbus adds keyboard activation. Enter is already taken by the
   tooltip toggle (`keyboardEventsMiddleware.js:52`), so another key (Space) or
   a changed Enter would be needed. I don't know the cost of B. _Recommended: A
   in Phase 3, B as a follow-up if designers want it._ The Escape key to dismiss
   the tooltip does not exist (the middleware handles only three keys, `:41`);
   adding it is a separate question.
5. **Custom legend content.** The legend is the guard for "color is not the only
   signal". A consumer render function cannot be checked. _Recommended: do not
   add it; offer `legendPosition` only._
6. **Phase 7 (colors).** Same change or its own change. _Recommended: its own
   change, after the contrast calculation._
7. **Phases.** One change with six phases, or one change per phase.
   _Recommended: one change, one changeset and one pull request per phase._

8. **Pie `separator-none`: decided by the user.** `separator="none"` is added,
   default `"stroke"` (decision 11).
9. **Render function props** (`renderDot`, `renderCategoryLabel`). They are
   needed to cover `dots-custom`, `dots-colors` and radar `label-custom`.
   *Recommended: accept them, with Nimbus-typed payloads and the documented
   duty about contrast.*
10. **Several values per category** (pie and radial `stacked`): the data shape
    in decision 12. *Recommended: `valueKey` as an array.*

## Risks / Trade-offs

- [A formatter changes the text a screen reader hears] → Tooltip text and
  live-region text are built from the same function (`chart-tooltip.tsx:66-73`);
  a story checks both.
- [A Y axis changes the plot width] → It is off by default. Story with long
  labels.
- [Click without keyboard excludes keyboard users] → Docs and open decision 4.
- [Many props make the API large] → Each prop is optional and has a default.
  Phase 4 can be cut or split without blocking the others.
- [Series colors can have too little contrast against `bg`] → Never computed
  (see below). Blocks Phases 5 and 7, and a task computes it for the existing palettes
  too.
- [Bundle size] → `pnpm check:bundle-size` per phase. Effect unknown.

## Known unverified items (not stated as facts)

- Series color contrast against `bg` (WCAG 1.4.11) was never computed. The
  archived design relies on APCA checks of the solids (archived `design.md`,
  "Trusted solids"), which is a different measure.
- A double accessible-name announcement (the `group` role with `aria-label` at
  `chart-container.tsx:119`, plus the Recharts `role="application"` with the
  same name) was not tested with a screen reader.
- Tooltip dismiss: Enter toggles it (`keyboardEventsMiddleware.js:52`); there is
  no Escape handler (`:41`).
- The Recharts items listed under "Not verified" above.

## Migration Plan

No migration. Every addition is optional. To roll back a phase, revert its pull
request; later phases do not depend on earlier phases, except that Phase 2
(`valueFormatter`) is used by `showValueLabels` and the Y axis in Phase 4.
