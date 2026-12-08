## 0. How to use this file (read before any task)

This change runs after `add-chart-customization` (it needs `valueFormatter`).
Shared files named below are the same ones, so do not run both changes in parallel.

**Brief for an implementer.** Each task below is meant to be one short brief.
A brief must contain: the task ID, the files to change (and to leave alone), the
prop table row, the spec requirement and scenarios to satisfy, the test to
write first, the commands to run, and the spike results it depends on. Do not
edit `design.md` or `tasks.md` unless the task says so. Do not touch files of
another task that runs in parallel.

**Task order inside a feature:** write the failing story first, then implement,
then docs. Use the prop table below for names, types and defaults. If a name,
type or default is missing, stop and ask; do not invent one.

**Paths** (all under `packages/nimbus/src/components/`):
- shared: `charts/chart/chart.types.ts` (`ChartBaseProps`, `ChartConfigEntry`),
  `charts/chart/chart-container.tsx`, `charts/chart/chart.context.tsx`, `charts/chart/chart.tsx`
  (the `Chart` namespace), `charts/chart/components/*.tsx` and `charts/chart/components/index.ts`,
  `charts/chart/chart.slots.tsx`, `charts/chart/chart.recipe.ts`, `charts/chart/chart.i18n.ts`,
  `charts/chart/utils/`
- per chart `<x>-chart/` with `<x>-chart.tsx`, `<x>-chart.types.ts`,
  `<x>-chart.stories.tsx`, `<x>-chart.mdx` (designer), `<x>-chart.dev.mdx`,
  `<x>-chart.docs.spec.tsx`, `index.ts`; `x` is bar, line, area, pie, radar,
  radial
- composition docs: `charts/chart/chart.mdx`, `charts/chart/chart.dev.mdx`,
  `charts/chart/chart.docs.spec.tsx`
- changeset: `.changeset/<kebab-name>.md` (minor, `@commercetools/nimbus`, say
  "Beta"; follow `docs/changeset-conventions.md`)

**Definition of done for every feature task (checklist):**
1. Types in `*.types.ts` with JSDoc on every new prop or part.
2. Story with play function written first (failing), then passing; stories without
   the new prop stay unchanged.
3. Designer docs `<x>-chart.mdx` (and `chart.mdx` when a `Chart.*` part changes).
4. Developer docs `<x>-chart.dev.mdx` (and `chart.dev.mdx` for parts).
5. `<x>-chart.docs.spec.tsx` with a consumer example per new prop.
6. A changeset.
7. Tick the task in this file.
8. If text read by a screen reader changes, update `chart.i18n.ts` and run
   `pnpm extract-intl`.
9. Search `.claude/skills/`, `.claude/commands/` and `docs/` for text that names
   the chart props (CLAUDE.md "Keep docs and tooling in sync").
10. Run `pnpm lint`, `pnpm --filter @commercetools/nimbus typecheck:dev`,
    `pnpm test <file>`, and at the end of a phase `pnpm check:bundle-size`.

**Parallel plan.** Tasks that change the same file must run in sequence:
`charts/chart/chart.types.ts`, `charts/chart/chart.context.tsx`, `charts/chart/chart-container.tsx`,
`charts/chart/chart.tsx`, `charts/chart/components/chart-tooltip.tsx`. Tasks that change only
one `<x>-chart/` folder can run in parallel with tasks of other folders.

## Prop table (names, types, defaults)

All props are optional. Angles are degrees, clockwise from
12 o'clock; Nimbus converts (`recharts = 90 - nimbus`).

| Prop | On | Type | Default | Mapping | Spec requirement |
| --- | --- | --- | --- | --- | --- |
| `orientation` | BarChart only | `"vertical" \| "horizontal"` | `"vertical"` | chart `layout` `"horizontal"`/`"vertical"`; swap axis types; flip grid | Shape Options |
| `barSize` | Bar | `number` (px) | not set | `Bar barSize` | Shape Options |
| `barGap` | BarChart only | `number` (px) | not set (Recharts 4) | chart `barGap` | Shape Options |
| `barRadius` | Bar | `number` (px) | `0` | `Bar radius`; stacked: outer ends only | Shape Options |
| `showValueLabels` | Bar, Line | `boolean` | `false` | `LabelList` with `valueFormatter` | Labels and Center Content |
| `showCategoryLabels` | Bar, Line (parts also take `categoryKey`) | `boolean` | `false` | `LabelList`; horizontal bar: inside start | Labels and Center Content |
| `colorByCategory` | Bar (single series) | `boolean` | `false` | `Cell` per row from `config[xAxisKey value]`; legend lists categories | Category and Sign Colors |
| `negativePalette` | Bar | `ChartPalette` | not set | `Cell` for values below 0 | Category and Sign Colors |
| `curve` | Line, Area | `"monotone" \| "linear" \| "step"` | `"monotone"` | `type` | Shape Options |
| `showDots` | Line, Radar | `boolean` | `false` | `dot` | Shape Options |
| `dotSize` | Line, Radar | `number` (px radius) | not set | `dot r` | Shape Options |
| `renderDot` | Line | `(p: { x: number; y: number; index: number; datum: object; color: string; seriesKey: string }) => ReactElement \| null` | not set | `dot` render function, wrapped decorative | Custom Marks |
| `connectNulls` | Line, Area | `boolean` | `false` | `connectNulls` | Shape Options |
| `areaFill` | Area | `"gradient" \| "solid"` | `"gradient"` | gradient `defs`, or flat fill opacity 0.4 | Fill and Grid Options |
| `stacked` | Area | `boolean \| "percent"` | `false` | `"percent"`: chart `stackOffset="expand"` | Shape Options |
| `startAngle`, `endAngle` | Pie, Radial | `number` (degrees) | Pie: 90 and -270 (today's: 3 o'clock, counterclockwise); Radial: 0 and 360 (today's) | converted; sweep capped at 360 | Shape Options |
| `showLabels` | Pie, Radial | `boolean` | `false` | `Pie label` or `LabelList` | Labels and Center Content |
| `labelContent` | Pie, Radial | Pie: `"value" \| "name" \| "percent"`; Radial: `"value" \| "name"` | `"value"` | label text | Labels and Center Content |
| `labelPosition` | Pie | `"outside" \| "inside"` | `"outside"` | label position | Labels and Center Content |
| `showLabelLines` | Pie | `boolean` | `true` | `labelLine` | Labels and Center Content |
| `centerContent` | Pie (with `innerRadius`), Radial | `ReactNode` | not set | HTML in the hole | Labels and Center Content |
| `centerLabel` | Pie, Radial | `string` | not set | added to the group's accessible description | Labels and Center Content |
| `separator` | Pie, Radial | `"stroke" \| "none"` | `"stroke"` | `Cell stroke` | Separators |
| `valueKey` | Pie, Radial | `string \| readonly string[]` | string | array: concentric rings / stacked segments | Multi-Value Pie and Radial |
| `valueLabels` | Pie, Radial (array `valueKey`) | `Record<string, string>` | not set | ring or segment names | Multi-Value Pie and Radial |
| `stacked` | Radial (array `valueKey`) | `boolean` | `false` | `RadialBar stackId`, domain `[0, total]` | Multi-Value Pie and Radial |
| `innerRadius` | Radial | `number` (percent) | `20` | `RadialBarChart innerRadius` | Shape Options |
| `cornerRadius` | Radial | `number` (px) | `0` | `RadialBar cornerRadius` | Shape Options |
| `showGrid` | Radial | `boolean` | `false` | `PolarGrid` circle | Fill and Grid Options |
| `showRadiusAxis`, `radiusAxisAngle` | Radar | `boolean`, `number` (degrees) | `false`, `60` | `PolarRadiusAxis angle` | Shape Options |
| `polygonFillOpacity` | Radar | `number` (0 to 1) | `0.3` | `Radar fillOpacity` | Shape Options |
| `gridShape` | Radar | `"polygon" \| "circle"` | `"polygon"` | `PolarGrid gridType` | Shape Options |
| `showRadialLines` | Radar | `boolean` | `true` | `PolarGrid radialLines` | Fill and Grid Options |
| `gridFill` | Radar | `boolean` | `false` | `PolarGrid fill` (series color, opacity 0.2) | Fill and Grid Options |
| `gridRadii` | Radar | `readonly number[]` (px) | not set | `PolarGrid polarRadius` | Shape Options |
| `renderCategoryLabel` | Radar | `(p: { x: number; y: number; index: number; value: string; datum: object; textAnchor: "start" \| "middle" \| "end" }) => ReactElement \| null` | not set | `PolarAngleAxis tick` function, wrapped decorative | Custom Marks |
| `icon` | `ChartConfigEntry` | `ReactNode` | not set | legend and tooltip, in place of the swatch, `aria-hidden` | Config Icons |

## 1. Phase 0: checks before building

- [x] B0.2 Spike concentric pie rings: data on `PieChart` with a different
      `dataKey` per `Pie`; check keyboard (2N steps), tooltip payload and
      highlight. Done 2026-11-20: see "Spike results". Use `data` on `PieChart`
      (N keyboard steps); the tooltip row per ring is built by Nimbus (B2.1)
- [x] B0.3 Spike horizontal bars in `ComposedChart` with the Nimbus axis parts:
      what changes in `Chart.XAxis`, `Chart.Grid`, margin; cursor is a line.
      Done 2026-11-20: see "Spike results". Use `BarChart` (band cursor); the
      arrow keys need a remap (B1.2)
- [x] B0.4 Spike stacked radial: `PolarAngleAxis domain [0, total]`, one `stackId`,
      half circle, config keys from value keys. Done 2026-11-20: see "Spike
      results". Works; the tooltip label needs the category name (B2.2)
- [x] B0.5 Spike `colorByCategory`: config keys, legend entries, tooltip rows.
      Done 2026-11-20: see "Spike results". No tooltip change needed
- [x] B0.6 Confirm the open decisions with the user. Done 2026-11-19: all confirmed (see
      the `design.md` section "Decisions made after the reviewer round")

## 2. Phase 4: shape and label options (one task per chart; run in parallel across charts)

Every task: failing stories first, implement, docs (`.mdx`, `.dev.mdx`,
`.docs.spec.tsx`), changeset, checks. Files: only that chart's folder, plus the
shared files named in the task.

- [x] B1.1 Shared: `charts/chart/chart.types.ts` and `charts/chart/chart.context.tsx` for the
      shared label helpers; `charts/chart/components/chart-bar.tsx`,
      `chart-line.tsx`, `chart-area.tsx` for the part props (`orientation`,
      `barSize`, `barGap`, `barRadius`, `curve`, `showDots`, `dotSize`,
      `renderDot`, `connectNulls`, `areaFill`, labels). Sequential, before B1.2 to B1.4
- [x] B1.2 Bar: `bar-chart/*` for the Bar props in the table (use B0.3)
- [x] B1.3 Line: `line-chart/*` for the Line props in the table
- [x] B1.4 Area: `area-chart/*` for `curve`, `areaFill`, `connectNulls`,
      `stacked="percent"` (and `Chart.Plot` stacking mode prop `stackMode`:
      `"none" | "percent"`)
- [x] B1.5 Pie: `pie-chart/*` for `startAngle`, `endAngle`, labels, `centerContent`,
      `centerLabel`, `separator`
- [x] B1.6 Radar: `radar-chart/*` for the Radar props in the table
- [x] B1.7 Radial: `radial-chart/*` for `innerRadius`, angles, `cornerRadius`,
      `showGrid`, labels, `centerContent`, `centerLabel`, `separator`
- [x] B1.8 Decorative wrapper helper for render functions in
      `charts/chart/components/chart-decorative.tsx` (`g aria-hidden pointer-events=none
      focusable=false`; no `tabIndex` or `role`); used by `renderDot` and
      `renderCategoryLabel`. Do this before B1.3 and B1.6

## 3. Phase 4b: several values per category

- [x] B2.1 Pie `valueKey` as an array and `valueLabels` (uses B0.2)
- [x] B2.2 Radial `valueKey` as an array with `stacked` (uses B0.4)
- [x] B2.3 Docs, docs specs and changeset for both

## 4. Phase 5: config-driven options

- [x] B3.1 `icon` in `ChartConfigEntry`: `charts/chart/chart.types.ts`,
      `charts/chart/components/chart-legend.tsx`, `chart-tooltip.tsx` (`aria-hidden`,
      text label stays). Sequential
- [x] B3.2 `colorByCategory` and `negativePalette` for `bar-chart/*` and
      `charts/chart/components/chart-bar.tsx` (uses B0.5)
- [x] B3.3 Docs, docs specs and changeset

## 5. The 70-variant coverage check

- [x] B4.1 Add `charts/chart/chart.variants-coverage.stories.tsx`: one story per variant of the table in `design.md` (70), each built with Nimbus props
      only. Add each story in the task that makes it possible; stories for
      variants of other changes are added when those changes are done
      Done for this change 2026-11-20: 54 of the 70 stories are in
      `charts/chart/chart.variants-coverage.stories.tsx` and pass. The 16 that still need
      props of `add-chart-reference-and-tooltip` are: area step, area icons, bar
      multiple, bar mixed, pie simple, radar multiple, radar legend, radar icons,
      and the tooltip variants default, formatter, label-custom, label-none,
      indicator-line, indicator-none, icons, advanced
- [x] B4.2 When all three changes are done, check that all 70 stories exist and
      pass, and write the result into `design.md`

## 6. Final checks (once per phase that ships)

- [x] B5.1 Review of the changed files, done by hand on 2026-11-20 (same method as
      the `add-chart-customization` review: a story first for each doubt). Checked:
      the stacked bar radius and highlight with radius in a horizontal chart, the
      Escape-then-ArrowDown path with the key remap, a consumer `onKeyDownCapture`
      on a horizontal chart, an inline `config` with an icon element across
      re-renders (the memo key), default output of Pie and Radial against explicit
      defaults, and the shared tooltip after the `valueKeys`, `labelKey` and
      `valueLabels` additions. No defect found; the stories that came out of the
      check were kept
- [x] B5.2 Run `pnpm test`, `pnpm typecheck:strict`, `pnpm check:package-shape`,
      `pnpm check:bundler-compat`, `pnpm check:bundle-size`
      Results 2026-11-20 (after `pnpm --filter @commercetools/nimbus build`):
      `pnpm test` 314 files and 4176 tests pass; `pnpm lint` has no error (one
      warning in `region.portal.tsx`, a file this change does not touch);
      `typecheck:dev` and `typecheck:strict` pass; `check:package-shape` and
      `check:bundler-compat` pass; `check:bundle-size`: nimbus dist 22211.0 KB,
      +2.3% against the stored baseline 21719.9 KB (it was +1.4% before this
      change, so about +0.9 point comes from it), status ok
- [ ] B5.3 Check that the Chromatic snapshots of existing chart stories are
      unchanged
      Open at archive time (2026-11-30): Chromatic had not run on the PR yet.
- [x] B5.4 Run `pnpm openspec validate add-chart-shape-options --strict`
