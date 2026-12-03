---
"@commercetools/nimbus": minor
---

All charts (Beta): the charts can now report what the user does. All charts
accept `onActiveDataPointChange` (the data point under the pointer or the
keyboard focus), `onDataPointClick` (a click on a data point, or Space for
keyboard users) and `defaultActiveIndex` (a tooltip that is open at the start).
The new `ChartDataPoint` type describes the data point that the callbacks
receive. `BarChart`, `PieChart` and `RadialChart` accept `highlightedIndex` to
draw one data point with a second signal besides color. These props are
optional, and without them the charts look and behave as before.

Behavior change for all charts: pressing Escape while the chart has focus and a
tooltip is shown now hides the tooltip. The key event stops there, so a parent
such as a dialog does not close with the same key press. The tooltip shows again
on the next arrow key or pointer move. Without a tooltip
(`showTooltip={false}`), Escape reaches the parent as before.
