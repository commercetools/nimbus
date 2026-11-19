## 1. Phase 0: checks before building

- [ ] 1.1 Compute the contrast of each chart palette solid
      (`var(--nimbus-colors-<palette>-9)`) against `bg` in light and dark mode
      (WCAG 1.4.11, 3:1), and of white text on the solid (4.5:1, for labels
      inside slices). Write the numbers into `design.md`. Nothing computed this
      before; archived `design.md` relies on APCA only
- [ ] 1.2 Test the chart with a screen reader (VoiceOver and one more) for a
      double accessible-name announcement (group with `aria-label` plus the
      Recharts `role="application"`). Write the result into `design.md`. If a
      screen reader is not available, write "not tested"
- [ ] 1.3 Spike: with Recharts 3.10.1 in Storybook, check (a) what a
      `tickFormatter` receives with `stackOffset="expand"`, (b) what `RadialBar`
      draws when a value is above the `PolarAngleAxis` domain, (c) the default
      of `connectNulls` for `Line`, (d) horizontal bars with the Nimbus axis
      parts, (e) a typed generic `<T>` with a fallback to `string` for
      `xAxisKey` and `series` (open decision 1), (f) that `shape` or
      `activeBar` on one bar keeps the keyboard tooltip working, (g) the data
      rules of `colorByCategory`, (h) concentric pie rings from an array
      `valueKey` (config keys, legend rule, announcement), (i) stacked radial
      segments from an array `valueKey` (`RadialBar` `stackId`), (j) a radial
      sweep above 360 degrees (radial `label` uses 470), (k) `separator`
      `"none"`: which palettes touch badly. Write each result into `design.md`
- [ ] 1.4 Confirm the open decisions in `design.md` with the user (9 and 10 for
      the variants; 8 is decided) and update the delta spec and these
      tasks if an answer differs from the recommendation
- [ ] 1.5 Make a coverage check list from the table in `design.md`: one story
      per variant (70). Each story must show the variant with Nimbus
      props only. Keep the list in `chart.playground.variants.stories.tsx` or a
      new file, so a missing variant is easy to see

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
      `showYAxis`, `Chart.YAxis` in a composed chart, `tickCount`, long labels
      (not cut off), light and dark mode
- [ ] 3.2 Implement `Chart.YAxis` (with `tickCount`) and `showYAxis` on
      `BarChart`, `LineChart` and `AreaChart`; add the part to the `Chart`
      namespace with JSDoc
- [ ] 3.3 Extend `chart-text-contrast.spec.ts` so Y axis text has at least 4.5:1
      against `bg` in both modes
- [ ] 3.4 Write failing unit and story tests for `valueFormatter`: tooltip text,
      Y axis labels and live region text are equal; no formatter gives today's
      output
- [ ] 3.5 Implement `valueFormatter` on `ChartBaseProps` and `Chart.Root`, pass it
      through context, and use it in `chart-tooltip.tsx` for both the visible
      text and the announcement
- [ ] 3.6 Implement `categoryFormatter` for X axis labels (test that the first
      and last label are still drawn) and `tooltipLabelFormatter` for the
      tooltip label and the live region text (test that the axis does not
      change)
- [ ] 3.7 Update docs, docs specs (a currency example) and add a changeset
- [ ] 3.8 Run the checks of task 2.7

## 4. Phase 3: events, highlight and default active point

- [ ] 4.1 Define the `ChartDataPoint` type with JSDoc and export it
- [ ] 4.2 Write failing stories: `onActiveDataPointChange` by pointer, by
      ArrowLeft and ArrowRight, and with `undefined` when the tooltip goes away;
      `onDataPointClick` for all six charts; root `onClick` still works
- [ ] 4.3 Implement the callbacks: item-level `onClick` for Bar, Pie and Radial
      (fill `seriesKey`), chart-level handlers for Line, Area and Radar
- [ ] 4.4 Add the `onDataPointClick` documentation text about pointer use and
      another control (open decision 4, option A)
- [ ] 4.5 Write failing stories and implement `highlightedIndex` for Bar, Pie and
      Radial (a second signal besides color; tooltip and keyboard unchanged)
- [ ] 4.6 Write failing stories and implement `defaultActiveIndex` (tooltip open
      and announced at start) and `showTooltipCursor`
- [ ] 4.7 Add docs examples for the interactive variants without chart changes:
      a time-range Select that filters `data` (area), buttons that switch
      `series` (bar and line), and a Select that sets `highlightedIndex` (pie)
- [ ] 4.8 Update docs and docs specs, add a changeset, run the checks of task 2.7

## 5. Phase 4: shape and label options

- [ ] 5.1 Bar: stories first, then `orientation`, `barSize`, `barGap`,
      `barRadius` (outer ends only for stacked bars), `showValueLabels`,
      `showCategoryLabels` (use the result of task 1.3 (d))
- [ ] 5.2 Line: stories first, then `curve` (`monotone`, `linear`, `step` only),
      `showDots`, `dotSize`, `renderDot`, `connectNulls`, `showValueLabels`,
      `showCategoryLabels` (labels need room at the top)
- [ ] 5.3 Area: stories first, then `curve`, `fill` (`gradient` or `solid`),
      `connectNulls`, and `stacked="percent"` with the stacking mode prop on
      `Chart.Plot`
- [ ] 5.4 Pie: stories first, then `startAngle`, `endAngle`, `showLabels`,
      `labelContent`, `labelPosition`, `showLabelLines`, `centerContent`,
      `separator` (label contrast from task 1.1)
- [ ] 5.5 Radar: stories first, then the radius axis option, `showDots`,
      `dotSize`, `fillOpacity`, `gridShape`, `showRadialLines`, `gridFill`,
      `gridRadii`, `renderCategoryLabel`
- [ ] 5.6 Radial: stories first, then `innerRadius`, `startAngle`, `endAngle`
      (sweep rule from task 1.3 (j)), `cornerRadius`, `showGrid`, `showLabels`,
      `labelContent`, `centerContent`, `separator`
- [ ] 5.7 Pie and Radial with several values: stories first, then `valueKey` as
      an array (concentric pie rings, stacked radial segments) and
      `valueLabels` (rules from task 1.3 (h) and (i))
- [ ] 5.8 For each chart: check that stories without the new props still pass
      unchanged, update docs and docs specs, add a changeset, run the checks of
      task 2.7

## 6. Phase 5: config-driven options

- [ ] 6.1 Write failing stories and implement `icon` in `ChartConfigEntry`:
      legend and tooltip show it next to the text label, `aria-hidden`
- [ ] 6.2 Write failing stories and implement `colorByCategory` on `BarChart` and
      `Chart.Bar` (rules from task 1.3 (g)); the legend lists the categories
- [ ] 6.3 Write failing stories and implement `negativePalette`
- [ ] 6.4 Update docs and docs specs, add a changeset, run the checks of task 2.7

## 7. Phase 6: reference marks, layout, tooltip

- [ ] 7.1 Write failing stories and implement `Chart.ReferenceLine` and
      `Chart.ReferenceArea` with a required `label`
- [ ] 7.2 Implement `margin` on `Chart.Plot` (merged over the 12 px sides) and
      `legendPosition` on all charts
- [ ] 7.3 Implement `vertical` and `horizontal` on `Chart.Grid`, and
      `showAxisLine` and `showTickLine` on the axis parts (open decision 3,
      option A). Keep `interval="preserveStartEnd"` fixed
- [ ] 7.4 Implement custom tooltip content with a Nimbus payload; test that the
      live region text and `aria-hidden` stay as before
- [ ] 7.5 Implement `tooltipIndicator` (`swatch`, `line`, `dashed`, `none`) and
      `showTooltipLabel`; test that the live region text does not change
- [ ] 7.6 Update docs and docs specs, add a changeset, run the checks of task 2.7

## 8. Phase 7: series colors (own change if the user decides so)

- [ ] 8.1 Decide with the user if this phase stays here or moves to its own
      change (open decision 6)
- [ ] 8.2 Needs task 1.1 first. Design a `color` field in `ChartConfigEntry`
      (`chart.types.ts:37-49`) and how a custom color adapts to light and dark
      mode (archived `design.md:304`); write the design into `design.md`

## 9. Open question: tooltip dismiss

- [ ] 9.1 Decide with the user whether Escape should dismiss the tooltip. Today
      Enter toggles it and there is no Escape handler
      (`recharts/es6/state/keyboardEventsMiddleware.js:41,52`). If yes, add a
      requirement and a story

## 10. Final checks (after each phase that ships)

- [ ] 10.1 Run the `nimbus-reviewer` on the changed files and fix findings
- [ ] 10.2 Run `pnpm test`, `pnpm typecheck:strict`, `pnpm check:package-shape`,
      `pnpm check:bundler-compat` and `pnpm check:bundle-size`
- [ ] 10.3 Check the Chromatic snapshots of existing chart stories are unchanged
      (`docs/chromatic-visual-testing.md`)
- [ ] 10.4 Check docs and tooling that name the chart parts or props (skills,
      commands, `docs/`), as required by CLAUDE.md "Keep docs and tooling in
      sync"
- [ ] 10.5 Run `pnpm openspec validate add-chart-customization --strict`
- [ ] 10.6 After the last phase, check that all 70 variant stories of task 1.5
      exist and pass, and write the result into `design.md`
