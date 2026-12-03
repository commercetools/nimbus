---
"@commercetools/nimbus": minor
---

`PieChart` and `RadialChart` (Beta): `PieChart` has a new `innerRadius` prop
that draws a donut chart. `RadialChart` has a new `maxValue` prop that sets the
value of a full circle, for example `100` for a progress ring. A value above
`maxValue` is drawn as a full ring, and the tooltip still shows the real value.
Without these props, both charts look and behave as before.
