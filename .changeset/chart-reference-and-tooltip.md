---
"@commercetools/nimbus": minor
---

All charts and `Chart` (Beta): new options for charts.

- `Chart.ReferenceLine` and `Chart.ReferenceArea` draw a target line or a shaded
  range. Each needs a text `label`.
- `Chart.Plot` takes `margin`. `Chart.Grid` takes `vertical` and `horizontal`.
  `Chart.XAxis` and `Chart.YAxis` take `showAxisLine` and `showTickLine`.
- All charts and `Chart.Root` take `legendPosition` (`"top"` or `"bottom"`),
  `tooltipIndicator` (`"swatch"`, `"line"`, `"dashed"` or `"none"`),
  `showTooltipLabel`, `showTooltipCursor` and `renderTooltipContent`. A screen
  reader still hears the default text of the tooltip.
