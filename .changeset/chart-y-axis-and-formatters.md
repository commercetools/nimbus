---
"@commercetools/nimbus": minor
---

All charts and `Chart` (Beta): new optional props for the charts. `BarChart`,
`LineChart` and `AreaChart` have `showYAxis`, and the `Chart` namespace has a
new `Chart.YAxis` part with `tickCount`. All charts accept `valueFormatter`
(tooltip, Y axis labels and the text a screen reader announces, for example for
currency). `BarChart`, `LineChart`, `AreaChart`, `RadarChart` and `Chart.Root`
also accept `categoryFormatter` (the labels of the X axis or the radar spokes)
and `tooltipLabelFormatter` (the tooltip label). `PieChart` and `RadialChart`
have no axis labels and no tooltip label, so they accept only `valueFormatter`.
Without these props, the charts look and behave as before.
