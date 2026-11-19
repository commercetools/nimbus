## Why

After `add-chart-customization`, the charts still lack the shape, label and
config options that the 70 chart variants need
(horizontal bars, step curves, dots, value labels, donut center text, radar grid
options, concentric and stacked rings, icons, per-category colors). All are
needed without importing `recharts`.

This is change 2 of 3. It runs after `add-chart-customization`.

## What Changes

All additions are optional, non-breaking and `@experimental`.

- **Phase 4:** Bar: `orientation`, `barSize`, `barGap`, `barRadius`,
  `showValueLabels`, `showCategoryLabels`. Line: `curve`, `showDots`, `dotSize`,
  `renderDot`, `connectNulls`, labels. Area: `curve`, `areaFill`, `connectNulls`,
  `stacked="percent"` (and `stackMode` on `Chart.Plot`). Pie: `startAngle`,
  `endAngle`, `showLabels`, `labelContent`, `labelPosition`, `showLabelLines`,
  `centerContent`, `centerLabel`, `separator`. Radar: `showRadiusAxis`,
  `radiusAxisAngle`, `showDots`, `dotSize`, `polygonFillOpacity`, `gridShape`,
  `showRadialLines`, `gridFill`, `gridRadii`, `renderCategoryLabel`. Radial:
  `innerRadius`, `startAngle`, `endAngle`, `cornerRadius`, `showGrid`,
  `showLabels`, `labelContent`, `centerContent`, `centerLabel`, `separator`.
  Pie and Radial: `valueKey` as an array (concentric pie rings, stacked radial
  segments) and `valueLabels`.
- **Phase 5:** `icon` in the config entry; `colorByCategory` and
  `negativePalette` on Bar.
- Safeguards: render functions are wrapped as decorative (`aria-hidden`, no
  pointer events, no focus); `separator="none"` (user decision) logs a
  development warning below 3:1 contrast between neighbours; `centerLabel` puts
  the headline number into the accessible description.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `nimbus-charts`: new requirements for labels and center content, shape options,
  fill and grid options, custom marks, multi-value pie and radial, separators,
  config icons, category and sign colors.

## Impact

- `packages/nimbus/src/components/{bar,line,area,pie,radial,radar}-chart/*` and
  `packages/nimbus/src/components/chart/*` (parts, legend, tooltip, config types,
  a decorative wrapper, a contrast warning utility).
- Designer and developer docs, stories and `*.docs.spec.tsx` of each chart that
  gets a new prop, and one changeset per phase (minor, experimental).
- No new dependency. Recharts stays at `^3.10.1`. All props were checked against
  the Recharts 3.10.1 types and source (see `design.md`).
- `pnpm check:bundle-size` must be run per phase. I don't know the size effect.
