---
"@commercetools/nimbus": minor
---

`BarChart`, `LineChart`, `AreaChart`, `PieChart`, `RadarChart` and `RadialChart`
(Beta): six new chart components to show data, and a `Chart` namespace to
compose your own.

`recharts` (`^3.10.1`) and `react-is` are now dependencies of
`@commercetools/nimbus`.

### All charts

- `aria-label` or `aria-labelledby` is required.
- Set a `label`, a color `palette` and an optional `icon` for each series or
  category in `config`. Colors come from 23 chart palettes, and a series uses
  the solid color of its palette in light and dark mode. Series and categories
  without a `palette` get colors from a default order. The legend and the
  tooltip show the `icon`, in the series color, in place of the color swatch.
  The text label always stays, and the icon is hidden from assistive technology.
- Use `showGrid`, `showTooltip` and `showLegend` to show or hide parts of the
  chart, and `isLoading` for a loading state. An empty `data` array shows an
  empty state with the text "No data to display", which is shown in English
  until the translations are added.
- `isAnimationActive` turns the draw animation on or off. Without it, charts
  draw without animation when the user prefers reduced motion.
- A chart fills the width of its container and follows a change of the
  container's size after 50 ms. A size that lasts only one frame is ignored, so
  full page screenshots, for example in Chromatic or with Playwright `fullPage`,
  show each chart at the size of its container.
- The legend is always shown for two or more series or categories. The tooltip
  is announced by screen readers, and the arrow keys move between data points.
- `legendPosition` puts the legend on top of or below the chart.
  `tooltipIndicator` is `"swatch"`, `"line"`, `"dashed"` or `"none"`.
  `showTooltipLabel` and `showTooltipCursor` show or hide parts of the tooltip,
  and `renderTooltipContent` replaces its content. A screen reader still hears
  the default text of the tooltip.
- `valueFormatter` formats the values in the tooltip, on the Y axis and in the
  text that a screen reader announces, for example for currency.
- `onActiveDataPointChange` reports the data point under the pointer or the
  keyboard focus. `onDataPointClick` reports a click on a data point, or Space
  for keyboard users. `defaultActiveIndex` opens a tooltip at the start. Both
  callbacks receive a `ChartDataPoint`.
- Escape hides the tooltip while the chart has focus and a tooltip is shown. The
  key event stops there, so a parent such as a dialog does not close with the
  same key press. The tooltip shows again on the next arrow key or pointer move.
  Without a tooltip (`showTooltip={false}`), Escape reaches the parent.

### `BarChart`, `LineChart` and `AreaChart`

- Pass the rows as `data`, the x axis field as `xAxisKey`, and the data keys to
  draw as `series`.
- `stacked` puts the series on top of each other. `AreaChart` also accepts
  `stacked="percent"`.
- `showYAxis` shows the Y axis. `categoryFormatter` formats the X axis labels,
  and `tooltipLabelFormatter` formats the tooltip label.
- `showValueLabels` and `showCategoryLabels` write the value or the category
  name on the bars, lines and areas.
- `BarChart` accepts `orientation="horizontal"` (the arrow keys that move
  through the categories are then ArrowDown and ArrowUp), `barGap`, `barSize`
  and `barRadius`. `colorByCategory` and `negativePalette` color the bars by
  category and by sign. `highlightedIndex` draws one bar with a second signal
  besides color.
- `LineChart` accepts `curve`, `showDots`, `dotSize`, `renderDot` and
  `connectNulls`.
- `AreaChart` accepts `curve`, `areaFill` and `connectNulls`.

### `PieChart` and `RadialChart`

- Pass the rows as `data`. `nameKey` is the field that holds the category name,
  and `valueKey` is the field that holds the value. `config` is keyed by the
  category name, and a category that is missing in `config` is not drawn.
- `valueKey` can also be an array of keys, with `valueLabels` and (for
  `RadialChart`) `stacked`, to show several values per category.
- `startAngle`, `endAngle`, `showLabels`, `labelContent`, `centerContent`,
  `centerLabel` and `separator` change the shape and the labels. Ring labels of
  `RadialChart` follow the curve of their ring.
- `highlightedIndex` draws one data point with a second signal besides color.
- `PieChart` accepts `innerRadius` to draw a donut chart, `labelPosition` and
  `showLabelLines`.
- `RadialChart` accepts `innerRadius`, `cornerRadius` and `showGrid`. `maxValue`
  sets the value of a full circle, for example `100` for a progress ring. A
  value above `maxValue` is drawn as a full ring, and the tooltip still shows
  the real value.
- They have no axis labels and no tooltip label, so they accept only
  `valueFormatter`.

### `RadarChart`

- `xAxisKey` is the field that names each spoke, and `series` are the polygons
  to draw. `showGrid` shows or hides the polar grid.
- `showDots`, `dotSize`, `polygonFillOpacity`, `gridShape`, `showRadialLines`,
  `gridFill`, `gridRadii`, `showRadiusAxis`, `radiusAxisAngle` and
  `renderCategoryLabel` change the look of the chart.
- `categoryFormatter` formats the spoke labels, and `tooltipLabelFormatter`
  formats the tooltip label.

### `Chart`

A set of parts for charts that the six components cannot draw, for example bars
and a line in one chart. `PieChart`, `RadarChart` and `RadialChart` cannot be
composed. Colors, tooltip, legend and states are the same as in the six charts.

- Use `Chart.Root`, `Chart.Plot`, `Chart.Grid`, `Chart.XAxis`, `Chart.YAxis`,
  `Chart.Tooltip`, `Chart.Bar`, `Chart.Line` and `Chart.Area`. `Chart.Root`
  takes the options of all charts, and `categoryFormatter` and
  `tooltipLabelFormatter`.
- `Chart.YAxis` takes `tickCount`. `Chart.XAxis` and `Chart.YAxis` take
  `showAxisLine` and `showTickLine`.
- `Chart.Plot` takes `margin`, and `stackMode="percent"` for percent stacks.
  `Chart.Grid` takes `vertical` and `horizontal`.
- `Chart.ReferenceLine` and `Chart.ReferenceArea` draw a target line or a shaded
  range. Each needs a text `label`.
- `Chart.Bar`, `Chart.Line` and `Chart.Area` take the same options as the
  matching charts.
