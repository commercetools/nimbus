# Charts

The chart components are one family. They share a foundation, so a change in one
place can change all of them.

| Folder                                        | What it is                                                                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `chart/`                                      | The shared foundation and the `Chart` composition parts (`Chart.Root`, `Chart.Plot`, `Chart.Bar`, ...). Every other folder depends on this. |
| `bar-chart/`, `line-chart/`, `area-chart/`    | Cartesian charts. They are built from the same parts that `Chart` exposes.                                                                  |
| `pie-chart/`, `radar-chart/`, `radial-chart/` | Polar charts. They use the same container, context and tooltip, but they cannot be composed.                                                |

## What `chart/` holds

- `chart-container.tsx` and `chart.context.tsx`: the root of every chart, the
  active data point, and the live region that announces it.
- `components/`: the parts (grid, axes, tooltip, legend, bars, lines, areas,
  reference marks).
- `chart.recipe.ts`, `chart.slots.tsx` and `chart.palettes.ts`: styling and the
  series colors.
- `chart.types.ts`: the shared types. `ChartBaseProps` has the props that every
  chart accepts.
- `chart.i18n.ts`: the texts that are translated (the empty state).
- `utils/` and `hooks/`: helpers that more than one chart uses.

## When you change a chart

- Check whether the change belongs in `chart/`. A prop that several charts
  accept goes into `ChartBaseProps`, not into each chart.
- A change in `chart/` affects all seven folders. Run all chart stories:
  `pnpm test:storybook:dev packages/nimbus/src/components/charts`.
- Consumers never import from `recharts`. Wrap what you need in `chart/`.
- The charts are in Beta (see ADR 0003). The main export of each chart and
  `Chart` carries `@beta`. Single props carry no lifecycle tag.
- The specification is in `openspec/specs/nimbus-charts/`.
- Storybook shows the family under `Components/Charts`, and the docs app shows
  it in the "Charts" category.
