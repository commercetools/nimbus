---
"@commercetools/nimbus": patch
---

Update React Aria: `react-aria` 3.53.1 → 3.54.0, `react-aria-components` 1.22.1
→ 1.23.0 and `react-stately` 3.51.0 → 3.52.0. These are exact-version
dependencies, so an app that also installs React Aria itself can end up with two
copies unless it uses the same versions.

Behavior changes from this React Aria release
([release notes](https://react-aria.adobe.com/releases/v1-23-0)) that can show
in Nimbus components:

- `Separator`: horizontal separators no longer have an explicit
  `role="separator"` attribute. They render a native `<hr>`, which already has
  that role. Vertical separators still render `<div role="separator">`. Tests or
  CSS that match `[role="separator"]` on a horizontal separator need to match
  `hr` or use `getByRole("separator")` instead.
- `ComboBox`: with `isReadOnly`, leaving the field no longer commits the typed
  value. `Escape` closes the popover and the browser default is prevented.
- List-based components: typing the same letter again moves through the matching
  options and wraps at the end.
- `NumberInput`: the sign is formatted with the native `Intl.NumberFormat`
  `signDisplay` option.
- `DatePicker`, `DateRangePicker`: the arrow keys no longer trigger the browser
  default when moving between segments.
- `Toolbar`: clicking a button keeps focus on that button.
- Nested `Form`s no longer inherit props from the parent `Form`.

The `dompurify` copy bundled for `InlineSvg` is updated 3.5.0 → 3.5.1. The fixes
in that release are for DOM-node and whole-document input, which `InlineSvg`
does not use.
