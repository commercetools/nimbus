## Why

The first charts (archived change `add-charts`) are deliberately small. Teams
that build real dashboards now hit limits that cannot be solved without
importing `recharts`, which Nimbus does not allow: there is no donut chart, no
fixed maximum for a progress ring, no Y axis, no value formatting (for example
currency or percent), and no way to react to a click on a data point.

Nimbus is an anti-corruption layer (ACL) for Recharts. Nimbus has strong
opinions about layout and styling, and few opinions about charting. So the
answer to these limits is more optional props with Nimbus styling as the
default, not more fixed Recharts values.

## What Changes

All additions are optional and non-breaking. Existing defaults and existing
output stay the same. Every new prop and part is labeled `@experimental`, like
the charts themselves. Nothing from `recharts` is exported or required
(archived `design.md`, decisions 2 and 2a).

The work is split into phases. Each phase can ship alone, with its own
changeset. The order follows the priority from the review. The change also aims
to cover the variants of .com/charts: of 70 variants, 16 already
work, 3 need only a docs example, 42 are planned, 2 are covered partly and 7 are
not planned (table and sources in `design.md`, "Coverage of the chart
variants"). Effort values there are my estimates.

- **Phase 1: donut and fixed maximum**
  - `PieChart` gets `innerRadius` (default `0`, which is today's full pie).
  - `RadialChart` gets `maxValue`. Without it, the largest value stays a full
    circle, as today. With `maxValue={100}`, a value of 100 is a full circle
    (a progress ring).
- **Phase 2: Y axis and value formatting**
  - New part `Chart.YAxis` (with `tickCount`), and the prop `showYAxis` on
    `BarChart`, `LineChart` and `AreaChart`. **Off by default**, so existing
    output does not change.
  - New prop `valueFormatter` on every chart and on `Chart.Root`. It is used by
    the tooltip, the Y axis and the screen reader announcement. Without it,
    the current number formatter is used.
  - New prop `categoryFormatter` for X axis labels and tooltip labels.
- **Phase 3: events, highlight and default active point**
  - `onDataPointClick` and `onActiveDataPointChange` on every chart and on
    `Chart.Root`. The payload uses Nimbus types, not Recharts types.
  - `highlightedIndex` (Bar, Pie, Radial) and `defaultActiveIndex`.
  - Docs examples for the interactive variants (a Select or buttons
    outside the chart). They need no chart change.
- **Phase 4: shape and label options per chart type** (all optional; defaults
  are today's look)
  - Bar: `orientation` (horizontal bars), `barSize`, `barGap`, `barRadius`,
    `showValueLabels`, `showCategoryLabels`.
  - Line: `curve` (`"monotone"` default, or `"linear"` or `"step"`),
    `showDots`, `connectNulls`, `showValueLabels`.
  - Area: `curve`, `fill` (`"gradient"` default, or `"solid"`), `connectNulls`,
    and `stacked` accepts `"percent"` besides `boolean`.
  - Pie: `startAngle`, `endAngle`, `showLabels`, `labelContent`,
    `centerContent`.
  - Radar: radius axis, `showDots`, `fillOpacity`, `gridShape`,
    `showRadialLines`, `gridFill`.
  - Radial: `innerRadius`, `startAngle`, `endAngle`, `cornerRadius`,
    `showGrid`, `showLabels`, `centerContent`.
- **Phase 5: config-driven options**
  - `icon` in the config entry (legend and tooltip, next to the text label).
  - `colorByCategory` and `negativePalette` on Bar.
- **Phase 6: reference marks, layout and tooltip**
  - `Chart.ReferenceLine` and `Chart.ReferenceArea`.
  - `margin` on `Chart.Plot`; `legendPosition` on every chart; custom tooltip
    content that still keeps the Nimbus screen reader announcement;
    `tooltipIndicator` and `showTooltipLabel`.
  - Documented props for grid and axis lines, depending on open decision 3 in
    `design.md`.
- **Phase 7 (may become its own change): series colors that are not palette
  names.** The archived design defers this (`design.md:98`, `design.md:304`).
  It must wait for the contrast calculation (see `tasks.md`).

Not planned from the list: custom dot and label render functions,
concentric pies, stacked radial rings, and a pie without the stroke between
slices. The last one conflicts with a fixed accessibility rule (see below and
open decisions 8 and 10 in `design.md`).

What stays fixed, because it is an accessibility rule (archived `design.md`,
decision 5): the legend is always shown for two or more series, line dash
patterns for more than 3 series, the 2 px `bg` stroke between adjacent bars and
slices, the text tokens for chart text, and the first and last X axis label.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `nimbus-charts`: new requirements for donut and fixed maximum, Y axis,
  value formatting, event callbacks, highlight, shape and label options, icons,
  per-category colors, reference marks, margin, legend position and tooltip
  content and appearance. Two existing requirements change
  their wording only (`Chart Composition` lists the new parts, `Radial Rings`
  says the full circle is the default); their behavior does not change.

## Impact

- `packages/nimbus/src/components/{bar,line,area,pie,radar,radial}-chart/*`
  (props and types) and `packages/nimbus/src/components/chart/*` (new parts,
  context, tooltip, container).
- Designer and developer docs, stories, and `*.docs.spec.tsx` of each chart
  that gets a new prop.
- One changeset per phase for `@commercetools/nimbus`, minor, no breaking
  change.
- No new dependency. Recharts stays at `^3.10.1`. All props listed here were
  checked against the Recharts 3.10.1 types (see `design.md`, "Verified
  against Recharts 3.10.1").
- `check:bundle-size` must be run per phase. I don't know the size effect of
  these additions.
- No change in `packages/color-tokens`, `packages/tokens` or
  `packages/design-token-ts-plugin` (before Phase 6).
