---
"@commercetools/nimbus": patch
---

`Separator`: horizontal separators no longer have an explicit `role="separator"`
attribute. They render a native `<hr>`, which already has that role, so screen
readers announce them the same way. Tests or CSS that select
`[role="separator"]` on a horizontal separator should select `hr` or use
`getByRole("separator")` instead. Vertical separators are unchanged.

Update runtime dependencies: `react-aria` 3.53.1 → 3.54.0,
`react-aria-components` 1.22.1 → 1.23.0, `react-stately` 3.51.0 → 3.52.0 and the
bundled `dompurify` 3.5.0 → 3.5.1. See the
[React Aria 1.23.0 release notes](https://react-aria.adobe.com/releases/v1-23-0)
if a component behaves differently after upgrading.
