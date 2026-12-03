---
"@commercetools/nimbus": minor
---

`PieChart`, `RadialChart` and `RadarChart` (Beta): more options for these
charts. `PieChart` and `RadialChart` accept `startAngle`, `endAngle`,
`showLabels`, `labelContent`, `centerContent`, `centerLabel` and `separator`.
`PieChart` also accepts `labelPosition` and `showLabelLines`. `RadialChart` also
accepts `innerRadius`, `cornerRadius` and `showGrid`. `RadarChart` accepts
`showDots`, `dotSize`, `polygonFillOpacity`, `gridShape`, `showRadialLines`,
`gridFill`, `gridRadii`, `showRadiusAxis`, `radiusAxisAngle` and
`renderCategoryLabel`. `valueKey` of `PieChart` and `RadialChart` can now be an
array of keys, with `valueLabels` and (for `RadialChart`) `stacked`, to show
several values per category. All props are optional, and without them the charts
look and behave as before.
