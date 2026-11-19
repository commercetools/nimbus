## 1. Phase 0: checks before building

- [ ] 1.1 Compute the contrast of each chart palette solid
      (`var(--nimbus-colors-<palette>-9)`) against `bg` in light and dark mode
      (WCAG 1.4.11, 3:1). Write the numbers into `design.md`. Nothing computed
      this before; archived `design.md` relies on APCA only
- [ ] 1.2 Test the chart with a screen reader (VoiceOver and one more) for a
      double accessible-name announcement (group with `aria-label` plus the
      Recharts `role="application"`). Write the result into `design.md`. If a
      screen reader is not available, write "not tested"
- [ ] 1.3 Spike: with Recharts 3.10.1 in Storybook, check (a) what a
      `tickFormatter` receives with `stackOffset="expand"`, (b) what `RadialBar`
      draws when a value is above the `PolarAngleAxis` domain, (c) the default
      of `connectNulls` for `Line`, (d) horizontal bars with the Nimbus axis
      parts, (e) a typed generic `<T>` with a fallback to `string` for
      `xAxisKey` and `series` (open decision 1). Write each result into
      `design.md`
- [ ] 1.4 Confirm the open decisions in `design.md` with the user and update
      the delta spec and these tasks if an answer differs from the
      recommendation

## 2. Phase 1: donut pie and radial fixed maximum

- [ ] 2.1 Write failing stories: `PieChart` with `innerRadius` (hole drawn, 2 px
      `bg` stroke, legend, tooltip, keyboard) and without it (output as before)
- [ ] 2.2 Implement `innerRadius` on `PieChart` and update its types with JSDoc
      and `@experimental`
- [ ] 2.3 Write failing stories: `RadialChart` with `maxValue={100}` and a value
      of 25 (quarter ring), a value above `maxValue` (rule from task 1.3), and
      without `maxValue` (largest value is a full circle)
- [ ] 2.4 Implement `maxValue` on `RadialChart` (the domain of the angle axis)
- [ ] 2.5 Update designer and developer docs and `*.docs.spec.tsx` for both
      charts (a donut example and a progress ring example)
- [ ] 2.6 Add a changeset (`docs/changeset-conventions.md`), say the props are
      experimental
- [ ] 2.7 Run `pnpm lint`, `pnpm --filter @commercetools/nimbus typecheck:dev`,
      `pnpm test`, `pnpm check:bundle-size`

## 3. Phase 2: Y axis and value formatting

- [ ] 3.1 Write failing stories: Y axis off by default (output as before),
      `showYAxis`, `Chart.YAxis` in a composed chart, long labels (not cut off),
      light and dark mode
- [ ] 3.2 Implement `Chart.YAxis` and `showYAxis` on `BarChart`, `LineChart` and
      `AreaChart`; add the part to the `Chart` namespace with JSDoc
- [ ] 3.3 Extend `chart-text-contrast.spec.ts` so Y axis text has at least 4.5:1
      against `bg` in both modes
- [ ] 3.4 Write failing unit and story tests for `valueFormatter`: tooltip text,
      Y axis labels and live region text are equal; no formatter gives today's
      output
- [ ] 3.5 Implement `valueFormatter` on `ChartBaseProps` and `Chart.Root`, pass it
      through context, and use it in `chart-tooltip.tsx` for both the visible
      text and the announcement
- [ ] 3.6 Implement `categoryFormatter` for X axis labels and the tooltip label;
      test that the first and last label are still drawn
- [ ] 3.7 Update docs, docs specs (a currency example) and add a changeset
- [ ] 3.8 Run the checks of task 2.7

## 4. Phase 3: event callbacks

- [ ] 4.1 Define the `ChartDataPoint` type with JSDoc and export it
- [ ] 4.2 Write failing stories: `onActiveDataPointChange` by pointer, by
      ArrowLeft and ArrowRight, and with `undefined` when the tooltip goes away;
      `onDataPointClick` for all six charts; root `onClick` still works
- [ ] 4.3 Implement the callbacks: item-level `onClick` for Bar, Pie and Radial
      (fill `seriesKey`), chart-level handlers for Line, Area and Radar
- [ ] 4.4 Add the `onDataPointClick` documentation text about pointer use and
      another control (open decision 4, option A)
- [ ] 4.5 Update docs and docs specs, add a changeset, run the checks of task 2.7

## 5. Phase 4: shape options

- [ ] 5.1 Bar: stories first, then `orientation`, `barSize`, `barGap`,
      `barRadius`, `showValueLabels` (use the result of task 1.3 (d))
- [ ] 5.2 Line: stories first, then `curve` (`monotone`, `linear`, `step` only),
      `showDots`, `connectNulls`
- [ ] 5.3 Area: stories first, then `curve`, `connectNulls`, and
      `stacked="percent"` with the stacking mode prop on `Chart.Plot`
- [ ] 5.4 Pie: stories first, then `startAngle`, `endAngle`, `showLabels`,
      `centerContent`
- [ ] 5.5 Radar: stories first, then the radius axis option, `showDots`,
      `fillOpacity`, `gridShape`
- [ ] 5.6 Radial: stories first, then `innerRadius`, `startAngle`, `endAngle`
- [ ] 5.7 For each chart: check that stories without the new props still pass
      unchanged, update docs and docs specs, add a changeset, run the checks of
      task 2.7

## 6. Phase 5: reference marks, layout, tooltip content

- [ ] 6.1 Write failing stories and implement `Chart.ReferenceLine` and
      `Chart.ReferenceArea` with a required `label`
- [ ] 6.2 Implement `margin` on `Chart.Plot` (merged over the 12 px sides) and
      `legendPosition` on all charts
- [ ] 6.3 Implement `vertical` and `horizontal` on `Chart.Grid`, and
      `showAxisLine` and `showTickLine` on the axis parts (open decision 3,
      option A). Keep `interval="preserveStartEnd"` fixed
- [ ] 6.4 Implement custom tooltip content with a Nimbus payload; test that the
      live region text and `aria-hidden` stay as before
- [ ] 6.5 Update docs and docs specs, add a changeset, run the checks of task 2.7

## 7. Phase 6: series colors (own change if the user decides so)

- [ ] 7.1 Decide with the user if this phase stays here or moves to its own
      change (open decision 6)
- [ ] 7.2 Needs task 1.1 first. Design a `color` field in `ChartConfigEntry`
      (`chart.types.ts:37-49`) and how a custom color adapts to light and dark
      mode (archived `design.md:304`); write the design into `design.md`

## 8. Open question: tooltip dismiss

- [ ] 8.1 Decide with the user whether Escape should dismiss the tooltip. Today
      Enter toggles it and there is no Escape handler
      (`recharts/es6/state/keyboardEventsMiddleware.js:41,52`). If yes, add a
      requirement and a story

## 9. Final checks (after each phase that ships)

- [ ] 9.1 Run the `nimbus-reviewer` on the changed files and fix findings
- [ ] 9.2 Run `pnpm test`, `pnpm typecheck:strict`, `pnpm check:package-shape`,
      `pnpm check:bundler-compat` and `pnpm check:bundle-size`
- [ ] 9.3 Check the Chromatic snapshots of existing chart stories are unchanged
      (`docs/chromatic-visual-testing.md`)
- [ ] 9.4 Check docs and tooling that name the chart parts or props (skills,
      commands, `docs/`), as required by CLAUDE.md "Keep docs and tooling in
      sync"
- [ ] 9.5 Run `pnpm openspec validate add-chart-customization --strict`
