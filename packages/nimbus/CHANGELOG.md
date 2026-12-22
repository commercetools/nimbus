# @commercetools/nimbus

## 3.10.2

### Patch Changes

- [#2272](https://github.com/commercetools/nimbus/pull/2272)
  [`cd8c67c`](https://github.com/commercetools/nimbus/commit/cd8c67c2406136ae900260c02995f6605a7e4d62)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Include the MIT LICENSE
  file in published packages.

## 3.10.1

### Patch Changes

- [#2266](https://github.com/commercetools/nimbus/pull/2266)
  [`fe49532`](https://github.com/commercetools/nimbus/commit/fe49532536481e80f16ed59df8f190946ee96cbf)
  Thanks [@nima-ct](https://github.com/nima-ct)! - `MoneyInput`: add the `MRU`
  (Mauritanian ouguiya) and `VES` (Venezuelan bolívar soberano) currencies to
  the supported currencies, so they are valid `CurrencyCode` values and are
  formatted and parsed with 2 fraction digits.

- [#2250](https://github.com/commercetools/nimbus/pull/2250)
  [`6bf26e7`](https://github.com/commercetools/nimbus/commit/6bf26e7131a6dbb4b8148b93acaafa4744826361)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Separator`: horizontal
  separators no longer have an explicit `role="separator"` attribute. They
  render a native `<hr>`, which already has that role, so screen readers
  announce them the same way. Tests or CSS that select `[role="separator"]` on a
  horizontal separator should select `hr` or use `getByRole("separator")`
  instead. Vertical separators are unchanged.

  Update runtime dependencies: `react-aria` 3.53.1 → 3.54.0,
  `react-aria-components` 1.22.1 → 1.23.0, `react-stately` 3.51.0 → 3.52.0 and
  the bundled `dompurify` 3.5.0 → 3.5.1. See the
  [React Aria 1.23.0 release notes](https://react-aria.adobe.com/releases/v1-23-0)
  if a component behaves differently after upgrading.

## 3.10.0

### Minor Changes

- [#2160](https://github.com/commercetools/nimbus/pull/2160)
  [`e77ddbb`](https://github.com/commercetools/nimbus/commit/e77ddbb7d0a66c4fd7263c36d3656db56847278b)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DataTable`: new
  `draggableKeys` prop to choose which rows can be dragged. Without it, every
  row stays draggable.

  - Rows outside the set have no visible drag handle. Screen readers still find
    a disabled drag button labelled "Row cannot be reordered".
  - Rows outside the set stay reachable with the arrow keys, keep `onRowAction`,
    and accept drops.
  - Custom row render functions receive a new `isDragDisabled` field.
  - In development, a warning is logged when `draggableKeys` is used with
    `selectionMode`, with expandable rows, or without `dragAndDropHooks`. The
    first two combinations are not supported.
  - The drag column is padded like the selection column. It is wider than before
    and follows the table `size`.
  - The grab cursor shows on the drag handle only, not on the whole row.
  - In Firefox, header cells follow the height of their content, also when a
    header text wraps onto two lines.
  - In Safari, a row that is highlighted after a drag and drop is cleared when
    the pointer moves. Before, it stayed highlighted until the pointer entered
    and left it.

- [#2169](https://github.com/commercetools/nimbus/pull/2169)
  [`87a6a8c`](https://github.com/commercetools/nimbus/commit/87a6a8c4a35427ff138101ee69b42e685830f794)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DataTable`: new `apiRef`
  prop with `scrollToRow(key, options)` and `getScrollContainer()`. Use it to
  scroll a row into view from your own code. The `ref` prop still points to the
  root element.

  - `align` is `"start"`, `"center"`, `"end"` or `"nearest"` (default). The
    header never covers the row, and the first and last rows stop at the edges.
  - `behavior` is `"auto"` (instant, default) or `"smooth"`. `"smooth"` scrolls
    instantly when the user prefers reduced motion.
  - The Promise resolves `true` when the row is at its final position. It
    resolves `false` for a key that is not a shown row: an unknown key, a row
    hidden by `search`, or a nested child row. It also resolves `false` when the
    row is not in place when the scrolling ends: the user scrolled, the table
    cannot scroll, or the row moved or was removed during a smooth scroll.
  - The Promise rejects with an `AbortError` when a newer call replaces it or
    the table unmounts. Ignore this error in your `catch`.
  - React Aria's focused row is always set. Keyboard focus moves to the row only
    with `focus: true`. A disabled row is scrolled to, but focus does not
    change. When focus is already inside the table, the focused row stays as it
    is unless you pass `focus: true`.
  - New exported types: `DataTableApi` and `DataTableScrollToRowOptions`.

- [#2180](https://github.com/commercetools/nimbus/pull/2180)
  [`69db456`](https://github.com/commercetools/nimbus/commit/69db45614864e30738d283030a804dab3695edbd)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DataTable`: new
  `stickyRows` prop. Rows whose ids are in the `Set` stay visible at the top or
  bottom edge of the table when they are scrolled out of view.

  - Several sticky rows stack in row order, below the header at the top and at
    the bottom edge, without overlap. A row that is pinned and sticky is first
    in the top stack.
  - Sticky rows need `maxHeight`, as the sticky header does. Without it no row
    is sticky, and in development a warning says so. A warning also appears when
    the sticky rows are together taller than half of the visible height.
  - A sticky row has a slight background highlight. A row with a background of
    its own keeps it. Use an opaque color, so rows that scroll under the sticky
    row do not show through. A disabled sticky row keeps an opaque background
    and dims its content.
  - New `isSticky` field in `DataTableRowRenderProps`, for custom row render
    functions.
  - With the keyboard, the focused row is kept clear of the header and of the
    rows that are stuck.
  - `apiRef.scrollToRow` keeps the row clear of the stuck rows. A sticky row
    that is stuck is already in view, so the Promise resolves `true` without
    scrolling.
  - A drag can start from a stuck row. Pointer drops over the stuck rows follow
    React Aria's default.
  - A table with sticky rows draws its row dividers as cell borders
    (`border-collapse: separate`), so a divider moves with a stuck row and the
    rows that scroll under it do not show through. Other tables are not changed.
  - Pass a new `Set` to change the sticky rows. Virtualized tables are not
    covered.

  The sticky header now has a higher stacking level (`z-index` 15, was 14), so
  that it stays above stuck rows.

### Patch Changes

- [#2160](https://github.com/commercetools/nimbus/pull/2160)
  [`e77ddbb`](https://github.com/commercetools/nimbus/commit/e77ddbb7d0a66c4fd7263c36d3656db56847278b)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `createArrayHandlers`:
  `onReorder` now places the moved items at the drop position when the drop
  target is one of the moved items. Before, the items went to the end of the
  list.

- [#2180](https://github.com/commercetools/nimbus/pull/2180)
  [`69db456`](https://github.com/commercetools/nimbus/commit/69db45614864e30738d283030a804dab3695edbd)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DataTable`: in Safari on
  macOS, a table with `maxHeight` now scrolls while a row is dragged near its
  top or bottom edge, as it does in Chrome and Firefox, so a row can be dropped
  at a place that was out of view. Before, the table scrolled down to the end
  and did not scroll back up.

- [#2217](https://github.com/commercetools/nimbus/pull/2217)
  [`dfc3172`](https://github.com/commercetools/nimbus/commit/dfc31726a7ac1b98c2eab61c27381a70117545ac)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Update runtime
  dependencies: `@chakra-ui/react` and `@chakra-ui/cli` 3.37.0 → 3.38.0,
  `react-hotkeys-hook` 5.3.3 → 5.4.0, `is-hotkey` 0.2.0 → 0.2.1 and `remend`
  1.4.0 → 1.5.1. The `@chakra-ui/react` peer dependency range is `^3.38.0` now,
  so consumers should use that version or newer.

## 3.9.0

### Minor Changes

- [#2010](https://github.com/commercetools/nimbus/pull/2010)
  [`9a462d0`](https://github.com/commercetools/nimbus/commit/9a462d04491822ae5e5bf1d0db8156ac5ab9f6bf)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Meter` (Beta): new
  component that shows a measured value within a known range, such as storage
  used or a quota consumed. Use it instead of `ProgressBar` when the value is
  not the progress of a task.

  - Show one measurement with `value`, or several parts of one total with
    `segments`.
  - Set `colorPalette` and `thresholds` to change the fill color as the value
    grows, for example `warning` from 80 and `critical` from 95.
  - Compose `Meter.Label`, `Meter.Value`, `Meter.Track` and `Meter.Legend`. Pass
    children to `Meter.Value` for rich content.

- [#2162](https://github.com/commercetools/nimbus/pull/2162)
  [`f904479`](https://github.com/commercetools/nimbus/commit/f904479b7c00dd6b737ff29ab34f1a9e083496a3)
  Thanks [@ismaelocaramelo](https://github.com/ismaelocaramelo)! - `DefaultPage`
  (Beta): added `collapseHeaderOnScroll` to `DefaultPage.Root`.

  - While the content is scrolled, a pinned header shows a shorter form: the
    subtitle is hidden visually, the back link shows only its icon with a
    tooltip, and the title is smaller. Actions and tabs stay visible. The full
    header returns at the top. Works with the default `layout="constrained"` and
    with `layout="flexible"` plus `stickyHeader`.
  - In browsers that support scroll-driven animations, the header follows the
    scroll position. In other browsers, and when the user prefers reduced
    motion, it changes in one step after scrolling pauses.
  - A title with several lines keeps all of them in the shorter form. To keep it
    on one line, truncate it with style props, for example
    `<DefaultPage.Title truncate>`.
  - `DefaultPage.Header` accepts a function as children. It receives
    `{ isCollapsed }`, so pages can adapt their own header content.
  - `DefaultPage.Root` sets the CSS variable `--default-page-header-height`, for
    sticky offsets and `scroll-margin-top` inside the page. When the header
    follows the scroll position, it is the height of the collapsed header; in
    the one-step change, it is the current header height.
  - In the constrained layout, `DefaultPage.Root` cuts off content that reaches
    out of it at the top or bottom edge while the header follows the scroll
    position. Elements rendered in a portal, such as menus and tooltips, are not
    affected.
  - The back link label is now wrapped in its own element on every page. Nothing
    changes on screen, but snapshot tests of pages with a back link change, and
    `getByText` on the label returns that element instead of the link. Use
    `getByRole("link", { name })` to find the back link.
  - Docs: the back link label is its accessible name. Pass it as children, not
    as `aria-label`.

### Patch Changes

- [#2122](https://github.com/commercetools/nimbus/pull/2122)
  [`000a948`](https://github.com/commercetools/nimbus/commit/000a948930175912402ce8217fc92a594ce7fa16)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Accordion`: Other icons,
  badges and spinners inside `Accordion.Header` now keep their own size and no
  longer rotate when the item opens. Only the chevron is sized and rotated.

  If you added a `& svg` override inside the header to undo the chevron size,
  you can remove it.

- [#2119](https://github.com/commercetools/nimbus/pull/2119)
  [`efa03fc`](https://github.com/commercetools/nimbus/commit/efa03fc1c0ef832e029a57cc0732033221a4ff3f)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DatePicker`: the
  `leadingElement` prop now renders at the start of the input. Before, the prop
  was accepted but nothing was shown.

- [#2151](https://github.com/commercetools/nimbus/pull/2151)
  [`96d6e6d`](https://github.com/commercetools/nimbus/commit/96d6e6dcb5ae44453bfd495dad5c8064f2f91631)
  Thanks [@renovate](https://github.com/apps/renovate)! - Update dependency
  `slate` to `0.123.0 || ^0.126.0 || ^0.147.0`, `slate-history` to `0.144.0`,
  `slate-hyperscript` to `0.115.0 || ^0.127.0 || ^0.138.0`, `slate-react` to
  `0.123.0 || ^0.126.0 || ^0.147.0`, `@fission-ai/openspec` to `1.15.0`,
  `react-router` to `8.5.1`.

- [#2115](https://github.com/commercetools/nimbus/pull/2115)
  [`7ea4545`](https://github.com/commercetools/nimbus/commit/7ea45450228d0588d0281855e60bd1e58ddb76ed)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Pre-release components
  now show their lifecycle state in the editor. `ActivityIndicator`,
  `ChatMessage`, `ChatMessageList`, `FileTrigger`, `ListBox` and `ModalPage`
  (Experimental), and `DefaultPage`, `DropZone`, `FormActionBar`, `Item`,
  `ItemGroup`, `Markdown`, `Popover`, `PublicPageLayout`, `RangeSlider`,
  `Region`, `Slider`, `Splitter`, `Steps` and `Tree` (Beta) carry the
  `@experimental` or `@beta` JSDoc tag in their type definitions.

- [#2123](https://github.com/commercetools/nimbus/pull/2123)
  [`99b3907`](https://github.com/commercetools/nimbus/commit/99b390765d2d72104d44330ed8bbbb487a96d188)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `NimbusProvider`: no
  longer triggers React 19.3's "Encountered a script tag while rendering React
  component" console error when it renders in the browser. Tests that fail on
  `console.error` now pass with React 19.3, including those that render Nimbus
  components wrapped in their own `NimbusProvider`.

  On the server, the theme script is still output as executable JavaScript, so
  server-rendered pages keep setting the correct theme before first paint. A
  non-empty `type` passed in `scriptProps` is still used as given.

  `NimbusProvider`: can now be rendered on the server (for example with
  `renderToString`). Before, it threw "Missing getServerSnapshot" while
  rendering the toast outlet.

- [#2166](https://github.com/commercetools/nimbus/pull/2166)
  [`b88aaa6`](https://github.com/commercetools/nimbus/commit/b88aaa6dec80091fc1d62f3ae82d8ad075de249a)
  Thanks [@misama-ct](https://github.com/misama-ct)! - - `LoadingSpinner`:
  spinners now render at their requested `size` in Safari instead of all
  appearing in the same very large size. Like an icon, a spinner inside a
  `Button` now takes the size the button gives to icons, so it needs no `size`.
  - `LoadingSpinner`: the ring is now drawn on whole pixels at 24px, so it is
    sharper. Its stroke is slightly thicker (3px, was 2.5px at 24px).
  - `LoadingSpinner`: the `ref` is now typed as `SVGSVGElement` (was
    `HTMLDivElement`), because the spinner now renders as an `svg` element.
  - `FormActionBar`, `ConfirmationDialog` and `FormDialog`: the loading spinner
    in the save, delete or confirm button now has the same size as the icons of
    that button (for example 24px in the default button, was 14px).
  - `DataTable`: a table with `isResizable` and `allowsPinning={false}` no
    longer shows a horizontal scrollbar when no column is wider than the table.
    The resize handle of the last column is now as wide as the handles of the
    other columns.

- [#2064](https://github.com/commercetools/nimbus/pull/2064)
  [`2e039aa`](https://github.com/commercetools/nimbus/commit/2e039aa7517ddd1ab91a782380102eddf22c3f69)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `SearchInput`: in an
  empty field, a `trailingElement` now sits at the field's trailing edge, in
  line with the same element in other inputs. Before, the hidden clear button
  kept its place after the `trailingElement` and left a gap. The clear button
  now appears only when the field has a value, after the `trailingElement`. The
  field keeps the same width with or without it. While the field is empty, the
  placeholder can use the clear button's space.

  `SearchInput`: in a field narrower than the width it has when you set none,
  the text, the `trailingElement` and the clear button no longer extend past the
  field's edge. The text area now gets smaller to fit.

- [#2121](https://github.com/commercetools/nimbus/pull/2121)
  [`ba3883d`](https://github.com/commercetools/nimbus/commit/ba3883d0af8d53c5d5db83e8e9eabdf372b414bf)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Select`: The default
  outline variant now has the same dark grey background as `TextInput` and the
  other input components in dark mode. Before, it had a pure black background.

- [#2120](https://github.com/commercetools/nimbus/pull/2120)
  [`b02f8ab`](https://github.com/commercetools/nimbus/commit/b02f8abdef092cd02d2e137052b202368245e33a)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Tabs`: The selected tab
  label in the `line` variant now uses a darker color step, so it has better
  contrast on light `primary` colors. The indicator bar color does not change.
  This matches `TabNav`.

## 3.8.0

### Minor Changes

- [#2088](https://github.com/commercetools/nimbus/pull/2088)
  [`e6daed9`](https://github.com/commercetools/nimbus/commit/e6daed929317ce715553d3aa0fd20ed1be1c708e)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DataTable`: two rows
  with the same `id` now throw an error outside production builds, instead of
  logging a warning. The error names the duplicated `id`. This also applies when
  your tests run, so give every row a unique `id` in test data too. Production
  builds are not affected. An empty or missing row `id` still logs a development
  warning.

  Update React Aria packages: `react-aria` 3.52.1 → 3.53.1,
  `react-aria-components` 1.21.1 → 1.22.1 and `react-stately` 3.50.0 → 3.51.0.

### Patch Changes

- [#2096](https://github.com/commercetools/nimbus/pull/2096)
  [`a4d7673`](https://github.com/commercetools/nimbus/commit/a4d7673536444038accd098563b3430cd997f50c)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Fix webpack builds that
  use `strictExportPresence: true` (such as `mc-scripts` for Merchant Center
  custom applications). Since 3.7.0 they failed with
  `export 'module.exports' (imported as 'i') was not found in 'react'`.

## 3.7.0

### Minor Changes

- [#1971](https://github.com/commercetools/nimbus/pull/1971)
  [`1fda80a`](https://github.com/commercetools/nimbus/commit/1fda80a3a3731ee7eb8daa52439704f8502dbdda)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `ListBox`: new compound
  component for a standalone selection list — `ListBox.Root`, `ListBox.Item`,
  `ListBox.Section` and `ListBox.LoadMore`. Reach for it when a list of options
  should stay visible on the page — filter lists, list pickers, transfer lists,
  command palettes; `Select` still covers dropdown fields and `ComboBox` covers
  type-to-filter fields.

  - Single and multiple selection. Single-select shows the selected row with a
    full-row highlight; multiple-select shows a checkbox on each option.
  - Sections with headers, rich items (leading media, a `label` + `description`
    two-line option, and trailing content), and drag-and-drop reordering via
    React Aria's `dragAndDropHooks`.
  - Full keyboard support and the WAI-ARIA listbox pattern (arrow keys,
    Home/End, type-ahead). Name the list with `aria-label` or `aria-labelledby`.
  - `variant` — `card` (default, a standalone elevated surface) or `plain` (a
    bare list for embedding inside an overlay). Plus a `size` scale (`sm`/`md`).
  - A localized empty state (overridable with `renderEmptyState`) and an in-list
    loading spinner via `ListBox.LoadMore`.

  Experimental. See the
  [ListBox docs](https://nimbus-documentation.vercel.app/components/inputs/list-box)
  for the full prop reference.

- [#2004](https://github.com/commercetools/nimbus/pull/2004)
  [`39ddf88`](https://github.com/commercetools/nimbus/commit/39ddf88cb081c62664168eb7f31154f673c6f979)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Alert`:

  **Action required:** `Alert.Root` now defaults to `role="status"` (polite)
  instead of `role="alert"` (assertive) on every palette except `critical`,
  which keeps `role="alert"`. `role` can now be overridden. Add `role="alert"`
  to any non-critical alert that must interrupt a screen reader. A live region
  only announces content that changes after the region is already on the page,
  so an alert mounted together with its message may not be announced — keep
  `Alert.Root` mounted and change its children, or pass `role="alert"`. See the
  Accessibility tab, "Live-region priming".

  New:

  - `variant="accent-start"` — a neutral card with a 4px status-colored bar on
    the leading edge, close to the treatment `Toast` uses. The card and text
    stay neutral while the bar, the icon and any buttons in `Alert.Actions`
    carry the status color.
  - `colorPalette` accepts every Nimbus palette. `critical`, `warning`,
    `positive`, `info` and `primary` each have their own icon; every other
    palette, `neutral` included, shows the neutral icon. A responsive
    `colorPalette` takes its icon and default `role` from its base value.
  - `Alert.Icon` for a custom icon; `hideIcon` to remove it.
  - `as` on `Alert.Title` and `Alert.Description`.

  Fixed:

  - The icon and dismiss button now line up with the first line of text instead
    of sitting about 2px above it, and both scale with a `fontSize` set on
    `Alert.Root`.
  - `variant` and `size` passed to `Alert.DismissButton` now apply. Before, they
    were ignored and the button always rendered as `ghost` / `2xs`.

  Other visible changes:

  - An alert without `variant` keeps its unstyled, flush look.
  - `variant="flat"` now has the same padding as `outlined` and `accent-start`.
    Omit `variant` if you relied on `flat` sitting flush with its container.
  - `outlined` and `accent-start` draw their outline as an inset shadow instead
    of a border, so the card is 1px roomier inside.
  - Slightly more horizontal padding in every variant, a tighter gap between
    title and description, and buttons inside `Alert.Actions` are now spaced
    apart.

- [#2015](https://github.com/commercetools/nimbus/pull/2015)
  [`6f7e856`](https://github.com/commercetools/nimbus/commit/6f7e856730104a130155c42ff8812f7fdad08637)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DataTable` rows can now
  be activated with the keyboard, and several props that were accepted but
  ignored now work.

  ### `DataTable`
  - **New:** `onRowAction(row)` is called when a user clicks a row or presses
    <kbd>Enter</kbd> on it. <kbd>Space</kbd> still selects the row. Enter also
    expands the row when `allowsExpandColumn={false}`.
  - **Deprecated:** `onRowClick`. Use `onRowAction` instead. `onRowClick` keeps
    working, now also on Enter, and is ignored when `onRowAction` is passed.
  - **Changed:** in a table with selection and `onRowAction` or `onRowClick`,
    Enter now activates the row instead of selecting it. Space and the checkbox
    still select.
  - **Changed:** `onRowAction` used to be called only for clicks on disabled
    rows, as `(row, "click")`. Disabled rows are now never activated, and the
    callback receives only the row.
  - **Fixed:** `renderEmptyState` is shown when the table has no rows, instead
    of the built-in "No Data".
  - **Removed:** the `selectionBehavior` prop. It never had an effect: every
    table already behaved as `"toggle"`, and still does. If you pass it, delete
    it.
  - **Fixed:** a click on a link, a text field or a checkbox label inside a cell
    no longer activates the row. Before, the row was activated too, about 300 ms
    after the click. Enter on these controls also goes to the control only.
  - **Fixed:** a `Checkbox` inside a cell can be checked by clicking its box or
    its label. Before, the click did nothing.
  - **Fixed:** with `nestedKey` and `allowsExpandColumn={false}`, a row without
    nested items no longer shows a pointer cursor, and Enter selects it.
  - **Fixed:** `disabledKeys="all"` disables every row, including the header
    checkbox.
  - **Fixed:** a row with `isDisabled: true` is disabled without `disabledKeys`.
  - **Changed:** disabled rows use the same disabled style as other Nimbus
    components, so they look lighter than before. They no longer highlight on
    hover.
  - **Fixed:** the pin button, the empty state and the nested-items placeholder
    are translated. They show English in other languages until the translations
    arrive.
  - **Fixed:** arrow keys move directly between rows. Before, each collapsed
    expandable row took one extra key press that seemed to do nothing.
  - **Fixed:** when nested content is closed from inside, with the `close`
    callback of `renderNestedContent`, focus returns to the row's expand button,
    or to the row when there is no expand column.
  - **Changed:** the expand column header no longer shows an arrow icon. It
    looked like a button, but only the expand button in each row expands a row.
    If you hid the icon yourself, you can remove that workaround.
  - **Changed:** selected rows use a slightly stronger background, the palette's
    selected step. Rows and their frozen columns change color immediately on
    hover and selection, without a fade.
  - **Fixed:** the pin button is visible when it has keyboard focus. Before, it
    only showed on mouse hover.
  - **Fixed:** the keyboard focus ring of a row, a cell or a column header is
    visible on all four sides. Before, frozen columns, the next row or the table
    edge covered parts of it. Rows scrolled under a sticky header no longer show
    their frozen cells above the header.
  - **Fixed:** when a column is resized wider than the table can show, the table
    scrolls along, so the edge you are dragging stays in view. Before, it moved
    under the pin column or out of view, and its resize handle could no longer
    be reached with the mouse.
  - **Fixed:** the outline around pinned rows is complete. Before, the frozen
    checkbox, expand and pin cells covered parts of it, so its lines stopped
    short of the pin column.
  - **Deprecated:** `nestedKey`. Use `renderNestedContent`, which receives the
    row: `renderNestedContent={(row) => row.children}`.

  ### `DraggableList`
  - **New:** `DraggableList.Item` accepts `removeButtonLabel` to name the remove
    button, for example "Hide column". The default stays "remove item".

- [#1996](https://github.com/commercetools/nimbus/pull/1996)
  [`d61f298`](https://github.com/commercetools/nimbus/commit/d61f298317cf7b4a78d94b5b8e2e877b184aff50)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DataTable` now
  identifies rows and columns only by their `id`. A `key` field, which customer
  groups, categories, channels and stores usually have, is treated as ordinary
  data.

  ### `DataTable`
  - **Fixed:** a row whose `key` equals a column id no longer crashes the table
    with "Cell count must match column count".
  - **Fixed:** `onSelectionChange` reports row ids and `onSortChange` reports
    column ids, so sorting works for columns that have a `key` field.
  - **Fixed:** rows in `disabledKeys` are really disabled: they cannot be
    selected, and keyboard navigation skips them.
  - `selectedKeys`, `defaultSelectedKeys` and `disabledKeys` must hold row ids.
    Stored selections that use business keys no longer match.
  - Row ids must be unique. In development, a duplicate or empty id logs a
    warning that names it.
  - To identify rows by another property, set `id` in the row data. A different
    `id` on `DataTable.Row` in a custom `DataTable.Body` logs a development
    warning.

  ### `createArrayHandlers`
  - When a drag operation matches no item, a development warning explains why.
    For `DataTable` rows, pass `createArrayHandlers(setRows, (row) => row.id)`.

- [#2007](https://github.com/commercetools/nimbus/pull/2007)
  [`5b33a3b`](https://github.com/commercetools/nimbus/commit/5b33a3bf7d7c02f98e2ea9f4736f80038ced45c0)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DataTable`: new `size`
  prop (`sm`, `md`, `lg`) for denser tables. The sizes use the same cell padding
  and text size as `Table`.

  - Tables without `size` keep their cell padding, header height and text size.
    (Rows are slightly shorter in every table because of the cell alignment fix
    that ships with this release.)
  - `sm`, `md` and `lg` also set the cell text size. If your cell renderers set
    their own size (for example `<Text textStyle="sm">`), you can remove it.
  - The drag, selection, expand and pin controls stay 24×24px at every size.
  - **Deprecated:** `density`. Use `size` instead: it sets the default text size
    and the density (cell padding). When both are passed, `size` wins and
    `density` is ignored. In development, passing `density` logs a warning.
  - **Deprecated:** `size="xl"`. It is the default only to keep the previous
    appearance; passing it explicitly logs a warning in development. Use `md`,
    which becomes the default in the next major release. `lg` is the larger
    option.
  - Layout settings tab of `DataTable.Manager`: the "Row density" toggle is now
    a select that picks a size instead of `density`: one option per size, with
    an icon and a label (Spacious, Comfortable, Standard, Compact). It offers
    `xl`, `lg`, `md` and `sm` to a table that has had `xl` as its size (no
    `size`, or `size="xl"`), and only `lg`, `md` and `sm` to a table that never
    had it. `onSettingsChange` now receives `"changeSize"` and the chosen
    `DataTableSize` as its second argument: pass it to `size`.
  - **Breaking change:** `UPDATE_ACTIONS.TOGGLE_ROW_DENSITY` is removed and
    replaced by `UPDATE_ACTIONS.CHANGE_SIZE`. Code that references the constant
    gets a compile error, and a handler that only checks for
    `"toggleRowDensity"` no longer receives it. We know of no such usage.

- [#2042](https://github.com/commercetools/nimbus/pull/2042)
  [`bf9a6bb`](https://github.com/commercetools/nimbus/commit/bf9a6bb2cf866c9e0817f0ea10b074988134bcf5)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `RadioInput`: add a
  `size` prop with the values `sm` and `md`. The option label no longer takes
  its font size from the surrounding element.

  - `md` (default): 16px label text and a 20px indicator.
  - `sm`: 14px label text and a 16px indicator.

  The gap between options is smaller: stacked options are 8px (`sm`) or 12px
  (`md`) apart, down from 16px. Options in a row are 16px apart, down from 24px.

- [#1981](https://github.com/commercetools/nimbus/pull/1981)
  [`cdb6ff0`](https://github.com/commercetools/nimbus/commit/cdb6ff0997fe805d0849520a96a55ac9eb81df6e)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `ScrollArea`:
  auto-hide-when-idle behavior, four visual styles, and a dedicated visibility
  prop.

  - **The scrollbar now auto-hides when idle by default.** It appears when the
    pointer enters the area or when the content scrolls, then fades out after a
    short idle delay; while the pointer rests inside, scrolling or moving toward
    the bar brings it back — so a resting reader is not distracted. Wheel,
    touch, and keyboard scrolling keep working while it is hidden.
  - **`variant` now selects the visual style:** `solid` (default — grey track,
    thumb fills it), `inset` (grey track with an inset, floating pill thumb),
    `overlay` (no track, only the thumb shows), and `glass` (translucent,
    frosted track that blurs the content behind it).
  - **New `scrollbarVisibility` prop:** `auto-hide` (default) or `always` (the
    bar stays visible and the viewport reserves a gutter). It is independent of
    `variant`, so any visual can also be always-visible, e.g.
    `<ScrollArea variant="inset" scrollbarVisibility="always" />`.
  - **Higher-contrast thumb** at rest, so the bar reads clearly (previously it
    looked washed out).
  - **Fixed:** the scrollbar now updates when the content changes — e.g. content
    loading in, or swapping the children while the same `ScrollArea` stays
    mounted (tab panels) — without needing a scroll first to trigger it.

  Deprecations (still working, no code change required): `variant="hover"` — use
  `variant="solid"`; `variant="always"` — use `scrollbarVisibility="always"`.

- [#2009](https://github.com/commercetools/nimbus/pull/2009)
  [`09950b9`](https://github.com/commercetools/nimbus/commit/09950b95802c83bcca645205a71c50803ed9a827)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Toast`: calling
  `toast()`, `toast.update()`, `toast.dismiss()`, or `toast.remove()` from
  inside `useEffect` no longer logs the
  `flushSync was called from inside a lifecycle method` warning, so the
  `queueMicrotask` workaround is no longer needed.

  Toasts now render on the next microtask after `toast()` is called. The
  returned ID is still valid immediately. Tests that query a toast synchronously
  right after calling `toast()` should use `findBy*` queries or `waitFor`
  instead of `getBy*`.

### Patch Changes

- [#2025](https://github.com/commercetools/nimbus/pull/2025)
  [`b9850ca`](https://github.com/commercetools/nimbus/commit/b9850caa2817aaf9e5cb07ad9226008562de5aa1)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Button`: the `link`
  variant is now underlined at rest, not only on hover. Before, it had the same
  text color and no background as `ghost`, so the two variants looked the same
  until the pointer was over the button. On hover the text now gets darker, like
  the other variants. The button's height, padding and minimum width do not
  change.

- [#2008](https://github.com/commercetools/nimbus/pull/2008)
  [`5686f35`](https://github.com/commercetools/nimbus/commit/5686f35035d3be72c7436b0e0ff515695685ca22)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `ChatMessageList`: the
  transcript no longer stops following the newest message when the last item
  grows (for example, an image finishes loading) right after new content
  arrives. Auto-scroll now pauses only when the user scrolls up.

- [#2007](https://github.com/commercetools/nimbus/pull/2007)
  [`5b33a3b`](https://github.com/commercetools/nimbus/commit/5b33a3bf7d7c02f98e2ea9f4736f80038ced45c0)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DataTable`: fix extra
  space below the text in body cells. Rows were about 6px taller than needed,
  and the text sat closer to the top of the cell than to the bottom. Rows are
  now slightly shorter, and cell text is centered between the top and bottom
  padding. The expand arrow is also centered in its cell now (about 2px lower).
  Both changes apply to every DataTable, with or without `size`.

- [#2026](https://github.com/commercetools/nimbus/pull/2026)
  [`70dde92`](https://github.com/commercetools/nimbus/commit/70dde92f3b2fa62abff6cf09c156855673a46589)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DataTable` renders less,
  and outlines pinned rows correctly during a search.

  - **Fixed:** expanding, pinning or sorting rows no longer renders the column
    headers and `DataTable.Manager` again. Pinning a row no longer renders every
    other row again.
  - **Fixed:** new `rows`, `columns` or `visibleColumns` arrays that hold the
    same items, such as `rows={data.filter(isActive)}`, no longer render every
    row again. See "When rows render again" in the DataTable docs.
  - **Fixed:** when the search hides the first pinned row, the next pinned row
    now draws the top edge of the pinned-row outline. For the same reason,
    `pinnedRowIds` from `DataTable.useDataTableContext()` lists only the pinned
    rows on screen. `pinnedRows` still holds every pinned row.
  - **Fixed:** in a custom `DataTable.Body`, `isFirstPinned`, `isLastPinned` and
    `isSinglePinned` are `false` for rows that are not pinned. `isLastPinned`
    was `true` for every row while no row was pinned.
  - **Fixed:** the `DataTableHeaderSlotProps` type describes the `<thead>` that
    `DataTable.Header` renders. It described a `<tr>` before.
  - If you override the undocumented CSS custom properties `--dt-row-bg` or
    `--pinned-shadow-*`, rename them to `--data-table-row-bg` and
    `--data-table-pinned-shadow-*`.

- [#1999](https://github.com/commercetools/nimbus/pull/1999)
  [`3a4b508`](https://github.com/commercetools/nimbus/commit/3a4b50820778f269abea484c16755817b995d6c7)
  Thanks [@renovate](https://github.com/apps/renovate)! - Update dependency
  `slate-hyperscript` to `0.115.0 || ^0.127.0`, `slate` to
  `0.123.0 || ^0.126.0`, `slate-react` to `0.123.0 || ^0.126.0`,
  `@huggingface/transformers` to `4.3.0`, `react-router` to `8.4.0`.

- [#2033](https://github.com/commercetools/nimbus/pull/2033)
  [`993f8c2`](https://github.com/commercetools/nimbus/commit/993f8c23d30e45cb508bc7bb3dc44eaffee88850)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Colors: `fg.subtle` is
  now a semantic color token for secondary text, such as helper text and
  metadata. It maps to `neutral.11` and adapts to light and dark mode. Before,
  `color="fg.subtle"` rendered in the default text color (`fg`), because the
  token did not exist.

  Some documentation examples used `fg.muted`. This token never existed and is
  not added. Use `fg.subtle` instead.

  Placeholders: placeholder text in plain `<input>` and `<textarea>` elements
  now renders faded, the same as in Nimbus inputs. Before, it rendered in the
  full text color and looked like a typed value.

- [#2017](https://github.com/commercetools/nimbus/pull/2017)
  [`8466ed4`](https://github.com/commercetools/nimbus/commit/8466ed4dafa7b7428d1ff3a49316d440111d0b6e)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Update runtime
  dependencies: `dompurify` to `3.4.16` (bundled SVG sanitizer used by
  `InlineSvg`), `@github-ui/storybook-addon-performance-panel` to `^1.3.0`, and
  `zod` to `^4.6.5` (`@commercetools/nimbus-mcp`).

- [#2055](https://github.com/commercetools/nimbus/pull/2055)
  [`cc38880`](https://github.com/commercetools/nimbus/commit/cc388803ada892bc0d49e4b96b27f3d58263ddae)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Update dependencies:
  `@chakra-ui/cli` to `^3.37.0` and `remend` to `^1.4.0`.

  Peer dependency: this release requires `@chakra-ui/react` `^3.37.0`
  (previously `^3.36.1`). Bump alongside if you pin Chakra in your project.
  Chakra 3.37.0 brings `@ark-ui/react` 5.39.0 and Zag.js 1.43.3 (toast and
  scroll-area), so toast and scroll behavior follows those versions.

  Also adjusts the internal toaster types so Nimbus builds against Chakra
  3.37.0. There is no change to the public `toast()` API.

- [#2063](https://github.com/commercetools/nimbus/pull/2063)
  [`e4aca99`](https://github.com/commercetools/nimbus/commit/e4aca99b2e581d9d1e1869a56e9e8a7b8f6cce98)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `List`: bullets and
  numbers of the default `marker` variant have the same color as the text of
  their list item, also inside a colored container such as a critical `Alert`.
  The new `fg.subtle` token does not change the marker color. To give markers a
  different color, set the `_marker` style prop on `List.Item`.

- [#2002](https://github.com/commercetools/nimbus/pull/2002)
  [`5fba541`](https://github.com/commercetools/nimbus/commit/5fba541ce2b514ee976e834bcfcc57ddfaa707f0)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Removed the internal
  `_`-prefixed symbols (e.g. `_CardRoot`, `_MenuTrigger`) that our documentation
  tooling no longer needs. They were never part of the supported API. If you
  imported one directly, use the namespace API instead — `Card.Header` rather
  than `_CardHeader`.

  `Grid.Item` and `SimpleGrid.Item` are now Nimbus components instead of
  Chakra's `GridItem` re-exported directly. Props, ref forwarding and rendered
  DOM are unchanged; only the component identity differs.

- [#2020](https://github.com/commercetools/nimbus/pull/2020)
  [`b004456`](https://github.com/commercetools/nimbus/commit/b004456f845c751aca941291667c3b5e33409f6c)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Installing
  `@commercetools/nimbus` no longer installs
  `@github-ui/storybook-addon-performance-panel` or its Storybook peer
  dependencies into your app. The addon is only used by Nimbus's own Storybook.

## 3.6.0

### Minor Changes

- [#1941](https://github.com/commercetools/nimbus/pull/1941)
  [`7ac47da`](https://github.com/commercetools/nimbus/commit/7ac47dae713ff1fa1402981fe4d5674b33526dcb)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! -
  `@commercetools/nimbus-icons` and `@commercetools/nimbus-tokens` are no longer
  required peer dependencies. Nimbus now bundles the icons and tokens it uses
  internally, so consumers only need to install `@chakra-ui/react` and `react`
  as peers.

  - Consumers who import icons directly from `@commercetools/nimbus-icons` for
    their own UI should keep it as a regular dependency — it continues to work
    independently and now tree-shakes correctly.
  - Consumers who only had `nimbus-icons` and `nimbus-tokens` installed because
    nimbus required them can remove both packages.

  `@commercetools/nimbus-icons`: fixed tree-shaking — bundlers now correctly
  eliminate unused icons instead of including all 2,000+.

- [#1936](https://github.com/commercetools/nimbus/pull/1936)
  [`3ccc421`](https://github.com/commercetools/nimbus/commit/3ccc421cf32fe2ab2dac5efb6bdf194f8422f278)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Popover`: new compound
  component for interactive content anchored to a trigger — `Popover.Root`,
  `Popover.Trigger` and `Popover.Content`. Reach for it for filter panels, short
  edit forms and context-sensitive actions; `Tooltip` still covers plain hints,
  and `Dialog` covers flows that should block the page.

  Name `Popover.Content` with `aria-label` or `aria-labelledby` — a visible
  heading inside the popover does not name it.

  Beta. See the
  [Popover docs](https://nimbus-documentation.vercel.app/components/feedback/popover)
  for the full prop reference.

- [#1947](https://github.com/commercetools/nimbus/pull/1947)
  [`0aea8c7`](https://github.com/commercetools/nimbus/commit/0aea8c7ad2e7b61ce544636b27e52952685edd9c)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `ComboBox`, `Select` and
  `SearchInput` gain a `trailingElement` prop for placing an icon, button or
  filter control at the trailing edge of the field, beside the existing clear
  and toggle controls.

  ### `Select`
  - The trailing element sits beside the trigger rather than inside it, so
    interactive content keeps its own behaviour: pressing a trailing button runs
    your handler without opening the listbox.
  - The focus ring now follows focus anywhere in the field, so focusing the
    clear button or trailing content outlines the whole field rather than just
    that control. This matches how `ComboBox` and `SearchInput` already behave.
  - **Fixed:** a field with `isClearable={false}` no longer reserves space for
    the clear button it never renders, so it is around 24px narrower with no gap
    before the chevron. `MoneyInput`, `ScopedSearchInput` and `Pagination` each
    embed such a field and change appearance accordingly.

  ### `SearchInput`
  - New `leadingElement` prop. It defaults to the search icon, so existing usage
    is unaffected; pass an element to replace the icon, or `null` to remove it.
    Interactive leading content now receives clicks.

- [#1943](https://github.com/commercetools/nimbus/pull/1943)
  [`dfc5aa3`](https://github.com/commercetools/nimbus/commit/dfc5aa37f2e450c0b16cc9fc1022a92159e8299e)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Components now declare
  which style props they support via a `@supportsStyleProps` JSDoc tag. This
  metadata is surfaced by the MCP tools (`get_component`, `get_docs_page`,
  `migrate_from_uikit`) so AI-assisted migrations can apply layout and spacing
  props directly to components instead of wrapping them in a `Box`.

- [#1950](https://github.com/commercetools/nimbus/pull/1950)
  [`afaa921`](https://github.com/commercetools/nimbus/commit/afaa9212582d144c27f55fa0798338cd8076bb76)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `ToggleButtonGroup` and
  `ToggleButton` gain an `activeFillStyle` prop and a shared neutral-at-rest
  visual model, and `Button` gains pressed-state feedback.

  ### `ToggleButtonGroup`
  - New `variant` prop (`outline` | `subtle`, default `outline`) sets the
    resting chrome of the buttons. Resting chrome is neutral; `colorPalette`
    applies to the selected (active) state.
  - New `activeFillStyle` prop (`tint` | `solid`) sets the weight of the
    selected fill. It defaults from `selectionMode` — `single` uses `solid`,
    `multiple` uses `tint` — and can be overridden per group or per button.
  - Fixed: `colorPalette` now applies for every semantic palette on the group.
    Values other than `primary` / `critical` / `neutral` were previously
    ignored.
  - `ToggleButtonGroup.Button` is the standard `ToggleButton`: it inherits the
    group's `variant`, `activeFillStyle`, `size` and `colorPalette` (each
    overridable per button) and accepts the same style props and `css` as other
    Nimbus components.

  ### `ToggleButton`
  - New `activeFillStyle` prop (`tint` | `solid`, default `tint`) sets the
    weight of the selected fill.
  - New `subtle` variant.
  - Resting chrome is neutral and `colorPalette` applies to the selected state,
    so the accent shows when the button is selected.

  ### `Button`
  - New pressed-state feedback — a 1px downward nudge plus a darker fill — on
    top of the existing hover feedback.
  - Hover and pressed text now use `colorPalette.12` for contrast on those
    fills.
  - The `outline` variant's hover background deepened (`colorPalette.3` → `.4`).
  - The open-state background for disclosure/menu triggers (`aria-expanded`,
    e.g. `Menu.Trigger`) was realigned to the new pressed fill so an open
    trigger reads like a held one: `solid` → a slightly darkened step 10;
    `subtle` / `outline` / `ghost` → step 5 with step-12 text. The open state
    keeps the fill only — no press nudge, which would otherwise persist for as
    long as the overlay is open.

  ### Visual changes to review after upgrading
  - **`selectionMode="multiple"` groups now default to `tint`** instead of the
    previous solid fill. Pass `activeFillStyle="solid"` to keep the old look.
  - The selected `tint` fill deepened (`colorPalette.3` → `.5`) and selected
    text moved to `colorPalette.12`, so **every already-selected `ToggleButton`
    and `IconToggleButton` changes appearance**. `IconToggleButton` wraps
    `ToggleButton`, so it inherits `activeFillStyle`, the group context
    inheritance, and this new selected fill.
  - **Disclosure/menu-trigger `Button`s** paint a deeper open-state
    (`aria-expanded`) background than before — the `_expanded` fills were
    realigned to the new pressed fills (per variant above). The state itself is
    unchanged; only the shade shifts.
  - **`outline` `Button`s** hover to a slightly deeper background than before
    (`colorPalette.3` → `.4`), so every hovered `outline` Button changes shade.

- [#1936](https://github.com/commercetools/nimbus/pull/1936)
  [`3ccc421`](https://github.com/commercetools/nimbus/commit/3ccc421cf32fe2ab2dac5efb6bdf194f8422f278)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `LocalizedField`: the
  info popover opened by the hint button now has an accessible name, so screen
  readers announce it instead of an unnamed dialog. It also matches the
  appearance of other popovers — one shadow rather than two stacked, no border
  or background tint of its own — and fades in and out like them. It no longer
  draws an outline around itself when opened, matching `Dialog` and `Drawer`.

### Patch Changes

- [#1950](https://github.com/commercetools/nimbus/pull/1950)
  [`afaa921`](https://github.com/commercetools/nimbus/commit/afaa9212582d144c27f55fa0798338cd8076bb76)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DataTable`: frozen
  (sticky) columns — including the selection/checkbox column — now follow the
  row's hover and selection highlight instead of keeping their own background,
  so the highlight reads as one continuous row across the frozen columns.

- [#1992](https://github.com/commercetools/nimbus/pull/1992)
  [`8f85752`](https://github.com/commercetools/nimbus/commit/8f8575214f0b7f31d550847d7d1fa94a7b77a8b5)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DataTable`: rows no
  longer fire `onRowClick` or toggle row selection for a click that never
  actually landed on the row. This could happen when the row sat underneath
  other floating UI (e.g. a `ComboBox` or `Select` popover positioned above the
  table) that closed the moment an option was picked — the browser would deliver
  the tail end of that click to the row instead, causing an unrelated row to
  appear to get clicked or selected.

- [#1983](https://github.com/commercetools/nimbus/pull/1983)
  [`0d9e5e3`](https://github.com/commercetools/nimbus/commit/0d9e5e33ad27ceaacbf7132a979d87f384b62c31)
  Thanks [@renovate](https://github.com/apps/renovate)! - Update dependency
  `@vitest/browser` to `5.0.0`, `@vitest/browser-playwright` to `5.0.0`,
  `@vitest/coverage-v8` to `5.0.0`, `@testing-library/jest-dom` to `7.0.1`,
  `vitest` to `5.0.0`, `jsdom` to `30.0.1`.

- [#1973](https://github.com/commercetools/nimbus/pull/1973)
  [`2ecb781`](https://github.com/commercetools/nimbus/commit/2ecb781d73d7a86113fc4823e9277ff617754f6c)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Update runtime
  dependencies to their latest non-breaking versions: `react-aria` (3.51.0 →
  3.52.1), `react-aria-components` (1.20.0 → 1.21.1), `react-stately` (3.49.0 →
  3.50.0), and `remend` (1.3.0 → 1.3.1). No API changes.

- [#1942](https://github.com/commercetools/nimbus/pull/1942)
  [`bc113da`](https://github.com/commercetools/nimbus/commit/bc113da912c9f2376dad4bf33eb14d49d5cd91fa)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - `DataTable`: Reduced
  bundle size for consumers who do not use `DataTable.Manager`. The settings
  drawer and its dependencies (Drawer, Tabs, DraggableList, etc.) are now loaded
  on demand, saving ~87 KB gzipped from the initial DataTable import. No API
  changes required.

- [#1940](https://github.com/commercetools/nimbus/pull/1940)
  [`4a04f8b`](https://github.com/commercetools/nimbus/commit/4a04f8b568669ced1a5b6091465c5f92a2a8a349)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Tree`: `useTree`'s
  `move`, `moveBefore` and `moveAfter` no longer discard a node when it is moved
  into its own subtree. Previously the node and everything beneath it were
  removed from the tree without anything being reported — `move` for any such
  target, and `moveBefore` / `moveAfter` whenever the moved node was a top-level
  node. All three now throw instead, and the error comes from the call itself so
  it can be caught where the move is made. Drag-and-drop was never affected —
  such a drop is refused before it reaches the tree.

## 3.5.1

### Patch Changes

- [#1881](https://github.com/commercetools/nimbus/pull/1881)
  [`4945afd`](https://github.com/commercetools/nimbus/commit/4945afde6ad819187d3450a72a92bff7a57c0b1a)
  Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update
  all dependencies

## 3.5.0

### Minor Changes

- [#1861](https://github.com/commercetools/nimbus/pull/1861)
  [`140852c`](https://github.com/commercetools/nimbus/commit/140852c0fe3b86200fb3b46213dadaf4e86ca72b)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - `DataTable`: Expose
  `Row`, `Cell`, and `Column` as compound sub-components for custom rendering.
  `DataTable.Body`, `DataTable.Header`, and `DataTable.Row` accept optional
  render-function children that replace only the data columns/cells — internal
  columns (selection, expand, pin) are always rendered automatically.

  - `DataTable.Body` children receive `(row, renderProps)` for custom row
    styling
  - `DataTable.Row` children receive `({ columns, row, isDisabled })` for custom
    cell rendering
  - `DataTable.Header` children receive `({ columns, allowsSorting })` for
    custom column headers
  - New types `DataTableColumnRenderProps`, `DataTableRowRenderProps`, and
    `DataTableCellRenderProps` are exported for typing render functions

  `DataTable`: Improved hover and re-render performance. Removed
  compositing-layer churn from row hover styles and ref-stabilized consumer
  callback props so inline callbacks no longer cascade re-renders to every row.

  **Breaking:** the `depth` prop has been removed from `DataTableRowProps`. It
  was unused internally — consumers passing it will see a TypeScript error.

- [#1851](https://github.com/commercetools/nimbus/pull/1851)
  [`d29d923`](https://github.com/commercetools/nimbus/commit/d29d923c5233c568e1a87fbaa2dbaf65b3f9fba1)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - **DataTable:** Added
  `allowsPinning` and `allowsExpandColumn` props to control visibility of the
  pin and expand internal columns. Both default to `true` (no breaking change).

  - Set `allowsPinning={false}` to hide the pin column entirely.
  - Set `allowsExpandColumn={false}` to hide the expand chevron column. Rows
    with nested content can still be expanded by clicking the row.

- [#1852](https://github.com/commercetools/nimbus/pull/1852)
  [`62a75e5`](https://github.com/commercetools/nimbus/commit/62a75e5aad2df31905b63a6a8a01e2c1bfb245fe)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Add
  `renderNestedContent` prop to DataTable for rendering a uniform component
  template below each row when expanded. Clicking a row toggles the nested
  content open/closed. The render callback receives the row and a
  `DataTableNestedContentOptions` object with a `close` function for collapsing
  the content from within. Uses the same expansion system as `nestedKey` — state
  is managed via `expandedRows` / `onExpandRowsChange`. The `onExpandRowsChange`
  callback now receives `toggledRowId` and `columnId` arguments identifying
  which row and column triggered the expansion. Works alongside existing
  selection and pinning features.

- [#1860](https://github.com/commercetools/nimbus/pull/1860)
  [`76a3193`](https://github.com/commercetools/nimbus/commit/76a3193d4e9f3aa1d8358f356ff253ba8444af71)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - `DataTable`: sticky
  columns now display scroll shadows at their edges when the table content is
  horizontally scrollable. Shadows appear on the left-side sticky columns when
  scrolled away from the start, and on the right-side pin column when scrolled
  away from the end. New `right` and `left` shadow design tokens are available
  for directional shadow effects.

- [#1911](https://github.com/commercetools/nimbus/pull/1911)
  [`36d6b15`](https://github.com/commercetools/nimbus/commit/36d6b15ed995635263624a430b70523425097392)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! -
  `@commercetools/nimbus`: Fixed the `postinstall` type-generation hook, which
  previously crashed (`process is not defined`) instead of generating theme
  typings. It now targets a new, lightweight `@commercetools/nimbus/theme` entry
  point instead of the full package bundle. If type generation didn't run
  automatically, the manual command from the installation guide has changed to:

  ```bash
  npx @chakra-ui/cli typegen node_modules/@commercetools/nimbus/dist/theme.es.js
  ```

  Also fixed `require("@commercetools/nimbus")` and
  `require("@commercetools/nimbus/<component>")` (the CommonJS build), which
  threw `MODULE_NOT_FOUND`. CommonJS consumers can now `require` the package and
  its component subpaths correctly.

  `@commercetools/nimbus-tokens`: Fixed
  `require("@commercetools/nimbus-tokens")` (the CommonJS build), which threw
  `MODULE_NOT_FOUND`. CommonJS consumers can now `require` the package
  correctly.

### Patch Changes

- [#1850](https://github.com/commercetools/nimbus/pull/1850)
  [`cf67d56`](https://github.com/commercetools/nimbus/commit/cf67d56beec06cfd0e38b4e4bcc0fdf4b9cf04ff)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - `Badge`: Added `sm`
  size variant, providing an intermediate option between `xs` and `md`.

  `Checkbox`: Fixed excess horizontal spacing when rendered without a visible
  label.

- [#1870](https://github.com/commercetools/nimbus/pull/1870)
  [`0587df8`](https://github.com/commercetools/nimbus/commit/0587df859417eb661da746b184b2e0ddb8704e98)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Update bundled runtime
  dependencies to their latest patch and minor versions. The React Aria stack
  moves to `react-aria` 3.51.0, `react-aria-components` 1.20.0 and
  `react-stately` 3.49.0, alongside `@internationalized/string` 3.2.10 and a
  refreshed bundled copy of `dompurify` (3.4.13). No API changes — upgrading
  requires no action.

## 3.4.0

### Minor Changes

- [#1740](https://github.com/commercetools/nimbus/pull/1740)
  [`4268c0d`](https://github.com/commercetools/nimbus/commit/4268c0df4969afb8dc674954bb0529a8d83437a0)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Breadcrumbs`: new
  component for showing the hierarchical path to the current page as an ordered
  list of links.

  - Build trails from compound `Breadcrumbs.Item` children or a declarative
    `items` array, with an optional `onAction(id)` handler for client-side
    routing.
  - The last item is automatically the current page (`aria-current="page"`,
    non-interactive, removed from the tab order) — there is no `isCurrent` prop.
  - `Breadcrumbs.Item` supports `href`, `target`, `rel`, `routerOptions`, and
    `isDisabled`; set the `separator` (default `›`) and `size` (`sm`/`md`) on
    the root.

- [#1796](https://github.com/commercetools/nimbus/pull/1796)
  [`b335335`](https://github.com/commercetools/nimbus/commit/b3353351032999ac5c498fd4f5be1e0023bdde91)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Item`: new compound
  component for a horizontal content row — `Item.Root` with `.Header`, `.Media`,
  `.Content` (wrapping `.Title` and `.Description`), `.Actions`, and `.Footer`.
  Use it for settings rows, notification entries, and file/resource rows.

  - Presentational by default. Pass an `href` to `Item.Root` to turn the whole
    row into an accessible, router-aware link; controls in `Item.Actions` stay
    independently operable and never trigger row navigation.
  - `variant` (`plain` | `outline` | `subtle`) and `size` (`xs` | `sm` | `md`)
    set the row's treatment and density. `Item.Media` takes its own `variant`
    (`default` | `icon` | `image`) for icons, avatars, or thumbnails.

  `ItemGroup`: new compound component that stacks `Item` rows into a group —
  `ItemGroup.Root` with `.Separator` for dividers between rows.

  Both components are **Beta**.

- [#1766](https://github.com/commercetools/nimbus/pull/1766)
  [`2932dc4`](https://github.com/commercetools/nimbus/commit/2932dc45ea037e841e7edbe7ef93c0a7f1683b0e)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Skeleton`: new
  loading-placeholder component family for holding space while content loads,
  reducing layout shift. Use `Skeleton` for a single rectangle or circle
  placeholder, `SkeletonText` for a stack of placeholder lines (configurable
  `lines`, with a shorter last line to mimic a paragraph, and a `textStyle` prop
  that sizes the lines and spacing to match any Nimbus text style from captions
  to headings), and `SkeletonCircle` for avatar/icon placeholders whose `size`
  matches the `Avatar` scale (`2xs`/`xs`/`md`), with `boxSize` for custom
  dimensions. Each supports a `pulse` (default), `wave`, or `none` animation,
  sizing via standard style props, and is decorative by default (`aria-hidden`)
  — communicate loading state with `aria-busy` on the surrounding container.
  Animations are automatically disabled when the user prefers reduced motion.
  Render skeletons during loading and swap to real content once it arrives.

- [#1745](https://github.com/commercetools/nimbus/pull/1745)
  [`519c49a`](https://github.com/commercetools/nimbus/commit/519c49afd080dcf0d332138aac2e7d7310e42a15)
  Thanks [@misama-ct](https://github.com/misama-ct)! - **Slider / RangeSlider**:
  new components for selecting a numeric value — or a min–max range — by
  dragging a handle. Fully operable by keyboard, pointer, and touch, and correct
  under right-to-left layouts.

  - `Slider` selects a single `number`; `RangeSlider` selects a
    `[number, number]` range whose two handles can't cross.
  - Each handle shows its current value in a tooltip while it's hovered,
    focused, or dragged.
  - Pick a `filled` (default), `minimal` (an understated thin track with a
    single-color handle that grows to full size on interaction, for low-emphasis
    controls like a thumbnail-size picker), or `enclosed` look, in two sizes and
    either orientation, with optional tick marks.
  - Works inside `FormField` or standalone.

### Patch Changes

- Updated dependencies []:
  - @commercetools/nimbus-tokens@3.4.0
  - @commercetools/nimbus-icons@3.4.0

## 3.3.0

### Minor Changes

- [#1632](https://github.com/commercetools/nimbus/pull/1632)
  [`544b735`](https://github.com/commercetools/nimbus/commit/544b73532afa030faefb314dbff18f03126134c6)
  Thanks [@misama-ct](https://github.com/misama-ct)! - **ActivityIndicator**:
  new component — an animated three-dot indicator that signals ongoing agent or
  system activity ("thinking", "processing", "typing") in chat and AI surfaces.

  - Scales with the surrounding `font-size` by default (`size="inherit"`), so it
    sits inline next to a status label. Fixed sizes (`2xs`–`lg`) reserve a
    square icon-box footprint — the same scale points as `LoadingSpinner` — for
    placement in input start/end icon slots.
  - `colorPalette` accepts any Nimbus color palette (default `primary`); the
    dots are filled from the palette's `11` shade.
  - `variant` switches the dot color treatment: `plain` (default) for neutral
    backgrounds, and `contrast` for sitting on a solid colored surface (the dots
    take the palette's contrast color — black or white — automatically).
  - Purely decorative (`aria-hidden`): pair it with visible text (e.g.
    "Thinking…") that conveys the state. The indicator does not own a live
    region — announce activity from your own persistent live region (e.g. your
    chat container) when there is no adjacent visible text.
  - Respects `prefers-reduced-motion` by replacing the bounce with a gentle
    pulse.

  For indeterminate progress where the user must wait, use `LoadingSpinner`
  instead.

- [#1726](https://github.com/commercetools/nimbus/pull/1726)
  [`e2f61e6`](https://github.com/commercetools/nimbus/commit/e2f61e686971b625ed41c13c2aed15d4779df7fe)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `ChatMessage`: new
  compound component for a single chat turn — `ChatMessage.Root` with `.Avatar`,
  `.Body`, `.Actions`, `.Meta`, and `.Typing`.

  - `sender` (`"user" | "agent"`) sets layout and styling; `tone="error"` flags
    a failed reply; `isStreaming` marks a turn as still generating.
  - Renders a semantic `<article>` and accepts any body content, including a
    `Markdown` block for streamed output.

  `ChatMessageList`: new compound component that arranges messages into a
  scrollable, accessible transcript — `ChatMessageList.Root` with `.Item`.

  - A `role="log"` live region that auto-scrolls to new and streamed replies,
    with a "jump to latest" control and an `emptyState`.
  - `Item` holds a `ChatMessage` or any other content, e.g. your own notices.

- [#1713](https://github.com/commercetools/nimbus/pull/1713)
  [`4ec4c04`](https://github.com/commercetools/nimbus/commit/4ec4c04fae63dfa27a49dfead8cf5cc97bac4a30)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `DropZone`: new component
  — an accessible drag-and-drop target for uploading files or other dragged
  data.

  - Fully keyboard- and screen-reader-operable, and highlights when a valid item
    is dragged over it.
  - Renders a default upload icon and instruction out of the box; pass children
    (for example a `FileTrigger` button) for a click-to-upload path or a custom
    layout.
  - Exposes React Aria's drop handlers and re-exports the `DropEvent`,
    `DropOperation`, and `DragTypes` types, so you can type handlers without
    adding a `react-aria-components` dependency.

- [#1645](https://github.com/commercetools/nimbus/pull/1645)
  [`6a629b7`](https://github.com/commercetools/nimbus/commit/6a629b78e6ac17c98848ea978183809bf918ebdb)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `FileTrigger`: new
  component. Wraps a pressable child (such as a `Button` or `IconButton`) and
  opens the native file picker when it's activated; it renders no styling of its
  own, so the trigger looks like the child you provide.

  `onSelect` reports the selection as a native `FileList` (or `null`) — use
  `Array.from(files)` to iterate. Configure the picker with `acceptedFileTypes`,
  `allowsMultiple`, `acceptDirectory`, and `defaultCamera`.

- [#1672](https://github.com/commercetools/nimbus/pull/1672)
  [`68c7216`](https://github.com/commercetools/nimbus/commit/68c7216907f4ebf51e1995d31df55d982cfe866d)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Markdown`: new component
  that renders a Markdown string into Nimbus-styled, accessible React elements —
  built for AI chat/assistant output as well as authored content. See the
  [docs](https://nimbus-documentation.vercel.app/components/content/markdown).

  - GitHub Flavored Markdown (tables, task lists, strikethrough, autolinks,
    footnotes) and GitHub alerts (`[!NOTE]`, `[!TIP]`, …) on by default.
  - Override any element's renderer via `components`, or register custom
    component tags to embed your own components in the source.
  - `isStreaming` renders live LLM output, completing half-written markdown on
    the fly and managing an accessible busy/complete state.
  - Safe by default: raw HTML is never rendered, rendering is restricted to a
    safe element allowlist, and dangerous URLs are neutralized.
  - Style props forward to the outer container for width, spacing, and clamping.

- [#1574](https://github.com/commercetools/nimbus/pull/1574)
  [`f5ead80`](https://github.com/commercetools/nimbus/commit/f5ead806e37a95fb8093cfce6c1524570cd7a989)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Tree`: new compound
  component for hierarchical data such as file trees and nested navigation —
  compose `Tree.Root`, `Tree.Item`, `Tree.ItemContent`, `Tree.Indicator`, and
  `Tree.SubTree`.

  - Keyboard navigation, expand/collapse, type-ahead, and single or multiple
    selection (multiple-selection mode renders a checkbox per row).
  - Static children or dynamic data via `Tree.SubTree`; a `size` prop (`"sm"` |
    `"md"`, default `"md"`) scales the rows.
  - `useTree` hook manages hierarchy state and opt-in drag-and-drop (reorder +
    re-parent) — spread its result onto `Tree.Root`. Dynamic and draggable trees
    need no `react-aria-components` / `react-stately` imports.
  - Drag-and-drop trees get a keyboard-accessible drag handle automatically — no
    handle markup to author, so every tree reorders the same way.
  - Accessible `treegrid` with WCAG 2.1 AA keyboard and screen-reader support.

- [#1686](https://github.com/commercetools/nimbus/pull/1686)
  [`9291575`](https://github.com/commercetools/nimbus/commit/92915754ab52dbba0c286774b7993e3a8b1ee0b0)
  Thanks [@misama-ct](https://github.com/misama-ct)! - **Tabs & TabNav**:
  unified variants and a sliding active indicator.

  - Both components now expose the **same three variants**: `line` (default),
    `rounded` (soft rounded-rect highlight), and `pill` (capsule highlight). The
    `rounded`/`pill` highlights are themeable via `colorPalette`.
  - The active marker now **slides** between items/tabs as the selection changes
    (a bar for `line`, a filled highlight for `rounded`/`pill`), instead of
    snapping. The motion automatically respects
    `prefers-reduced-motion: reduce`, and the indicator is decorative
    (`aria-hidden`) — selection, focus, and keyboard behavior are unchanged. The
    animation is always on; there is no per-instance toggle.
  - The `pill` variant now looks the same on `Tabs` and `TabNav`: a themeable
    capsule highlight that follows `colorPalette`. If you use `Tabs`
    `variant="pills"` today, expect a refreshed look (and it now themes with the
    surrounding palette instead of a fixed color).

  **Deprecations (non-breaking — old names still work):**

  - `Tabs`: `variant="pills"` → `variant="pill"`.
  - `TabNav`: `variant="tabs"` → `variant="line"`.

  Update at your convenience; the deprecated names are accepted as aliases.

- [#1726](https://github.com/commercetools/nimbus/pull/1726)
  [`e2f61e6`](https://github.com/commercetools/nimbus/commit/e2f61e686971b625ed41c13c2aed15d4779df7fe)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Avatar`: new `variant`
  prop — `subtle` (default, the existing look) and `solid`, which fills the
  avatar with the palette's solid color and contrast text to match a
  same-palette `Button`.

  - **Visual change:** the default color palette is no longer pinned to
    `primary` in the recipe; an `Avatar` with no explicit `colorPalette` now
    inherits the ambient palette (the global default is `neutral`), aligning
    `Avatar` with how `Button` resolves its palette. Avatars that already pass a
    `colorPalette` (or live inside a component that sets one, such as
    `ChatMessage.Avatar`) are unaffected; a bare `<Avatar>` shifts from the
    primary tint to neutral. Pass `colorPalette="primary"` to keep the previous
    look.
  - Custom `children` are now rendered — an icon or other node shows in place of
    the initials / image / Person fallback (the documented prop was previously
    ignored).
  - The fallback icon renders crisper, sized on the same scale as a `Button`
    icon.

- [#1671](https://github.com/commercetools/nimbus/pull/1671)
  [`55a9353`](https://github.com/commercetools/nimbus/commit/55a9353db2e553a60ab1c9376bd69c106e0d5758)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Button`: add
  `allowFocusWhenDisabled` to support tooltips on disabled buttons.

  A disabled button normally can't host a `Tooltip` because the native
  `disabled` attribute removes it from the tab order and stops hover/focus
  events — exactly when a tooltip explaining _why_ the action is unavailable is
  most useful. Pass `allowFocusWhenDisabled` alongside `isDisabled` to keep the
  button focusable and hoverable: it is announced as disabled via
  `aria-disabled` (not the native `disabled` attribute), stays in the tab order,
  and its action stays fully suppressed (press, click, `Enter`/`Space`, form
  submit/reset, and link navigation).

  ```tsx
  <Tooltip.Root>
    <Button isDisabled allowFocusWhenDisabled>
      Publish
    </Button>
    <Tooltip.Content>Complete all required fields to publish.</Tooltip.Content>
  </Tooltip.Root>
  ```

  Default disabled behavior is unchanged — omit the prop and `isDisabled` works
  exactly as before.

- [#1746](https://github.com/commercetools/nimbus/pull/1746)
  [`ca0114b`](https://github.com/commercetools/nimbus/commit/ca0114b1f7c769743a329d56d4b86f8d5fc9da8f)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - **DataTable**: Add
  column-level `align` prop, default cell color, and sticky cell backgrounds.

  - Added `align` property to `DataTableColumnItem` with values `'start'`
    (default), `'center'`, `'end'`, and `'stretch'`. Use `align: 'end'` for
    right-aligned numeric columns and `align: 'stretch'` to let custom cell
    renderers fill the full cell width.
  - Changed default body-cell text color from `neutral.11` to `neutral.12` for
    improved contrast. Per-cell overrides via inline render JSX still take
    precedence.
  - Applied opaque backgrounds to sticky header columns and sticky body cells
    (selection, drag, expand, pin) so scrolled content no longer shows through.

- [#1655](https://github.com/commercetools/nimbus/pull/1655)
  [`33101a2`](https://github.com/commercetools/nimbus/commit/33101a24bd9023a9afb079faa00ee9ff2af30985)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Splitter`: fixes to
  collapsed-handle interaction and responsive sizing.

  - The collapsed handle is now **keyboard-only**: while an aside is collapsed
    it no longer shows a hover track, and double-clicking it does nothing.
    `Enter` still expands it. Because `collapsedSize` defaults to `0` (the aside
    fully disappears), provide your own visible control — a button driving the
    `collapsed` prop, or a trigger near the collapsed aside — so mouse users can
    reopen it.
  - `useResponsiveSplitterSizes`: a pixel/token `size` no longer flashes a 50/50
    split for one frame on load — it resolves to the configured size before the
    first paint.
  - `useResponsiveSplitterSizes`: an aside collapsed on mount with a pixel/token
    `collapsedSize` now renders at that collapsed size instead of staying at 0%
    (invisible).

- [#1812](https://github.com/commercetools/nimbus/pull/1812)
  [`5e59bac`](https://github.com/commercetools/nimbus/commit/5e59bac719c08ac900a76b61816fb308f188c546)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - `Tooltip`: document and
  test the `isDisabled` prop on `Tooltip.Root`.

  The prop (from React Aria's `TooltipTrigger`) was already forwarded via the
  rest-spread but was not explicitly surfaced, tested, or documented. When
  `isDisabled` is `true`, hover/focus listeners are inactive, the overlay never
  opens, and no `aria-describedby` is added to the trigger. Children render
  unchanged with the same DOM, focus order, and ref forwarding.

### Patch Changes

- [#1797](https://github.com/commercetools/nimbus/pull/1797)
  [`b5897a6`](https://github.com/commercetools/nimbus/commit/b5897a612e23ec2245fb511ff5c015060dddcbc4)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - **DropZone**: the
  keyboard focus ring now renders on the drop target (WCAG 2.1 AA focus
  visibility).

- [#1685](https://github.com/commercetools/nimbus/pull/1685)
  [`7ea0d55`](https://github.com/commercetools/nimbus/commit/7ea0d5509b0ac9c9ea17a4b59e3fd4583e8f4239)
  Thanks [@misama-ct](https://github.com/misama-ct)! - **Splitter**: two fixes.

  - Fixed a first-paint flash where a `Splitter` driven by
    `useResponsiveSplitterSizes` with a pixel/token `size` briefly showed the
    uncontrolled 50/50 split before snapping to the configured size on load.
    Pane registration and the controlled-size/collapse reconcile now run in
    layout effects, so a size that resolves after mount (once the container is
    measured) is adopted before the first paint instead of a frame later.
  - The resize handle now reliably renders above pane content on hover. Each
    pane is its own stacking context (`isolation: isolate`), so positioned or
    `position: sticky` content inside a pane (e.g. a sticky header or footer
    with its own `z-index`) can no longer paint over the handle.

- [#1816](https://github.com/commercetools/nimbus/pull/1816)
  [`77ee29b`](https://github.com/commercetools/nimbus/commit/77ee29b72b3cb480b9ef44ce194c40c809ad8d50)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Tabs`: fixed a spurious
  React console error — _"An empty string (`""`) was passed to the `href`
  attribute"_ — that appeared in development for every ordinary (non-link) tab.
  Plain tabs no longer emit the warning. Tabs that opt into link behavior with
  an `href` are unaffected and still render as anchors.

- [#1662](https://github.com/commercetools/nimbus/pull/1662)
  [`a89db76`](https://github.com/commercetools/nimbus/commit/a89db76b85432ace645ab72e9b479197cd645a7e)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Update React Aria
  dependencies to their latest minor versions (`react-aria` 3.50.0,
  `react-aria-components` 1.19.0, `react-stately` 3.48.0).

  - `Menu`'s `onAction` callback now receives the selected item's value as a
    second argument (`onAction(key, value)`), following React Aria's updated
    signature. Existing handlers that only read the key continue to work
    unchanged.
  - Fixed keyboard navigation for removable tags in `ComboBox` (multi-select)
    and `TagGroup`: the tag's remove button is no longer a separate tab stop,
    which restores the single-Tab-stop entry into the tag list and arrow-key
    navigation between tags. Tags are still removed with Delete/Backspace once
    focused.

- [#1684](https://github.com/commercetools/nimbus/pull/1684)
  [`0a9e7e6`](https://github.com/commercetools/nimbus/commit/0a9e7e6980994e00f05ce67f1a73b90a37bb98df)
  Thanks [@misama-ct](https://github.com/misama-ct)! - **TextInput, SearchInput,
  Combobox**: fixed the field background in dark mode, where these inputs looked
  darker and recessed against the page. Their background now matches the other
  inputs in both light and dark mode.
- Updated dependencies []:
  - @commercetools/nimbus-tokens@3.3.0
  - @commercetools/nimbus-icons@3.3.0

## 3.2.0

### Minor Changes

- [#1638](https://github.com/commercetools/nimbus/pull/1638)
  [`ed861f5`](https://github.com/commercetools/nimbus/commit/ed861f5e825ffc2bdd2a7b69fb35c4fa551ac1bb)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Splitter`: collapsing or
  expanding the aside is no longer reported on the size callbacks
  (`onSizeChange` / `onSizeChangeEnd`) — only on `onCollapsedChange`.

  - Fixed: a controlled splitter (you drive `size` and feed `onSizeChangeEnd`
    back) no longer breaks on a programmatic collapse. Previously, collapsing
    fed the collapsed size back into `size`, so expanding reopened the aside at
    the collapsed width (e.g. `0`) instead of its previous width.
    Collapse/expand now preserve the size to restore, with no special wiring on
    your part.
  - Behavior change: `onSizeChange` and `onSizeChangeEnd` now fire only for
    genuine resizes (drag, keyboard, double-click restore). They no longer fire
    on collapse/expand. If you need to react to the aside collapsing or
    expanding, use `onCollapsedChange`.

### Patch Changes

- [#1618](https://github.com/commercetools/nimbus/pull/1618)
  [`9bc6bc8`](https://github.com/commercetools/nimbus/commit/9bc6bc885b7dcd67152591bee4fb3b7a49903690)
  Thanks [@misama-ct](https://github.com/misama-ct)! - **SearchInput** /
  **ScopedSearchInput** / **TextInput**: fix layout and click-to-focus behavior
  so these inputs behave consistently.

  - SearchInput now sizes like the other inputs: it stretches to fill a
    stretching container (such as a `Stack` or `FormField`) instead of staying
    at a narrow fixed width, while still sizing to its content when used
    standalone. This also fixes the search field inside `ScopedSearchInput`.
  - Clicking anywhere on the visible SearchInput field — the search icon, the
    inner padding, or empty space — now focuses the input, not only a direct
    click on the text area.
  - TextInput's click-to-focus is now more reliable: clicking the field's
    padding or its leading/trailing elements focuses the input without a brief
    focus flicker, and clicking an interactive trailing element (such as a
    button) no longer pulls focus onto the input.

- Updated dependencies []:
  - @commercetools/nimbus-tokens@3.2.0
  - @commercetools/nimbus-icons@3.2.0

## 3.1.0

### Minor Changes

- [#1599](https://github.com/commercetools/nimbus/pull/1599)
  [`1a1e6ae`](https://github.com/commercetools/nimbus/commit/1a1e6aeeeea12684b9bcea6ee4ab1f5c3ae36ec1)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - New bundler plugins for
  optional-dependency resolution. Webpack
  (`UNSAFE_NimbusOptionalDependencyPlugin`) and Vite
  (`UNSAFE_nimbusOptionalDependency`) plugins detect whether Nimbus is installed
  at build time and stub out imports when absent, allowing shared build tooling
  to support applications that may or may not depend on Nimbus.

  Available at `@commercetools/nimbus/plugins/webpack` and
  `@commercetools/nimbus/plugins/vite`.

- [#1454](https://github.com/commercetools/nimbus/pull/1454)
  [`61178f8`](https://github.com/commercetools/nimbus/commit/61178f8e3893ef5358ae5a759cc4ec9167b3446d)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `ConfirmationDialog`: new
  pattern for confirm/cancel flows. Pass `title`, `children`, `onConfirm`, and
  `onCancel` to render a dialog with localized Confirm and Cancel buttons;
  cancel, Escape, overlay click, and the close button all route through
  `onCancel`.
  - `intent="destructive"` styles the confirm button for delete / discard /
    publish flows.
  - `isConfirmLoading` shows a spinner on the confirm button and locks the
    dialog while the handler is in flight, so async confirm handlers can't race
    with cancel.
  - Default button labels are localized via Nimbus i18n; override per-instance
    with `confirmLabel` / `cancelLabel`.

  See the docs for the full API.

- [#1556](https://github.com/commercetools/nimbus/pull/1556)
  [`75d8ec6`](https://github.com/commercetools/nimbus/commit/75d8ec63455aa880265efe9d9ef15ceccfe032eb)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - **DraggableList**: Add
  `dragNamespace` prop to isolate drag-and-drop between lists. When set, only
  lists sharing the same namespace can exchange items. Omitting preserves the
  default behavior where all lists interoperate.

  **DraggableList**: Add `onExternalDrop`, `acceptExternalTypes`,
  `externalDropOperation`, and `serializeDragItem` props for accepting external
  drops (text, files, directories) and providing outgoing drag formats.

  **New hook**: `useDragAndDrop` — shared drag-and-drop hook for any React Aria
  collection component. Provides namespace isolation, external drop support,
  outgoing format serialization, and auto-keying.

  **New helpers**: `createListDataHandlers` and `createArrayHandlers` — factory
  functions that return state mutation callbacks for `useListData` and
  `useState` arrays respectively.

  **New helpers**: `createItemsFromTextDrop`, `createItemsFromFileDrop`,
  `createItemsFromDirectoryDrop`, `createItemsFromJsonDrop`,
  `createItemsFromImageDrop`, `createItemsFromCsvDrop` — composable utilities
  for converting external drop items inside `onExternalDrop`.

  **DataTable**: Add optional `dragAndDropHooks` prop to both `DataTable` and
  `DataTable.Table` for consumer-provided drag-and-drop support. When provided,
  a drag handle column is automatically added and rows become reorderable.

- [#1470](https://github.com/commercetools/nimbus/pull/1470)
  [`63b709d`](https://github.com/commercetools/nimbus/commit/63b709d5fe08096b803977a11eba2bcdf048cbc5)
  Thanks [@misama-ct](https://github.com/misama-ct)! - feat(form-dialog): add
  FormDialog pattern (FEC-436)

  A pre-composed save/cancel dialog for hosting an editable form in a modal.
  Flat API (`title`, `children`, `onSave`, `onCancel`, plus optional `isOpen` /
  `defaultOpen` / `onOpenChange`, `saveLabel` / `cancelLabel`, `isSaveDisabled`
  / `isSaveLoading`, `aria-label`) with localized default "Save" and "Cancel"
  labels, single unified `onCancel` across the cancel button and ambient dismiss
  affordances (Escape, overlay, X), Promise-aware `onSave` (the dialog stays
  open while the returned promise is pending and closes on fulfillment; rejected
  promises leave it open so the consumer can surface validation errors), and an
  `isSaveLoading` lockout that disables both buttons and suppresses Escape /
  overlay / X for the duration to prevent in-flight data loss. Replaces Merchant
  Center Application Kit's `FormDialog`.

- [#1596](https://github.com/commercetools/nimbus/pull/1596)
  [`06aad28`](https://github.com/commercetools/nimbus/commit/06aad2811bb673338c6c97fd90932c5ec7a42a8a)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Region`: new headless
  primitive for **named regions** — render content into a slot somewhere else in
  the layout while it stays in your component's React tree (so context like
  routing, intl, data clients, and permissions is preserved), and optionally let
  that slot's host publish a `value` (e.g. control callbacks + state) for
  consumers to read.
  - `<Region name="…" />` — the **target**: marks where a named region renders.
    It's layout-transparent (`display: contents`), so projected content lays out
    as a direct child of the target's parent — no extra wrapper box. Backed by a
    `chakra.div`, so it accepts style props. Can publish a `value`.
  - `useRegion(name)` — returns a stable `Region` portal component to **fill**
    the target, plus the published `value`. Addressed by name (not tree
    position), so it works across any nesting and resolves safely before a
    target mounts.
  - `Region.Provider` — the scope. **Mounted ambiently inside
    `NimbusProvider`**, so in a Nimbus app you place targets and call
    `useRegion` without wrapping anything yourself.

  Backed by an external store, so publishing a node or value never re-renders
  the provider — filling a region (or toggling a panel through a published
  callback) updates only that region's consumers, not the app the provider
  wraps.

  A region name is single-occupancy: exactly one target and at most one filler.
  In development, a second competing target or consumer for the same name logs a
  clear `console.error` (their content would otherwise stack or orphan in an
  undefined order), and a stale duplicate target unmounting never clears a
  region a live target still holds.

  This composes with `Splitter` (no Splitter API change needed) to build a
  shell-owned, remotely-controlled side panel: mount the splitter once, put a
  `<Region name>` in the aside that publishes the collapse controls, and let a
  consumer anywhere fill the pane and open/close it via `useRegion`.

- [#1560](https://github.com/commercetools/nimbus/pull/1560)
  [`12f8dfc`](https://github.com/commercetools/nimbus/commit/12f8dfc428fe3759055d73d8485d221736189911)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Splitter`: new compound
  component for user-resizable two-pane layouts. A draggable, keyboard-operable
  handle sits between a configurable `Splitter.Aside` and a `Splitter.Main` that
  fills the remaining space (the aside can sit on either side, horizontal or
  vertical). You configure a single dimension — the aside's `size` — plus
  optional `minSize` / `maxSize` and a collapsible aside. Size is uncontrolled
  by default (`defaultSize`) or controllable in place via the `size` prop for
  responsive, per-breakpoint layouts; a single number round-trips to your own
  storage via `onSizeChangeEnd`. Nest splitters for three or more regions. See
  the docs for the full API.

  Also ships `useResponsiveSplitterSizes`, a companion hook for consumers who
  want to express pane sizes in pixels, size tokens, or per-container-width
  breakpoints instead of percentages. It measures the container, translates your
  config into the percentage `Splitter.Root` consumes, clamps to your `minSize`
  / `maxSize`, and can persist the user's settled size across reloads.

- [#1498](https://github.com/commercetools/nimbus/pull/1498)
  [`01a0142`](https://github.com/commercetools/nimbus/commit/01a0142e37496c0b37c4ff2394d82e40eace8fba)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Package-shape correctness
  fixes for strict TypeScript and native Node ESM consumers. Bundler-based
  consumers (Vite, Webpack, Next.js) see no change.

  ### `@commercetools/nimbus`
  - `./setup-jsdom-polyfills` now ships type declarations. Consumers using the
    documented `setupFiles: ['@commercetools/nimbus/setup-jsdom-polyfills']`
    config in Jest or Vitest get autocomplete and signature checking.
  - CJS consumers via `require()` (Jest in JSDOM, classic Next.js pages dir)
    receive correctly-typed declarations. Previously the same `.d.ts` was served
    for both ESM and CJS paths, producing subtle type mismatches.
  - Type-checking under `moduleResolution: "nodenext"` or `"node16"` no longer
    fails on internal Nimbus imports.

  ### `@commercetools/nimbus-icons`
  - Now importable from native Node ESM (e.g., Node 22+ with `"type": "module"`,
    certain SSR setups that externalize `node_modules`). Previously the ESM
    build failed at parse time outside a bundler.

- [#1502](https://github.com/commercetools/nimbus/pull/1502)
  [`c46bfe2`](https://github.com/commercetools/nimbus/commit/c46bfe2cf533f4dffca57ec22a963d0ccc700251)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - `PublicPageLayout`: New
  pattern for public-facing pages (login, registration, password reset).
  Provides a centered, full-viewport-height layout with optional slots for brand
  logo, welcome heading, content area, and legal footer. Style props are
  forwarded to the outer `<main>` wrapper.

  `Icon`: The `size` prop is now correctly exposed in TypeScript. Previously,
  the recipe's `size` variant was accidentally stripped from the type.

### Patch Changes

- [#1604](https://github.com/commercetools/nimbus/pull/1604)
  [`90a7f4b`](https://github.com/commercetools/nimbus/commit/90a7f4ba8319796fa8d655507e0cdd2776e19a2d)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Fix `Checkbox` checked
  and indeterminate icons being hard to see. The indicator icon now renders with
  a stroke matching the indicator's contrast color, making the checkmark and
  dash render with a bolder, more visible weight.

- [#1545](https://github.com/commercetools/nimbus/pull/1545)
  [`cbb604f`](https://github.com/commercetools/nimbus/commit/cbb604f5c2ee2ed1e89013eeb26a130dc49f92a5)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Fix `Toolbar` outline
  variant so its border-style `box-shadow` no longer renders outside the
  toolbar's bounding box where it can be overlapped by sibling elements. The
  shadow is now drawn with `inset`, matching the pattern used by other Nimbus
  components (e.g. `TextInput`, `DateInput`, `Combobox`).

- [#1567](https://github.com/commercetools/nimbus/pull/1567)
  [`7018252`](https://github.com/commercetools/nimbus/commit/7018252e9384059088f67bcd4eea44d1f2261739)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Update the bundled
  `dompurify` dependency (used for SVG sanitization in `InlineSvg`) from 3.4.5
  to 3.4.8, picking up upstream patch fixes.

- [#1568](https://github.com/commercetools/nimbus/pull/1568)
  [`5011600`](https://github.com/commercetools/nimbus/commit/50116003a1460d069b679558910045aeae6ed415)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Update the bundled React
  Aria dependencies to the 3.49 release train (`react-aria` 3.49,
  `react-aria-components` 1.18, `react-stately` 3.47, and the related
  `@react-aria/*` / `@internationalized/*` packages).

  Behavior change to note: in line with native HTML semantics, `Checkbox` now
  toggles on **Space** (and on click), not on **Enter** — Enter submits the
  surrounding form. Mouse, keyboard (Space), and pointer interactions are
  otherwise unchanged.

- [#1451](https://github.com/commercetools/nimbus/pull/1451)
  [`6b98eeb`](https://github.com/commercetools/nimbus/commit/6b98eebb7a119448efa712bceb3f902c8ef42258)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Internal build toolchain
  upgraded to Vite 8. Published JavaScript is 6% smaller gzipped (−4.4% raw /
  −6.2% gzipped), with no API or behavior changes.
- Updated dependencies
  [[`01a0142`](https://github.com/commercetools/nimbus/commit/01a0142e37496c0b37c4ff2394d82e40eace8fba)]:
  - @commercetools/nimbus-icons@3.1.0
  - @commercetools/nimbus-tokens@3.1.0

## 3.0.0

### Major Changes

- [#1359](https://github.com/commercetools/nimbus/pull/1359)
  [`ada970e`](https://github.com/commercetools/nimbus/commit/ada970ebce7f0fa8ad426774d0a4b28243acd575)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Card`: reworked
  architecture and API.

  **Breaking changes**
  - `Card.Content` is renamed to `Card.Body`. Replace all usages.
  - The four ad-hoc props `cardPadding`, `borderStyle`, `elevation`, and
    `backgroundStyle` are replaced by the standard Nimbus `variant` and `size`
    props.
    - `variant` (default `"outlined"`) — eight kebab-case names enumerating
      every combination of three independent visual axes: `outlined` (border),
      `elevated` (shadow), `muted` (background). Names list each enabled axis in
      the fixed order `outlined-elevated-muted` joined with `-`; the all-off
      case is `plain`. Full set:
      `"plain" | "outlined" | "elevated" | "outlined-elevated" | "muted" | "outlined-muted" | "elevated-muted" | "outlined-elevated-muted"`.
    - `size` (default `"md"`) — `"sm" | "md" | "lg"`, controlling internal
      padding via the `--card-spacing` CSS variable.
  - `Card.Root` is now a block-level `flex` container (previously
    `inline-flex`), filling available width by default.

  **New**
  - `Card.Footer` slot for actions and metadata below the body.
  - Free-form `Card.Root` — when used without `Card.Header` / `Card.Body` /
    `Card.Footer`, padding now lives on the Root itself so arbitrary children
    never render flush against the border.
  - Slot-based ARIA labelling: placing `<Heading slot="title">` or
    `<Text slot="description">` inside a Card automatically wires
    `aria-labelledby` / `aria-describedby` on the root. The card itself stays a
    plain `<div>` — set `role` explicitly if a landmark role is needed.

  **Fixed**
  - Card now renders correctly under React Strict Mode (the previous
    context-registration pattern caused a double-render cycle).

### Minor Changes

- [#1404](https://github.com/commercetools/nimbus/pull/1404)
  [`e5b94d6`](https://github.com/commercetools/nimbus/commit/e5b94d63e62afb5c25d9ca3c5878c281853f9342)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Add FormActionBar
  pattern — a flat-props wrapper that composes save, cancel, and optional delete
  buttons for form footers. Works inside any footer slot (`DefaultPage.Footer`,
  `ModalPage.Footer`, `Drawer.Footer`, `Dialog.Footer`).

  Non-English locales currently ship with English placeholder strings; final
  translations will land via Transifex.

- [#1388](https://github.com/commercetools/nimbus/pull/1388)
  [`be3fdac`](https://github.com/commercetools/nimbus/commit/be3fdacd118805fbb245ec1c9f6cd43c76433c55)
  Thanks [@misama-ct](https://github.com/misama-ct)! - feat(info-dialog): add
  InfoDialog pattern (FEC-437)

  Also fixes a pre-existing bug in `Dialog.Content` where `aria-label` passed to
  `Dialog.Root` was stored in context but never forwarded to the underlying
  `<dialog>` element. ARIA overrides on `Dialog.Root` now apply as expected.

- [#1310](https://github.com/commercetools/nimbus/pull/1310)
  [`f7130ac`](https://github.com/commercetools/nimbus/commit/f7130acd8a717fb98d7b28b9abbb2e9a18115cfd)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Add ScrollArea layout
  component — a scrollable, keyboard accessible container with custom-styled
  scrollbar overlays.

- [#1434](https://github.com/commercetools/nimbus/pull/1434)
  [`3a27255`](https://github.com/commercetools/nimbus/commit/3a272555fc5aeb3d728b02b594664f1cc58fe025)
  Thanks [@misama-ct](https://github.com/misama-ct)! - `Avatar`:
  - `firstName` and `lastName` are now optional. Avatars with missing or partial
    names render a generic person icon and a localized accessible label.
  - Fixes a crash when `firstName` or `lastName` was passed as an empty string.
  - Names with leading or trailing whitespace, emoji, and non-Latin characters
    now produce correct initials.

### Patch Changes

- [#1477](https://github.com/commercetools/nimbus/pull/1477)
  [`55dd67a`](https://github.com/commercetools/nimbus/commit/55dd67aa4dd3690be92d3910b5da6425677dd977)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - `ComboBox`: improved
  rendering performance in multi-select mode with many selected items. The tag
  area now has a max-height with scroll overflow to prevent the trigger from
  growing unbounded.

- [#1478](https://github.com/commercetools/nimbus/pull/1478)
  [`c836dea`](https://github.com/commercetools/nimbus/commit/c836dea0e1d2272966c21bdebdb5aaa8c88cb9ed)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Improve DataTable
  render performance for large datasets (~170+ rows). Sort, expand, and pin
  interactions now only re-render affected rows instead of all rows. Sort uses
  `Intl.Collator` for faster natural ordering ("Product 1, 2, 10" instead of "1,
  10, 100") and pre-computes accessor values. Callbacks stabilized with refs to
  prevent context churn. Pin button tooltips now use native `title` attributes
  instead of portal-based tooltip components.

- [#1389](https://github.com/commercetools/nimbus/pull/1389)
  [`9c163ea`](https://github.com/commercetools/nimbus/commit/9c163ea660a1f554de0c60c3d34f91a3a7ad6981)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Fix `ScrollArea` silently
  overflowing and stretching `width: 100%` children. Zag's default
  `min-width: fit-content` on the content slot caused the wrapper to grow to fit
  its widest child, so siblings sized at `100%` inherited that overgrown width.
  The wrapper is now sized to the viewport by default, and the default
  `orientation` is `"both"` so descendant overflow surfaces a scrollbar
  indicator instead of being silently scrollable. Setting `orientation` to
  `"vertical"` or `"horizontal"` now actively clips the opposite axis. The
  content wrapper now also fills the viewport vertically, so consumers can
  vertically center a shorter child with flex/grid + `height: 100%` — previously
  the wrapper was intrinsic-height and centering resolved against the child's
  own height.

- [#1432](https://github.com/commercetools/nimbus/pull/1432)
  [`2c1bf99`](https://github.com/commercetools/nimbus/commit/2c1bf9958ee38920ff083bd53f5d94822713e524)
  Thanks [@misama-ct](https://github.com/misama-ct)! - The `pauseOnInteraction`
  option on `ToastOptions` has been removed. The field had no effect at runtime
  — pause-on-hover and pause-on-focus are always on — but if your code passed it
  explicitly, TypeScript will now flag it. Drop the prop; toast behavior is
  unchanged.

  Peer dependency: this release requires `@chakra-ui/react` `^3.35.0`. Bump
  alongside if you pin Chakra in your project.

  Also bundles the `dompurify` 3.4.1 patch release (transparent to consumers)
  and corrects the TypeScript type for `aspectRatios` theme tokens (now
  `string | number`; relevant only if you import these tokens directly with
  strict types).

- [#1468](https://github.com/commercetools/nimbus/pull/1468)
  [`be39b61`](https://github.com/commercetools/nimbus/commit/be39b614efd6a19c0e393c3874e2e4d82f85edec)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Update runtime
  dependencies: bump `@react-aria/utils` from 3.33.1 to 3.34.0.

- [#1477](https://github.com/commercetools/nimbus/pull/1477)
  [`55dd67a`](https://github.com/commercetools/nimbus/commit/55dd67aa4dd3690be92d3910b5da6425677dd977)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - `TagGroup`: fix a
  render-time bug where `TagGroupTagListSlot` instantiated its styled component
  inside the component function, producing a new component identity on every
  render. This caused React to unmount and remount the entire tag list (and
  React Aria to rebuild its collection from scratch) on every parent render —
  severely impacting performance when many tags were rendered (e.g. in a
  multi-select ComboBox).
- Updated dependencies []:
  - @commercetools/nimbus-tokens@3.0.0
  - @commercetools/nimbus-icons@3.0.0

## 2.10.0

### Minor Changes

- [#1167](https://github.com/commercetools/nimbus/pull/1167)
  [`b142cfd`](https://github.com/commercetools/nimbus/commit/b142cfd8079b78476f7344f76a72b7fce498a9d7)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Add `DefaultPage`
  compound component — a single page layout that covers all eight Merchant
  Center Application Kit page patterns (info, form, tabular, and custom variants
  for both main and detail views) through composition. Include `BackLink` for
  detail views, omit it for main pages.

  Introduces a `layout` prop with two modes: `"constrained"` (default — content
  scrolls, header/footer pinned by grid) and `"flexible"` (whole page scrolls,
  with optional `stickyHeader`/`stickyFooter`). A TypeScript discriminated union
  prevents invalid prop combinations at compile time.

- [#1148](https://github.com/commercetools/nimbus/pull/1148)
  [`a66d28d`](https://github.com/commercetools/nimbus/commit/a66d28d6c4927622b5d4f891a928c094024ff931)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - MainPage: add MainPage
  compound component for top-level page layouts
  - `MainPage.Root` — CSS grid page skeleton with header, content, footer rows
  - `MainPage.Header` — Two-column grid positioning Title/Subtitle and Actions
  - `MainPage.Title` — Styled h1 element for the page title
  - `MainPage.Subtitle` — Optional secondary text below the title
  - `MainPage.Actions` — Right-aligned container for header action buttons
  - `MainPage.Content` — Scrollable main content area with margin-based spacing
  - `MainPage.Footer` — Optional footer for form actions, collapses when omitted
  - Designer overview, implementation docs, guidelines, and migration guide from
    AppKit

- [#1148](https://github.com/commercetools/nimbus/pull/1148)
  [`a66d28d`](https://github.com/commercetools/nimbus/commit/a66d28d6c4927622b5d4f891a928c094024ff931)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Add PageContent
  compound component for structured page layouts with configurable column widths
  and sticky positioning support

- [#1265](https://github.com/commercetools/nimbus/pull/1265)
  [`a9c3b7d`](https://github.com/commercetools/nimbus/commit/a9c3b7d5f3991dfaf6b50f3a49f0240b3a649705)
  Thanks [@misama-ct](https://github.com/misama-ct)! - feat(modal-page): add
  ModalPage compound component for fullscreen modal workflows

  Introduces the `ModalPage` component — a fullscreen modal overlay for form,
  info, and tabular page patterns. Provides TopBar breadcrumb navigation, Header
  with Title/Subtitle/Actions, TabNav for tabular layouts, scrollable Content
  area, and optional Footer.

- [#1273](https://github.com/commercetools/nimbus/pull/1273)
  [`19b1f14`](https://github.com/commercetools/nimbus/commit/19b1f14d3de333f62672d192e022ce005d552a70)
  Thanks [@misama-ct](https://github.com/misama-ct)! - feat(tab-nav): add TabNav
  compound component for page-level navigation

  Introduces the new `TabNav` component for URL-based navigation with accessible
  tab-style UI. Supports sizes, disabled items, link attributes (`href`,
  `target`, `rel`) and includes full documentation, stories, and i18n support.

### Patch Changes

- [#1254](https://github.com/commercetools/nimbus/pull/1254)
  [`8e6f117`](https://github.com/commercetools/nimbus/commit/8e6f11778877efc9aa96e7c7ab2449654123a040)
  Thanks [@nima-ct](https://github.com/nima-ct)! - Add support in MoneyInput
  component for non-ISO currencies with zero fraction digits (CZK0, HUF0, ILS0,
  KZT0, TRY0, TWD0)

- [#1372](https://github.com/commercetools/nimbus/pull/1372)
  [`168e71b`](https://github.com/commercetools/nimbus/commit/168e71b74a93e4e5dea53995b4215bc03cf1f365)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Update runtime
  dependencies: react-aria 3.47.0→3.48.0, react-aria-components 1.16.0→1.17.0,
  react-stately 3.45.0→3.46.0, @react-aria/interactions 3.27.1→3.28.0,
  @internationalized/date ^3.12.0→^3.12.1, @internationalized/string
  ^3.2.7→^3.2.8, @internationalized/string-compiler ^3.3.0→^3.4.0, dompurify
  ^3.3.3→^3.4.0

- [#1278](https://github.com/commercetools/nimbus/pull/1278)
  [`dd85d8a`](https://github.com/commercetools/nimbus/commit/dd85d8ad6b1fc0e84b3d2d03065d6100d0c98587)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - ComboBox.Option
  textValue: derive textValue from string children automatically so consumers
  don't need to pass it explicitly. Build errors fixed: circular chunk
  dependency (data-table → icon-toggle-button), TS2742 inferred types
  (toast.toasters), TS2307 self-referencing import (combobox test-utils), TS2580
  missing process type (icon-button)
- Updated dependencies
  [[`bcf7f7f`](https://github.com/commercetools/nimbus/commit/bcf7f7f8403a5bd6b7b8fe969838cf5edcc6b7ff)]:
  - @commercetools/nimbus-tokens@2.10.0
  - @commercetools/nimbus-icons@2.10.0

## 2.9.1

### Patch Changes

- [#1244](https://github.com/commercetools/nimbus/pull/1244)
  [`8a2924d`](https://github.com/commercetools/nimbus/commit/8a2924d86fb18e1b44cc2c981dd579212e3a0032)
  Thanks [@misama-ct](https://github.com/misama-ct)! - fix(form-field): resolve
  cursor jumping to end when typing in the middle of controlled inputs

- [#1245](https://github.com/commercetools/nimbus/pull/1245)
  [`dc9643b`](https://github.com/commercetools/nimbus/commit/dc9643b07efcb08bcebb5be317e067ffd7c686d2)
  Thanks [@misama-ct](https://github.com/misama-ct)! - fix(select): disable
  clear button when select is disabled

- [#1246](https://github.com/commercetools/nimbus/pull/1246)
  [`56d7318`](https://github.com/commercetools/nimbus/commit/56d7318eaa08f55af74dc7640cd4a8ed76c30538)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - fix(LocalizedField):
  set default CSS variables for font-size/line-height and fix width="full"
  support
  - `--localized-field-font-size` and `--localized-field-line-height` are now
    defined in the base recipe so description, label, and error text always
    renders with correct font sizing
  - `width="full"` style prop now correctly causes inputs to stretch to fill
    available space for all input types (text, multiLine, richText, money)

- Updated dependencies []:
  - @commercetools/nimbus-tokens@2.9.1
  - @commercetools/nimbus-icons@2.9.1

## 2.9.0

### Minor Changes

- [#1217](https://github.com/commercetools/nimbus/pull/1217)
  [`ad32e05`](https://github.com/commercetools/nimbus/commit/ad32e05eb93cb61408b8112ede594bf736a55c30)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - feat(switch): support
  disabled styling and tooltip on aria-disabled switches

  When `aria-disabled` is set on a Switch, the component now applies disabled
  visual styles (`data-disabled`) and disables the hidden input to prevent
  toggling, while keeping pointer events enabled so tooltips can trigger on
  hover.

### Patch Changes

- Updated dependencies []:
  - @commercetools/nimbus-tokens@2.9.0
  - @commercetools/nimbus-icons@2.9.0

## 2.8.0

### Minor Changes

- [#1146](https://github.com/commercetools/nimbus/pull/1146)
  [`b276a8d`](https://github.com/commercetools/nimbus/commit/b276a8d1e694f53b4e7405b335620a05428e9845)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Add PageContent
  compound component for structured page layouts with configurable column widths
  and sticky positioning support

- [#1072](https://github.com/commercetools/nimbus/pull/1072)
  [`77872bd`](https://github.com/commercetools/nimbus/commit/77872bd4998902643463eb74f866c5847a03cc02)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Toast: add Toast
  notification system

  Imperative toast API with full Nimbus styling and accessibility support.
  - `toast()` function with convenience shorthands (`toast.info()`,
    `toast.success()`, `toast.warning()`, `toast.error()`)
  - `toast.promise()` for loading → success/error state transitions
  - `toast.update()`, `toast.dismiss()`, `toast.remove()` for programmatic
    control
  - 4 semantic types (info, success, warning, error) with correct ARIA roles
    (`status` / `alert`)
  - 3 visual variants: `accent-start` (default), `solid`, `subtle`
  - 4 corner placements with independent stacking and Alt+Shift numpad hotkeys
  - Localized dismiss button label via `useLocalizedStringFormatter` (en, de,
    es, fr-FR, pt-BR)
  - `ToastOutlet` auto-mounted by `NimbusProvider` with nested-provider
    deduplication guard
  - SSR-safe lazy toaster initialization

- [#1086](https://github.com/commercetools/nimbus/pull/1086)
  [`f657124`](https://github.com/commercetools/nimbus/commit/f657124762e7574583a887b3e237b8d0ca626e5b)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Update Slate dependencies
  and migrate RichTextInput component to use new API's

- [#1071](https://github.com/commercetools/nimbus/pull/1071)
  [`e4bedb8`](https://github.com/commercetools/nimbus/commit/e4bedb8c1a86b0c9f44f4b24b0e3fbbf3f4c5b8a)
  Thanks [@ddouglasz](https://github.com/ddouglasz)! - Add automatic Inter font
  loading to NimbusProvider via new `loadFonts` prop (default: true). Fonts load
  from Google Fonts CSS API v2 with preconnect optimization for performance. Set
  `loadFonts={false}` in contexts where fonts are already loaded (e.g., Merchant
  Center).

- [#1165](https://github.com/commercetools/nimbus/pull/1165)
  [`d41a865`](https://github.com/commercetools/nimbus/commit/d41a865f30c3983b0e39e91998fa4bae437ba745)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Add link-based tab
  navigation support:
  - Add `href`, `target`, `rel`, and `routerOptions` props to `TabProps` and
    `TabItemProps` for router-integrated tab navigation
  - Add `shouldForceMount` prop to `TabPanelProps` to keep panels mounted in the
    DOM when not selected
  - Export additional public types: `TabProps`, `TabPanelsProps`,
    `TabPanelProps`

  **Breaking:** `TabPanelProps.tabs` has been removed and replaced with
  `TabPanelProps.id`. The `tabs` prop on individual panels was vestigial and
  non-functional, so this is unlikely to affect consumers.

### Patch Changes

- [#1172](https://github.com/commercetools/nimbus/pull/1172)
  [`8ce73fd`](https://github.com/commercetools/nimbus/commit/8ce73fdd112329e5ffda339c2d85b29b74091ae7)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Replace
  `@chakra-ui/react` barrel imports with modular subpath imports
  (`/styled-system`, `/box`, `/steps`, `/toast`, `/hooks`, `/preset-base`)
  across all 181 source files. Add local `mergeRefs` utility to eliminate the
  last barrel import dependency. Update docs, templates, and skill files to
  prevent reintroduction.

- [#1155](https://github.com/commercetools/nimbus/pull/1155)
  [`97747d1`](https://github.com/commercetools/nimbus/commit/97747d1e6f36c74164b0faca8b89dddca3cf3bf7)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Add documentation and
  story for intercepting Drawer close attempts using `isDismissable` with
  controlled mode, demonstrating the unsaved changes confirmation pattern.

- [#1152](https://github.com/commercetools/nimbus/pull/1152)
  [`ac07dfa`](https://github.com/commercetools/nimbus/commit/ac07dfa51d1077bb3bb5417b5f03fa6633dbaee7)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Menu: fix Menu.Content
  not forwarding style props to the popover container

  Style props (e.g. `width`, `minWidth`) passed to `Menu.Content` are now
  correctly applied to the popover container element.

- [#1154](https://github.com/commercetools/nimbus/pull/1154)
  [`71bfb5e`](https://github.com/commercetools/nimbus/commit/71bfb5e4526966a9f65324f6f3ebe734e49bb557)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Fix React hooks
  dependency issues across multiple components (combobox, data-table,
  date-picker, money-input, multiline-text-input, icon-button, localized-field,
  rich-text-input) by adding missing dependencies and correcting hook ordering

- [#1204](https://github.com/commercetools/nimbus/pull/1204)
  [`fc29cb7`](https://github.com/commercetools/nimbus/commit/fc29cb78a9ddb8c027931562062196ea8e680caa)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Update runtime
  dependencies: @chakra-ui/react 3.33.0→3.34.0, react-aria 3.46.0→3.47.0,
  react-aria-components 1.15.1→1.16.0, react-stately 3.44.0→3.45.0,
  @react-aria/interactions 3.27.0→3.27.1, @internationalized/date 3.11.0→3.12.0,
  dompurify 3.3.1→3.3.2

- [#1168](https://github.com/commercetools/nimbus/pull/1168)
  [`651439c`](https://github.com/commercetools/nimbus/commit/651439c0d58bbcbcf2c3ad0f2eeb1cb65a74e6b8)
  Thanks [@ddouglasz](https://github.com/ddouglasz)! - Remove duplicate
  component title and description from docs overview page

- [#1203](https://github.com/commercetools/nimbus/pull/1203)
  [`b99ff50`](https://github.com/commercetools/nimbus/commit/b99ff505b27b80161c869af7170fcd5627db8f47)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Add tooltip trigger
  support to Switch and RadioInput.Option so they can display tooltips when
  wrapped in Tooltip.Root
- Updated dependencies
  [[`a09983d`](https://github.com/commercetools/nimbus/commit/a09983d93ea4c0918d451b1dae9f826d5d75aea9)]:
  - @commercetools/nimbus-tokens@2.8.0
  - @commercetools/nimbus-icons@2.8.0

## 2.7.0

### Minor Changes

- [#1096](https://github.com/commercetools/nimbus/pull/1096)
  [`6cc65e2`](https://github.com/commercetools/nimbus/commit/6cc65e22a2997eeeabeff6b8d488ac846fe475eb)
  Thanks [@tylermorrisford](https://github.com/tylermorrisford)! - Allows for
  programmatically expanding nested rows in the DataTable component.

### Patch Changes

- [#1104](https://github.com/commercetools/nimbus/pull/1104)
  [`6566e21`](https://github.com/commercetools/nimbus/commit/6566e21235f6a953d958ad85396d7efa47cd31aa)
  Thanks [@misama-ct](https://github.com/misama-ct)! - FormField: fix error icon
  shrinking on multiline error messages

- Updated dependencies []:
  - @commercetools/nimbus-tokens@2.7.0
  - @commercetools/nimbus-icons@2.7.0

## 2.6.0

### Minor Changes

- [#1005](https://github.com/commercetools/nimbus/pull/1005)
  [`91baca2`](https://github.com/commercetools/nimbus/commit/91baca2d3f8a15b0dd5b6bc09635d768b0f0da9d)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Created Steps component and
  relevant documentation

- [#1064](https://github.com/commercetools/nimbus/pull/1064)
  [`a030c8e`](https://github.com/commercetools/nimbus/commit/a030c8e2e5b0c18231b7078039dfdfa71a13ea6b)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Adds new
  @commercetools/nimbus-design-token-ts-plugin package to enable displaying the
  css value of design tokens in ts intellisense autocomplete. For example, when
  you type `gap="`, the dropdown shows `600 = 24px` instead of just `600`. Also
  adds documentation for how to install and use this package in the typescript
  support section of the nimbus installation guide -
  https://nimbus-documentation.vercel.app/home/getting-started/installation#typescript-support

- [#965](https://github.com/commercetools/nimbus/pull/965)
  [`d582980`](https://github.com/commercetools/nimbus/commit/d5829808d61cec1ba62ce2da81dbeb139a9e2b40)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Remove disabled state
  from Avatar component

### Patch Changes

- [#1065](https://github.com/commercetools/nimbus/pull/1065)
  [`337e92f`](https://github.com/commercetools/nimbus/commit/337e92f7c8e0e3163f707b2445b01f565cb35546)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Updated parent
  DataTableBase component to be a generic function that accepts the user's row
  data type, enabling type inference on data table rows.

- [#1052](https://github.com/commercetools/nimbus/pull/1052)
  [`d26bb99`](https://github.com/commercetools/nimbus/commit/d26bb995a1637b75317cf07d49e47c2bcd070299)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - DataTable "pin row"
  cell now renders dark background in dark mode. Tooltip now renders dark text
  on light background in dark mode.

- [#1082](https://github.com/commercetools/nimbus/pull/1082)
  [`77a822d`](https://github.com/commercetools/nimbus/commit/77a822d162ed880d43508593b203525eaee75999)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - NumberInput: prevent
  value from overflowing input when width is constrained

- [#1082](https://github.com/commercetools/nimbus/pull/1082)
  [`77a822d`](https://github.com/commercetools/nimbus/commit/77a822d162ed880d43508593b203525eaee75999)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Button: Fixes a bug
  where Button event handlers (onClick, onPress, onFocus, onBlur) fired twice
  per interaction.

- [#1053](https://github.com/commercetools/nimbus/pull/1053)
  [`2fb0433`](https://github.com/commercetools/nimbus/commit/2fb04339775a348fc687a730b5f01af4a8f12686)
  Thanks [@stephsprinkle](https://github.com/stephsprinkle)! - Removed internal
  `DataTable` components from public API.

- Updated dependencies
  [[`b436bf8`](https://github.com/commercetools/nimbus/commit/b436bf80954f6e8913f92f0c67d6e4c1fe93fc07)]:
  - @commercetools/nimbus-icons@2.6.0
  - @commercetools/nimbus-tokens@2.6.0

## 2.5.0

### Minor Changes

- [#987](https://github.com/commercetools/nimbus/pull/987)
  [`53b01dc`](https://github.com/commercetools/nimbus/commit/53b01dcda7f82503a716ef5ddac4e298924972de)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Remove react-intl
  dev dependency and replace with custom message extraction script.

### Patch Changes

- [#998](https://github.com/commercetools/nimbus/pull/998)
  [`a0db354`](https://github.com/commercetools/nimbus/commit/a0db3545adfeb6cbedfe0b82cfaeea7692974a99)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Support type-generation
  experience for consumers

- Updated dependencies []:
  - @commercetools/nimbus-tokens@2.5.0
  - @commercetools/nimbus-icons@2.5.0

## 2.4.0

### Minor Changes

- [#982](https://github.com/commercetools/nimbus/pull/982)
  [`bb6189a`](https://github.com/commercetools/nimbus/commit/bb6189a8c03bc0c49ab74816be52ef3c4711ed6d)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Prefixed 22 Nimbus recipe
  keys with nimbus to avoid collisions with Chakra's built-in recipe names,
  ensuring consumer apps see Nimbus's custom type values instead of Chakra's
  defaults.

### Patch Changes

- [#942](https://github.com/commercetools/nimbus/pull/942)
  [`2759847`](https://github.com/commercetools/nimbus/commit/27598479f500335dc7046b235eec304850be8031)
  Thanks [@misama-ct](https://github.com/misama-ct)! - fix(DateRangePicker):
  restore ghost variant styling

- Updated dependencies []:
  - @commercetools/nimbus-tokens@2.4.0
  - @commercetools/nimbus-icons@2.4.0

## 2.3.1

### Patch Changes

- [#946](https://github.com/commercetools/nimbus/pull/946)
  [`b458b3f`](https://github.com/commercetools/nimbus/commit/b458b3fca5b3a5e819ed38ec70b912246c082abe)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Fixed Jest CommonJS module
  resolution for Flex and Table components by replacing Chakra UI subpath
  re-exports with custom wrapper implementations.
- Updated dependencies []:
  - @commercetools/nimbus-tokens@2.3.1
  - @commercetools/nimbus-icons@2.3.1

## 2.3.0

### Minor Changes

- [#921](https://github.com/commercetools/nimbus/pull/921)
  [`060f534`](https://github.com/commercetools/nimbus/commit/060f534ac1ade0001255689b0c3e7558cc7ebb48)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Add `tabListAriaLabel`
  prop to Tabs component for improved accessibility

### Patch Changes

- [#921](https://github.com/commercetools/nimbus/pull/921)
  [`060f534`](https://github.com/commercetools/nimbus/commit/060f534ac1ade0001255689b0c3e7558cc7ebb48)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Add default aria-labels
  to DataTable.Table, DataTable.Header, and DataTable.Body components for
  improved accessibility

- [#944](https://github.com/commercetools/nimbus/pull/944)
  [`5afd39d`](https://github.com/commercetools/nimbus/commit/5afd39debd8bba3c030297eb913a3491a25c2545)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Fix missing
  window.matchMedia polyfill in built setup-jsdom-polyfills output

- Updated dependencies []:
  - @commercetools/nimbus-tokens@2.3.0
  - @commercetools/nimbus-icons@2.3.0

## 2.2.0

### Minor Changes

- [#732](https://github.com/commercetools/nimbus/pull/732)
  [`f9d25d6`](https://github.com/commercetools/nimbus/commit/f9d25d63692b0854aca6a6633f3674274a4e1d09)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Update minor
  versions of tooling dependencies

- [#630](https://github.com/commercetools/nimbus/pull/630)
  [`dcf5f6f`](https://github.com/commercetools/nimbus/commit/dcf5f6f197f9c8a71dad284ddb88d8cece70de83)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Update Combobox to new
  context-based architecture and add missing features.

- [#713](https://github.com/commercetools/nimbus/pull/713)
  [`fc7515a`](https://github.com/commercetools/nimbus/commit/fc7515a7e92ff397523c6050a4bd1b5882ff4528)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Introduced
  SearchInputField component with supplemental guideline and engineering
  documentation.

- [#841](https://github.com/commercetools/nimbus/pull/841)
  [`0fe5368`](https://github.com/commercetools/nimbus/commit/0fe5368ec8b097aa961b7f8a53251fd24dda35a4)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Components now use
  `useLocalizedStringFormatter` with pre-compiled message dictionaries instead
  of runtime `react-intl` parsing.

### Patch Changes

- [#842](https://github.com/commercetools/nimbus/pull/842)
  [`421ed44`](https://github.com/commercetools/nimbus/commit/421ed44d4dd5b11b8879edbe3a1c74654c09115e)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Ensure
  `FormField.Label`'s required asterisk is always aligned to the top right

- [#612](https://github.com/commercetools/nimbus/pull/612)
  [`f92fb51`](https://github.com/commercetools/nimbus/commit/f92fb515479f0565429f8bbfc0749f2aea5fbc12)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Update
  DateRangePickerField types

- [#690](https://github.com/commercetools/nimbus/pull/690)
  [`5ce31d4`](https://github.com/commercetools/nimbus/commit/5ce31d469aacd11a40738ea00dbd111cd5cc3eb5)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Update `colors.bg`
  semantic css value to use `colors.neutral.1` and `colors.fg` to use
  `colors.neutral.12` instead of setting them as `black` and `white`

- [#648](https://github.com/commercetools/nimbus/pull/648)
  [`3dca992`](https://github.com/commercetools/nimbus/commit/3dca992703186af8c45a57ed16402f19bb8cfd5f)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Fix cross-chunk
  circular dependencies by importing directly from implementation files

  Previously, components importing from other components' barrel exports
  (index.ts) created circular chunk dependencies during the build process. This
  has been fixed by updating all cross-component imports to import directly from
  implementation files (e.g., `button.tsx`, `button.types.ts`) instead of barrel
  exports.

  Changes:
  - Updated 29 cross-component imports across 15 files in components and
    patterns directories
  - Added comprehensive documentation about the cross-chunk import pattern in
    docs/component-guidelines.md and docs/file-type-guidelines/main-component.md
  - Clarified vite.config.ts warning suppression to specifically target
    intentional compound component barrel export patterns
  - Added inline documentation in vite.config.ts explaining the relationship
    between build configuration and import requirements

  This change prevents potential circular dependency warnings, ensures
  predictable module initialization order, and maintains optimal code splitting
  behavior.

- [#683](https://github.com/commercetools/nimbus/pull/683)
  [`2807ffe`](https://github.com/commercetools/nimbus/commit/2807ffe14e5287eaace93622cca71c719bd27884)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Create NumberInputField

- [#664](https://github.com/commercetools/nimbus/pull/664)
  [`7fb5136`](https://github.com/commercetools/nimbus/commit/7fb5136ce4748e35aa5fbe4fa6a35664d7ab6b63)
  Thanks [@misama-ct](https://github.com/misama-ct)! - removed unnecessary
  tabIndex property from Card

- [#655](https://github.com/commercetools/nimbus/pull/655)
  [`bf19ab6`](https://github.com/commercetools/nimbus/commit/bf19ab6376c825292a1a7584afd943412e09f080)
  Thanks [@misama-ct](https://github.com/misama-ct)! - fix an issue with card
  backgrounds in dark-mode

- [#693](https://github.com/commercetools/nimbus/pull/693)
  [`23a7c3f`](https://github.com/commercetools/nimbus/commit/23a7c3fd10efea25194e5826d16cf3f02d0dc264)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Change internal layout
  strategy of Alert component

- [#649](https://github.com/commercetools/nimbus/pull/649)
  [`edc52bd`](https://github.com/commercetools/nimbus/commit/edc52bd01e948d450cfca9a7514e779b06acb28d)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Update docs image
  for TagGroup in use.

- Updated dependencies
  [[`f92fb51`](https://github.com/commercetools/nimbus/commit/f92fb515479f0565429f8bbfc0749f2aea5fbc12),
  [`f9d25d6`](https://github.com/commercetools/nimbus/commit/f9d25d63692b0854aca6a6633f3674274a4e1d09),
  [`04a8510`](https://github.com/commercetools/nimbus/commit/04a8510051585cfa67dcf64e141bccce6749d625)]:
  - @commercetools/nimbus-icons@2.2.0
  - @commercetools/nimbus-tokens@2.2.0

## 2.1.0

### Minor Changes

- [#531](https://github.com/commercetools/nimbus/pull/531)
  [`3312d94`](https://github.com/commercetools/nimbus/commit/3312d945d07ba79bdd79594f63accda3e81fe336)
  Thanks [@ddouglasz](https://github.com/ddouglasz)! - implement data table
  manager design and functionality.

- [#563](https://github.com/commercetools/nimbus/pull/563)
  [`5cc6790`](https://github.com/commercetools/nimbus/commit/5cc6790b12218c96b94e5c6bff71d9c4c2b2d75d)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Add IntlProvider to
  NimbusProvider

- [#547](https://github.com/commercetools/nimbus/pull/547)
  [`205af3a`](https://github.com/commercetools/nimbus/commit/205af3a3eebfbc4a0bbcf990fc13cea56a0fc178)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Stop packaging slate,
  slate-hyperscript, slate-history, and slate-react in nimbus directly, and
  specify them as peer dependencies instead

- [#520](https://github.com/commercetools/nimbus/pull/520)
  [`77ee9f2`](https://github.com/commercetools/nimbus/commit/77ee9f2888d84c921fc54486cdf1ce7b8233ad6b)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Added a
  TextInputField pattern component - a pre-composed field that integrates
  TextInput with FormField for common use cases.

### Patch Changes

- [#577](https://github.com/commercetools/nimbus/pull/577)
  [`f83b57f`](https://github.com/commercetools/nimbus/commit/f83b57f4c4378c2c0928bad0681441d342a3a1a8)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Add patterns directory
  to package entrypoint

- [#579](https://github.com/commercetools/nimbus/pull/579)
  [`ef90e9c`](https://github.com/commercetools/nimbus/commit/ef90e9c284c3db3dafe830ac4f9258edcafd8bdd)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Fixes bug in
  DraggableList where list does not update when external items array changes

- [#536](https://github.com/commercetools/nimbus/pull/536)
  [`29cc2d7`](https://github.com/commercetools/nimbus/commit/29cc2d77a954a15ed64ae6947764690c36ae852b)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Introduce grouped props
  tables and enhanced JSDoc documentation system

- [#620](https://github.com/commercetools/nimbus/pull/620)
  [`7e31d53`](https://github.com/commercetools/nimbus/commit/7e31d53eeb38307bb4fba3559850072cd44b80be)
  Thanks [@misama-ct](https://github.com/misama-ct)! - removed unnecessary
  tabIndex property from Card

- [#598](https://github.com/commercetools/nimbus/pull/598)
  [`bc4a92e`](https://github.com/commercetools/nimbus/commit/bc4a92e731d82f6d81e95d0622a040b7fca83f88)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - TextInput now consumes
  react-aria's InputContext, Button consumes isDisabled from context

- [#636](https://github.com/commercetools/nimbus/pull/636)
  [`3caf3ed`](https://github.com/commercetools/nimbus/commit/3caf3ed62e1c73a9bfdd9a060f97b9bdc1d0b310)
  Thanks [@tylermorrisford](https://github.com/tylermorrisford)! - Introduces
  the date-range-picker-field as a composed, happy-path component.

- [#637](https://github.com/commercetools/nimbus/pull/637)
  [`53882a2`](https://github.com/commercetools/nimbus/commit/53882a200ca72600f35ee5f06a7d1f64b5471082)
  Thanks [@tylermorrisford](https://github.com/tylermorrisford)! - Update
  changeset configuration to prevent unnecessary major version bumps

- [#643](https://github.com/commercetools/nimbus/pull/643)
  [`42124ce`](https://github.com/commercetools/nimbus/commit/42124cedaa62526de6a0eac3744486f00f416e66)
  Thanks [@tylermorrisford](https://github.com/tylermorrisford)! - Changes the
  designated changeset github action and includes the PR title in the release
  workflow.
- Updated dependencies
  [[`42124ce`](https://github.com/commercetools/nimbus/commit/42124cedaa62526de6a0eac3744486f00f416e66)]:
  - @commercetools/nimbus-icons@2.1.0
  - @commercetools/nimbus-tokens@2.1.0

## 2.0.1

### Patch Changes

- [#543](https://github.com/commercetools/nimbus/pull/543)
  [`d20c689`](https://github.com/commercetools/nimbus/commit/d20c68922d99d2f97a0c2fcaebd1e1a8c7101523)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Updates vite type
  resolution settings to colocate types with component code in `/dist`. Ensures
  all utility types are exported in `/dist`. Removes all file extensions from
  exported file paths in indexes for proper type resolution.
- Updated dependencies []:
  - @commercetools/nimbus-tokens@2.0.1
  - @commercetools/nimbus-icons@2.0.1

## 2.0.0

### Minor Changes

- [#454](https://github.com/commercetools/nimbus/pull/454)
  [`5544175`](https://github.com/commercetools/nimbus/commit/5544175895bb994a2fae174cdc471755f27a6ea8)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Add the DateInput
  component to the documentation.

- [#416](https://github.com/commercetools/nimbus/pull/416)
  [`1e9f91c`](https://github.com/commercetools/nimbus/commit/1e9f91c90cd69443ae728bdb73449de4be52e930)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Nimbus components - add
  LocalizedField component

- [#528](https://github.com/commercetools/nimbus/pull/528)
  [`54af439`](https://github.com/commercetools/nimbus/commit/54af439afd6feb1ff0bb960eeb891966c785fdd8)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Spacer component added

- [#488](https://github.com/commercetools/nimbus/pull/488)
  [`5d306d5`](https://github.com/commercetools/nimbus/commit/5d306d594c178be29d0ec2f88f0c4d0baf22233c)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Create ScopedSearchInput
  component

- [#428](https://github.com/commercetools/nimbus/pull/428)
  [`345c857`](https://github.com/commercetools/nimbus/commit/345c85757e11e7a852fed80aeaa547ca1a12af0c)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Dialog component added

- [#477](https://github.com/commercetools/nimbus/pull/477)
  [`02d2f67`](https://github.com/commercetools/nimbus/commit/02d2f67f6d0fa9583d6c0cf4133ec1cf65521780)
  Thanks [@jaikamat](https://github.com/jaikamat)! - create SearchInput
  component

- [#436](https://github.com/commercetools/nimbus/pull/436)
  [`3810148`](https://github.com/commercetools/nimbus/commit/3810148a76d6cf740656c26ca3be057c7952c296)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Create MoneyInput component
  and component custom icon

- [#476](https://github.com/commercetools/nimbus/pull/476)
  [`2b6a44c`](https://github.com/commercetools/nimbus/commit/2b6a44ca3e3c6283e6a54af4dd28cd95120f2d45)
  Thanks [@misama-ct](https://github.com/misama-ct)! - Drawer component added

- [#382](https://github.com/commercetools/nimbus/pull/382)
  [`014f9be`](https://github.com/commercetools/nimbus/commit/014f9be6ec4decb47e249f2d1c5e7f643815540f)
  Thanks [@misama-ct](https://github.com/misama-ct)! - InlineSvg component added

- [#522](https://github.com/commercetools/nimbus/pull/522)
  [`3dcb211`](https://github.com/commercetools/nimbus/commit/3dcb211a0408725add9fc60d9013a4d65b2b2448)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Updated Nimbus and
  i18n package readme files

### Patch Changes

- [#439](https://github.com/commercetools/nimbus/pull/439)
  [`ffe580f`](https://github.com/commercetools/nimbus/commit/ffe580f75ba2b73c1c9888c7a9ec9b8124a6e40c)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Added IntlProvider
  wrapper to docs

- [#539](https://github.com/commercetools/nimbus/pull/539)
  [`31eab19`](https://github.com/commercetools/nimbus/commit/31eab192f4b4b024e08fc89ccfdce87d6aa98a50)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Corrected remaining
  i18n package naming references

- [#501](https://github.com/commercetools/nimbus/pull/501)
  [`978c92c`](https://github.com/commercetools/nimbus/commit/978c92c456aea7f2d714709e8f5c178ea5d4d0ce)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Adds the DraggableList
  component

- [#461](https://github.com/commercetools/nimbus/pull/461)
  [`ddf0e14`](https://github.com/commercetools/nimbus/commit/ddf0e14ceb1e48b8b26346f57de7e62871c37642)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Update Calendar
  documentation.

- [#500](https://github.com/commercetools/nimbus/pull/500)
  [`4ec20b7`](https://github.com/commercetools/nimbus/commit/4ec20b7832c53f1c2dbd9895da7ef275f5c311b7)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Update image for
  Calendar docs.

- [#460](https://github.com/commercetools/nimbus/pull/460)
  [`a64a858`](https://github.com/commercetools/nimbus/commit/a64a858498592264e3bf00a3467f366bf17fe30d)
  Thanks [@jaikamat](https://github.com/jaikamat)! - create CollapsibleMotion
  component

- [#519](https://github.com/commercetools/nimbus/pull/519)
  [`3f078e6`](https://github.com/commercetools/nimbus/commit/3f078e642244e3c4333f24bc5f8a027f4e8d3e3f)
  Thanks [@dependabot](https://github.com/apps/dependabot)! - Update react-intl
  to v7.1.14, add it as dev dependency to nimbus package, make peer dep only 7.x
  instead of specific version"
- Updated dependencies
  [[`3810148`](https://github.com/commercetools/nimbus/commit/3810148a76d6cf740656c26ca3be057c7952c296),
  [`90d6d2a`](https://github.com/commercetools/nimbus/commit/90d6d2af786e697e2f2f6bbbb11c93159105837a)]:
  - @commercetools/nimbus-icons@2.0.0
  - @commercetools/nimbus-tokens@2.0.0

## 1.0.1

### Minor Changes

- [#320](https://github.com/commercetools/nimbus/pull/320)
  [`70dd712`](https://github.com/commercetools/nimbus/commit/70dd712e468534f9f365b0e53e14aa778986c663)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Created SplitButton
  component

- [#309](https://github.com/commercetools/nimbus/pull/309)
  [`c1720ff`](https://github.com/commercetools/nimbus/commit/c1720ffd2cda7868e8a8d94fc435ed7b251ce32e)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Update clear button
  logic for `DatePicker` & `DateRangePicker`

### Patch Changes

- [#314](https://github.com/commercetools/nimbus/pull/314)
  [`7819b65`](https://github.com/commercetools/nimbus/commit/7819b65a9f6259e87f572feb80b87a1b72c0d425)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing

- [#312](https://github.com/commercetools/nimbus/pull/312)
  [`f3ad4b0`](https://github.com/commercetools/nimbus/commit/f3ad4b03a6ef8f6b148a00656498c7fb84d724c3)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing versioning

- [#313](https://github.com/commercetools/nimbus/pull/313)
  [`6377be1`](https://github.com/commercetools/nimbus/commit/6377be12ca25c9df6aec37d6bd676f8a740ddfb9)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing

- [#377](https://github.com/commercetools/nimbus/pull/377)
  [`8fcebaf`](https://github.com/commercetools/nimbus/commit/8fcebaf54e70da3fa68b576d85e9973f7ff814e1)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Update build step to
  handle multiple chakra-ui entrypoints as peer dependencies instead of
  erroneously including them in the build

- [#312](https://github.com/commercetools/nimbus/pull/312)
  [`f3ad4b0`](https://github.com/commercetools/nimbus/commit/f3ad4b03a6ef8f6b148a00656498c7fb84d724c3)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing versioning

- [#331](https://github.com/commercetools/nimbus/pull/331)
  [`1557b64`](https://github.com/commercetools/nimbus/commit/1557b648bd54433129b69c8d27bed7bc228131d7)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Created RichTextInput
  component

- Updated dependencies
  [[`7819b65`](https://github.com/commercetools/nimbus/commit/7819b65a9f6259e87f572feb80b87a1b72c0d425),
  [`f3ad4b0`](https://github.com/commercetools/nimbus/commit/f3ad4b03a6ef8f6b148a00656498c7fb84d724c3),
  [`6377be1`](https://github.com/commercetools/nimbus/commit/6377be12ca25c9df6aec37d6bd676f8a740ddfb9),
  [`f3ad4b0`](https://github.com/commercetools/nimbus/commit/f3ad4b03a6ef8f6b148a00656498c7fb84d724c3)]:
  - @commercetools/nimbus-icons@1.0.1
  - @commercetools/nimbus-tokens@1.0.1

## 1.0.0

### Minor Changes

- [#320](https://github.com/commercetools/nimbus/pull/320)
  [`70dd712`](https://github.com/commercetools/nimbus/commit/70dd712e468534f9f365b0e53e14aa778986c663)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Created SplitButton
  component

- [#309](https://github.com/commercetools/nimbus/pull/309)
  [`c1720ff`](https://github.com/commercetools/nimbus/commit/c1720ffd2cda7868e8a8d94fc435ed7b251ce32e)
  Thanks [@valoriecarli](https://github.com/valoriecarli)! - Update clear button
  logic for `DatePicker` & `DateRangePicker`

### Patch Changes

- [#314](https://github.com/commercetools/nimbus/pull/314)
  [`7819b65`](https://github.com/commercetools/nimbus/commit/7819b65a9f6259e87f572feb80b87a1b72c0d425)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing

- [#312](https://github.com/commercetools/nimbus/pull/312)
  [`f3ad4b0`](https://github.com/commercetools/nimbus/commit/f3ad4b03a6ef8f6b148a00656498c7fb84d724c3)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing versioning

- [#313](https://github.com/commercetools/nimbus/pull/313)
  [`6377be1`](https://github.com/commercetools/nimbus/commit/6377be12ca25c9df6aec37d6bd676f8a740ddfb9)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing

- [#377](https://github.com/commercetools/nimbus/pull/377)
  [`8fcebaf`](https://github.com/commercetools/nimbus/commit/8fcebaf54e70da3fa68b576d85e9973f7ff814e1)
  Thanks [@ByronDWall](https://github.com/ByronDWall)! - Update build step to
  handle multiple chakra-ui entrypoints as peer dependencies instead of
  erroneously including them in the build

- [#312](https://github.com/commercetools/nimbus/pull/312)
  [`f3ad4b0`](https://github.com/commercetools/nimbus/commit/f3ad4b03a6ef8f6b148a00656498c7fb84d724c3)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Testing versioning

- [#331](https://github.com/commercetools/nimbus/pull/331)
  [`1557b64`](https://github.com/commercetools/nimbus/commit/1557b648bd54433129b69c8d27bed7bc228131d7)
  Thanks [@jaikamat](https://github.com/jaikamat)! - Created RichTextInput
  component

- Updated dependencies
  [[`7819b65`](https://github.com/commercetools/nimbus/commit/7819b65a9f6259e87f572feb80b87a1b72c0d425),
  [`f3ad4b0`](https://github.com/commercetools/nimbus/commit/f3ad4b03a6ef8f6b148a00656498c7fb84d724c3),
  [`6377be1`](https://github.com/commercetools/nimbus/commit/6377be12ca25c9df6aec37d6bd676f8a740ddfb9),
  [`f3ad4b0`](https://github.com/commercetools/nimbus/commit/f3ad4b03a6ef8f6b148a00656498c7fb84d724c3)]:
  - @commercetools/nimbus-icons@1.0.1
  - @commercetools/nimbus-tokens@1.0.1
