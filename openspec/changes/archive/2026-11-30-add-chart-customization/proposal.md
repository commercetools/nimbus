## Why

The first charts (archived change `add-charts`) are small on purpose. Teams that
build dashboards now hit limits that cannot be solved without importing
`recharts`, which Nimbus does not allow: no donut chart, no fixed maximum for a
progress ring, no Y axis, no value formatting (for example currency), and no way
to react to a click on a data point.

Nimbus is an anti-corruption layer (ACL) for Recharts: strong opinions on layout
and styling, few on charting. So the answer is optional props with Nimbus styling
as the default, not more fixed Recharts values.

This is change 1 of 3. The complete plan (all 70 chart variants) is in `design.md`. The other changes are `add-chart-shape-options` and
`add-chart-reference-and-tooltip`.

## What Changes

All additions are optional and non-breaking: existing defaults and output stay
the same. The charts are in Beta, so new props need no extra label. Nothing from `recharts` is exported.

- **Phase 1:** `PieChart` `innerRadius` (donut, default `0`). `RadialChart`
  `maxValue` (fixed full-circle value, for example a progress ring at 100; a
  larger value is clamped to a full ring and the tooltip shows the real value).
- **Phase 2:** `Chart.YAxis` (with `tickCount`) and `showYAxis` on Bar, Line and
  Area (off by default). `valueFormatter` (tooltip, Y axis, labels, screen reader
  text), `categoryFormatter` (axis labels) and `tooltipLabelFormatter` (tooltip
  label and screen reader text).
- **Phase 3:** `onActiveDataPointChange` and `onDataPointClick` (Space activates
  the click for keyboard users; Enter keeps toggling the tooltip),
  `highlightedIndex` (Bar, Pie, Radial), `defaultActiveIndex`. `ChartDataPoint`
  is a Nimbus type. Docs examples for the interactive demos.
- Types: `series` becomes `readonly string[]`; `xAxisKey` stays `string`.

Fixed because they are accessibility rules (archived `design.md`, decision 5):
legend for two or more series, line dash patterns, the 2 px `bg` stroke between
adjacent shapes, chart text tokens, first and last X axis label.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `nimbus-charts`: new requirements for donut, fixed maximum, Y axis, value
  formatting, data point events, highlight and default active point;
  "Chart Composition" lists `Chart.YAxis`; "Radial Rings" says the full circle is
  the default when `maxValue` is not set.

## Impact

- `packages/nimbus/src/components/{bar,line,area,pie,radial,radar}-chart/*` and
  `packages/nimbus/src/components/charts/chart/*` (new `Chart.YAxis`, context,
  container, tooltip).
- Designer and developer docs, stories and `*.docs.spec.tsx` of each chart that
  gets a new prop, and one changeset per phase (minor, Beta).
- No new dependency. Recharts stays at `^3.10.1`. All props were checked against
  the Recharts 3.10.1 types and source (see `design.md`).
- `pnpm check:bundle-size` must be run per phase. I don't know the size effect.
