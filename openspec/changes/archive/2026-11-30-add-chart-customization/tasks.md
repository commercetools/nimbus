## 0. How to use this file (read before any task)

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

All props are optional. "All charts" means the six charts
and `Chart.Root` (shared props go into `ChartBaseProps`).

| Prop | On | Type | Default | Mapping | Spec requirement |
| --- | --- | --- | --- | --- | --- |
| `innerRadius` | `PieChart` | `number` (0 to 95, percent of the outer radius) | `0` | `Pie innerRadius` as `` `${n}%` `` | Donut Pie |
| `maxValue` | `RadialChart` | `number` (greater than 0) | not set | `PolarAngleAxis domain [0, maxValue]`; plot `min(value, maxValue)` | Radial Fixed Maximum |
| `showYAxis` | `BarChart`, `LineChart`, `AreaChart` | `boolean` | `false` | renders `Chart.YAxis` | Chart Y Axis |
| `Chart.YAxis` `tickCount` | part | `number` | not set | `YAxis tickCount` | Chart Y Axis |
| `valueFormatter` | all charts | `(value: number) => string` | not set | tooltip, Y ticks, labels, live region | Chart Value Formatting |
| `categoryFormatter` | Bar, Line, Area, Radar, `Chart.Root` | `(value: string) => string` | not set | `XAxis` or `PolarAngleAxis tickFormatter` | Chart Value Formatting |
| `tooltipLabelFormatter` | Bar, Line, Area, Radar, `Chart.Root` | `(label: string) => string` | not set | tooltip label and live region text | Chart Value Formatting |
| `onActiveDataPointChange` | all charts | `(point: ChartDataPoint \| undefined) => void` | not set | chart-level mouse and keyboard state | Chart Data Point Events |
| `onDataPointClick` | all charts | `(point: ChartDataPoint) => void` | not set | Bar, Pie, Radial: item `onClick`; Line, Area, Radar: chart `onClick` and `activeIndex`; Space key | Chart Data Point Events |
| `highlightedIndex` | Bar, Pie, Radial | `number` | not set | `Cell` or `shape` | Highlight and Default Active Point |
| `defaultActiveIndex` | all charts | `number` | not set | `Tooltip defaultIndex` | Highlight and Default Active Point |

`ChartDataPoint<TDatum extends object = object> = { index: number; datum: TDatum; seriesKey?: string }`.
`series` becomes `readonly string[]`; `xAxisKey` stays `string`.

## 1. Phase 0: checks before building (spikes and baseline)

- [x] A0.1 Baseline: in this worktree run `pnpm test packages/nimbus/src/components/chart`
      and the six chart story files, and write the pass counts into a comment on
      the first pull request. If anything fails before changes, stop.
      Result (2026-11-20, `pnpm test:dev`, all seven chart folders): 23 files,
      220 tests, all passed. Needs `pnpm build:tokens` first in a fresh worktree
      (without it the Storybook tests fail on `@commercetools/nimbus-tokens`)
- [x] A0.2 Confirm how MCP data is produced (`packages/nimbus-mcp`): is chart data
      generated from the docs build? Write the answer into `design.md`.
      Answer: generated from the docs build, nothing to edit (see `design.md`, "Spike results")
- [ ] A0.3 Screen reader test (needs a human with VoiceOver and one more reader):
      is the chart name announced twice (group with `aria-label` plus the Recharts
      `role="application"`)? Write the result into `design.md`; "not tested" is
      an allowed result
      Open at archive time (2026-11-30): this needs a human with VoiceOver and was not tested.
- [x] A0.4 Spike Space handler: can a Nimbus child component read the active data
      point index with the read-only Recharts hooks (`useActiveTooltipDataPoints`,
      `useIsTooltipActive`, `recharts/es6/index.js:70`) and handle `keydown` for
      Space on the chart root? Write the result into `design.md`
- [x] A0.5 Spike Escape: can the tooltip be hidden from Nimbus code (for example
      with the `active` prop)? Write the result. If not feasible, record that
      Escape is not shipped
- [x] A0.6 Confirm the open decisions with the user. Done 2026-11-19: all confirmed (see
      the `design.md` section "Decisions made after the reviewer round")

## 2. Phase 1: donut pie and radial fixed maximum

- [x] A1.1 Failing stories in `charts/pie-chart/pie-chart.stories.tsx`: with `innerRadius`
      (hole drawn, 2 px `bg` stroke, legend, tooltip, keyboard) and without it
      (output as before). Files: that file only
- [x] A1.2 Implement `innerRadius`: `charts/pie-chart/pie-chart.types.ts` (JSDoc), `charts/pie-chart/pie-chart.tsx` (`Pie innerRadius`)
- [x] A1.3 Failing stories in `charts/radial-chart/radial-chart.stories.tsx`:
      `maxValue={100}` with value 25 (quarter ring), value 150 (full ring, tooltip
      shows 150), no `maxValue` (largest value is a full circle)
- [x] A1.4 Implement `maxValue`: `charts/radial-chart/radial-chart.types.ts`,
      `charts/radial-chart/radial-chart.tsx` (domain `[0, maxValue]`, plot
      `min(value, maxValue)`; the tooltip reads the real row)
- [x] A1.5 Docs for both charts: `.mdx`, `.dev.mdx`, `.docs.spec.tsx` (a donut
      example and a progress ring example)
- [x] A1.6 Changeset `.changeset/chart-donut-and-radial-max.md`
- [x] A1.7 Run the checks of the checklist (item 10) including `pnpm check:bundle-size`.
      Result (2026-11-20, after a full build): nimbus dist 21968.1 KB, +1.1% against
      the stored baseline 21719.9 KB, status ok. The baseline comes from a comment
      chain, not from this branch's start, so I don't know how much of the +248 KB
      is from this phase

## 3. Phase 2: Y axis and value formatting

- [x] A2.1 Failing stories (`charts/chart/chart-composition.stories.tsx` and the three
      cartesian chart story files): Y axis off by default (output as before),
      `showYAxis`, `Chart.YAxis` in a composed chart, `tickCount`, long labels
      (checked by eye or Chromatic, not jsdom), light and dark mode
- [x] A2.2 New `charts/chart/components/chart-y-axis.tsx` (`Chart.YAxis`, `tickCount`),
      export in `charts/chart/components/index.ts` and `charts/chart/chart.tsx` with JSDoc
- [x] A2.3 Wire `showYAxis` in `bar-chart`, `line-chart`, `area-chart` (types and
      component each; these three can run in parallel)
- [x] A2.4 Extend `charts/chart/utils/chart-text-contrast.spec.ts` for Y axis text (4.5:1
      against `bg`, both modes).
      Done without a new token test: the existing spec already checks `fg.subtle`
      (4.5:1, both modes), and the Y axis uses the same recipe selector. The
      stories `WithYAxis` check that Y labels have the same fill as X labels
      and that none is cut off at the left edge. Long labels and dark mode were
      not checked by eye
- [x] A2.5 Failing tests for `valueFormatter` (done as stories only: the shared
      function is inside `ChartTooltip`, so no separate unit test; stories that check tooltip text, Y axis labels and live region text are
      equal)
- [x] A2.6 Implement `valueFormatter`, `categoryFormatter`, `tooltipLabelFormatter`
      in `charts/chart/chart.types.ts` (`ChartBaseProps`), `charts/chart/chart.context.tsx`,
      `charts/chart/chart-container.tsx`, `charts/chart/components/chart-tooltip.tsx` (one
      function builds the visible text and the live region text, lines 66-73),
      and the X axis and angle axis parts. Sequential, same files
- [x] A2.7 Docs and docs specs (a currency example; a date example for
      `tooltipLabelFormatter`), changeset, checks
      Result (2026-11-20): all chart folders pass (23 files, 248 tests), lint and
      `typecheck:dev` clean. Bundle size nimbus dist 21983.8 KB (+15.7 KB against
      the end of Phase 1: 21968.1 KB; +1.2% against the stored baseline). The docs
      specs do not check drawn Y labels (JSDOM has no layout); the stories do

## 4. Phase 3: events, highlight and default active point

- [x] A3.1 Add and export `ChartDataPoint` in `charts/chart/chart.types.ts`
- [x] A3.2 Failing stories: `onActiveDataPointChange` by pointer, by ArrowLeft and
      ArrowRight, and with `undefined` on pointer leave, focus leave and Enter;
      `onDataPointClick` by pointer for all six charts; by Space; Enter still
      toggles; root `onClick` still works; `preventDefault` only with the callback
- [x] A3.3 Implement the shared handler in `charts/chart/chart-container.tsx` and the
      context (uses the result of A0.4)
- [x] A3.4 One task per chart: wire item-level or chart-level click and the
      active point in `bar-chart`, `pie-chart`, `radial-chart` (item `onClick`,
      `seriesKey`), then `line-chart`, `area-chart`, `radar-chart` (chart-level)
- [x] A3.5 Failing stories and implement `highlightedIndex` for Bar, Pie, Radial
      (larger slice or dashed outline plus 0.8 opacity; tooltip and keyboard
      unchanged; shapes set no string `fill`)
- [x] A3.6 Failing stories and implement `defaultActiveIndex` (tooltip open and
      announced at start)
- [x] A3.7 Docs examples with no chart change: a time-range Select that filters
      `data` (area), buttons that switch `series` (bar and line), a Select that sets
      `highlightedIndex` (pie). In each chart's `.dev.mdx` and `.docs.spec.tsx`
- [x] A3.8 If A0.5 says Escape is feasible: add the requirement and story and
      implement it; otherwise write "Escape not shipped" into `design.md`.
      Done: Escape ships (story `EscapeClosesTooltip` in `bar-chart`). Enter also ends
      the Escape state, so Escape then Enter toggles Recharts' own state and may
      leave the tooltip closed until the next arrow key or pointer move. The
      spec scenario "Escape closes the tooltip" is added
- [x] A3.9 Docs, changeset, checks
      Result (2026-11-20): all chart folders pass (23 files, 275 tests), lint and
      `typecheck:dev` clean. Bundle size nimbus dist 22025.1 KB (+41.3 KB against the
      end of Phase 2: 21983.8 KB; +1.4% against the stored baseline). Not done: the
      human screen reader test (A0.3), a look at the docs pages and live examples in
      a browser, and the `nimbus-reviewer` review

## 5. Final checks (once per phase that ships)

- [x] A4.1 Run the `nimbus-reviewer` on the changed files and fix findings
      Done 2026-11-20 (one review, Sonnet). 13 findings, each checked against the code:
      - Fixed after a failing story: 1 (Enter after Escape needed two presses), 5 (a
        held Space clicked on every key repeat), 7 (Escape did nothing when the focus
        was outside the chart; it is now handled on the document, WCAG 1.4.13), 2
        (`tooltipLabelFormatter` was accepted on Pie and Radial where it cannot work;
        now only Bar, Line, Area, Radar and `Chart.Root`), 4 (changeset text), 9 (ref
        written during render, stale `datum` when `data` changed), 11 (`seriesKey`
        JSDoc), 13 (leaked story listeners).
      - Not reproduced: 3 (callbacks with `showTooltip={false}` work; story
        `CallbacksWorkWithoutTooltip` added as a test).
      - Accepted, no change: 12 (`highlightedIndex` also on `Chart.Bar`; needed so
        `BarChart` can pass it down and useful for composed charts), 10 (rows that
        share one object reference get the first index; unlikely), 6 (the docs already
        say a click must not be the only way to an action).
      - Resolved 2026-11-26 (user decision): 8. Escape closes the tooltip only while the
        chart has focus and a tooltip is shown, and the event stops there, so a dialog
        stays open (story `EscapeInDialogClosesTooltipFirst`). A tooltip opened by the
        pointer alone does not close on Escape.
      - Open, not verified: the pie `HighlightedIndex` story compares radii while
        Recharts may still animate (animation is off in the stories; no flake seen in
        repeated runs)
- [x] A4.2 Run `pnpm test`, `pnpm typecheck:strict`, `pnpm check:package-shape`,
      `pnpm check:bundler-compat`, `pnpm check:bundle-size`
      Result (2026-11-20): `pnpm test` 311 files, 3956 tests, all passed (against the
      built bundle); `typecheck:strict`, `check:package-shape` (after building
      `design-token-ts-plugin` and `nimbus-mcp`, see `design.md`), `check:bundler-compat`
      passed; `check:bundle-size` ok (nimbus dist 22025.1 KB, +1.4% against the stored
      baseline)
- [ ] A4.3 Check the Chromatic snapshots of existing chart stories are unchanged
      (`docs/chromatic-visual-testing.md`)
      Open at archive time (2026-11-30): Chromatic had not run on the PR yet.
- [x] A4.4 Run `pnpm openspec validate add-chart-customization --strict`
