---
"@commercetools/nimbus": minor
---

Experimental: the charts can now report what the user does. All charts accept
`onActiveDataPointChange` (the data point under the pointer or the keyboard
focus), `onDataPointClick` (a click on a data point, or Space for keyboard
users) and `defaultActiveIndex` (a tooltip that is open at the start). The new
`ChartDataPoint` type describes the data point that the callbacks receive.
`BarChart`, `PieChart` and `RadialChart` accept `highlightedIndex` to draw one
data point with a second signal besides color. Pressing Escape now closes the
tooltip of a chart. Without these props, the charts look and behave as before.
