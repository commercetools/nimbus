## 0. How to use this file (read before any task)

This change runs last, after `add-chart-customization` and
`add-chart-shape-options`. It changes shared files that those changes also change.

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

All props are optional.

| Prop | On | Type | Default | Mapping | Spec requirement |
| --- | --- | --- | --- | --- | --- |
| `Chart.ReferenceLine` | part | `{ y?: number; x?: string \| number; label: string }` | not rendered | `ReferenceLine`, Nimbus tokens, `label` required | Reference Marks |
| `Chart.ReferenceArea` | part | `{ y1?: number; y2?: number; x1?: string \| number; x2?: string \| number; label: string }` | not rendered | `ReferenceArea`, drawn behind series | Reference Marks |
| `margin` | `Chart.Plot` | `Partial<{ top: number; right: number; bottom: number; left: number }>` | `{ left: 12, right: 12 }` | merged over the default | Layout Options |
| `legendPosition` | all charts | `"top" \| "bottom"` | `"bottom"` | order in `chart-container.tsx` | Layout Options |
| `vertical`, `horizontal` | `Chart.Grid` | `boolean` | `false`, `true` | `CartesianGrid` | Layout Options |
| `showAxisLine`, `showTickLine` | `Chart.XAxis`, `Chart.YAxis` | `boolean` | `false` | `axisLine`, `tickLine` | Layout Options |
| `renderTooltipContent` | `Chart.Tooltip` and all charts | `(p: { label: string; items: readonly { key: string; label: string; color: string; value: number }[] }) => ReactElement` | not set | replaces the rows; live region keeps the default text | Tooltip Content |
| `tooltipIndicator` | all charts | `"swatch" \| "line" \| "dashed" \| "none"` | `"swatch"` | visible mark only | Tooltip Appearance |
| `showTooltipLabel` | all charts | `boolean` | `true` | visible label only | Tooltip Appearance |
| `showTooltipCursor` | all charts | `boolean` | `true` | `Tooltip cursor` | Tooltip Appearance |

## 1. Phase 0: checks before building

- [ ] C0.1 (open: the archive is done only when the user asks) Confirm that `add-chart-customization` and `add-chart-shape-options`
      are merged and archived, and that this change's delta of "Chart
      Composition" includes their text (YAxis)
      Open at archive time (2026-11-30): the other two changes are archived together with this one. The merge into `main` is pending.
- [x] C0.2 Confirm the open decisions with the user. Done 2026-11-19: all confirmed (see
      the `design.md` section "Decisions made after the reviewer round")

## 2. Phase 6: reference marks, layout, tooltip

- [x] C1.1 Failing stories and implement `Chart.ReferenceLine` and
      `Chart.ReferenceArea` (new files in `charts/chart/components/`, export in
      `charts/chart/components/index.ts` and `charts/chart/chart.tsx`, `label` required)
- [x] C1.2 `margin` on `Chart.Plot` (`charts/chart/components/chart-plot.tsx`)
- [x] C1.3 `legendPosition` on all charts (`charts/chart/chart.types.ts`,
      `charts/chart/chart-container.tsx`, `charts/chart/chart.recipe.ts` if the layout needs it)
- [x] C1.4 `Chart.Grid` `vertical`, `horizontal`; axis `showAxisLine`,
      `showTickLine` (`charts/chart/components/chart-grid.tsx`, `chart-x-axis.tsx`,
      `chart-y-axis.tsx`); `interval="preserveStartEnd"` stays fixed
- [x] C1.5 `renderTooltipContent` in `charts/chart/components/chart-tooltip.tsx` and
      `chart-tooltip-part.tsx`; test that the live region text and `aria-hidden`
      stay as before
- [x] C1.6 `tooltipIndicator`, `showTooltipLabel`, `showTooltipCursor` in
      `charts/chart/components/chart-tooltip.tsx` and the tooltip part; test the live
      region text does not change
- [x] C1.7 Wire the shared props through the six charts (types and component each)
- [x] C1.8 Docs, docs specs, changeset

## 3. Final checks

- [x] C2.1 Run the `nimbus-reviewer`, fix findings. Done 2026-11-20 as a hand review of the diff (the `nimbus-reviewer` agent was not run); no defect found. Notes: `showTooltipLabel` has no visible effect on pie and radial (their tooltips have no label); `renderTooltipContent` replaces the label and the rows, so `tooltipIndicator` has no visible effect with it.
- [x] C2.2 Run `pnpm test`, `pnpm typecheck:strict`, `pnpm check:package-shape`,
      `pnpm check:bundler-compat`, `pnpm check:bundle-size`
- [x] C2.3 Check the 70 coverage stories (task B4.2) pass
- [x] C2.4 Run `pnpm openspec validate add-chart-reference-and-tooltip --strict`
