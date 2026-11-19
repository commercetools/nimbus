## Why

Cartesian composition and the tooltip still have fixed values: no reference lines
or areas, a fixed plot margin, a fixed legend position, no custom tooltip
content, and a tooltip with fixed look. These are the last gaps for the tooltip variants and for dashboards.

This is change 3 of 3. It runs after `add-chart-customization` and
`add-chart-shape-options`.

## What Changes

All additions are optional, non-breaking and `@experimental`.

- **Phase 6:** `Chart.ReferenceLine` and `Chart.ReferenceArea` (`label` required).
  `margin` on `Chart.Plot`. `legendPosition`. `Chart.Grid` `vertical` and
  `horizontal`; `showAxisLine` and `showTickLine` on the axes (lines only; the
  first and last X label rule stays). `renderTooltipContent` (the live region
  keeps the default text). `tooltipIndicator` (`"swatch"`, `"line"`, `"dashed"`,
  `"none"`), `showTooltipLabel`, `showTooltipCursor`.
- Not allowed: custom legend content (the legend guards "color is not the only
  signal").
- Series colors that are not palette names are dropped for now (no change planned).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `nimbus-charts`: new requirements for reference marks, layout options, tooltip
  content and appearance; "Chart Composition" lists `Chart.ReferenceLine` and
  `Chart.ReferenceArea` (its text includes `Chart.YAxis` from the first change).

## Impact

- `packages/nimbus/src/components/chart/*` (new parts, container, tooltip,
  grid, axes) and the six chart folders for the shared props.
- Designer and developer docs, stories and `*.docs.spec.tsx` of each chart that
  gets a new prop, and one changeset per phase (minor, experimental).
- No new dependency. Recharts stays at `^3.10.1`. All props were checked against
  the Recharts 3.10.1 types and source (see `design.md`).
- `pnpm check:bundle-size` must be run per phase. I don't know the size effect.
