---
"@commercetools/nimbus": minor
---

Experimental: more options for `BarChart`, `LineChart` and `AreaChart` and the
`Chart.Bar`, `Chart.Line` and `Chart.Area` parts. `BarChart` accepts
`orientation="horizontal"` (the arrow keys that move through the categories are
then ArrowDown and ArrowUp), `barGap`, and `colorByCategory` and
`negativePalette` for colors by category and by sign. `BarChart` and
`Chart.Bar` accept `barSize` and `barRadius`. `LineChart` and `Chart.Line`
accept `curve`, `showDots`, `dotSize`, `renderDot` and `connectNulls`. `AreaChart`
and `Chart.Area` accept `curve`, `areaFill` and `connectNulls`, and
`AreaChart` accepts `stacked="percent"` (`Chart.Plot` accepts
`stackMode="percent"`). Bar and line charts accept `showValueLabels` and
`showCategoryLabels`. All props are optional, and without them the charts look
and behave as before.
