# Tasks

The code was written before this change was recorded. Each task names the
check that confirms it. "Browser" means Playwright on the docs dev server
(December 2, 2026). Unit test runs on the same day: docs app 16 files and 110
tests, `@commercetools/nimbus-docs-build` 12 files and 74 tests,
`@commercetools/nimbus-mcp` 14 files and 345 tests, all passed.

## 1. Design Tokens pages

- [x] 1.1 Replace `ColorScales` with `ColorPalettes` (one palette at a time, groups, `?palette=` in the URL) and add `ColorSteps`, and verify in the browser that the Colors page renders both, with two radio groups and copy buttons, without console errors
- [x] 1.2 Add one demo for each other token group (`SpacingScale`, `SizesScale`, `RadiiScale`, `BordersScale`, `ShadowsScale`, `BlursScale`, `CursorsScale`, `ZIndexScale`, `AspectRatiosScale`, `BreakpointsScale`, `TypographyScale`, `AnimationsScale`) with the shared `TokenTable`, `TokenPicker` and `CopyButton`, and verify in the browser that each of the 13 token pages renders with copy buttons and without console errors
- [x] 1.3 Add `MotionPlayground` to the Animations page and remove the old animation demos, `GenericTokenTableDemo` and `preferPxAtom`, and verify that the Animations page renders the playground and that `rg` finds no use of the removed names in `apps/docs/src`
- [x] 1.4 Update the component map in `components/index.tsx` and verify that the docs app type check (`pnpm --filter docs exec tsc --noEmit -p .`) exits 0

## 2. Titles, URLs and links

- [x] 2.1 Split PascalCase labels into words in `menuToPath` and verify with `sluggify.spec.ts`
- [x] 2.2 Use the component name as title and menu label on component pages, and verify in the browser that search results show `IconButton`, `ToggleButton` and `SplitButton`
- [x] 2.3 Redirect old paths without dashes (`findMovedPath` in `dynamic-route.tsx`), and verify in the browser that `/components/layout/defaultpage/dev` opens `/components/layout/default-page/dev`
- [x] 2.4 Report links to unknown pages as build warnings (`find-unknown-links.ts`, `validate-content.ts`), and verify with `find-unknown-links.spec.ts` and a docs build without such warnings
- [x] 2.5 Keep MCP titles and search working with the new titles (`relevance.ts`, `list-components.spec.ts`) and add the changeset `pascal-case-component-titles` (minor for `@commercetools/nimbus-mcp`), and verify with the MCP unit tests

## 3. Code blocks

- [x] 3.1 Add `remarkCodeTabs` and `CodeTabs` with a label shared through `codeTabsLabelAtom`, and verify with `remark-code-tabs.spec.ts` and in the browser: on the Installation page, selecting "npm" in one group selects it in all three groups and saves it in localStorage
- [x] 3.2 Keep code tab labels as `[Label]` lines in MCP responses, and verify with `markdown.spec.ts`
- [x] 3.3 Resolve import lines in live examples from `liveModules` and show an error for other imports, and verify with `resolve-imports.spec.ts`
- [x] 3.4 Document live code blocks and code tabs in `docs/file-type-guidelines/documentation.md` and `apps/docs/CLAUDE.md`, and verify that the documented `tab="pnpm"` example renders as tabs on the Installation page

## 4. Start page

- [x] 4.1 Replace the showcase, stats band and destination cards with `Hero` and `SectionCards`, and verify with `section-routes.spec.ts`, `count-pages-below.spec.ts` and in the browser: six cards (Components, Patterns, Design Tokens, Style Props, Icons, Hooks) in this order, each with an illustration and a page count, and no table of contents

## 5. Sidebar

- [x] 5.1 Add `shapeNavigation` and `navigationConfig` (hidden, merged, relabeled routes; groups without a page as text; order, then label without regard to case), and verify with `shape-navigation.spec.ts` and in the browser: the sidebar on a Blurs page has no "Other" entry, and the current page link has `aria-current="page"`

## 6. Icons page

- [x] 6.1 Search by words of the name, keywords and categories, show the matched keyword and remove the tag bar, and verify with `search-icons.spec.ts` and in the browser: the Icons page renders without console errors

## 7. Quotes and Export Stats

- [x] 7.1 Render all quotes as a Nimbus `Alert`, with color, icon and title for GitHub alert markers, and verify with `blockquote.spec.ts`
- [x] 7.2 Show the doc pages and required source files of each export and filter by lifecycle state, and verify with `resolve-source-files.spec.ts` and in the browser: the Export Stats page has the Overview, Guidelines, Implementation, Accessibility, Stories, Illustration and Types file columns, and the lifecycle filter changes the rows

## 8. Integration

- [x] 8.1 Run `pnpm openspec validate --all --strict` and verify it passes

## Workflow follow-up

- Archive this change after the pull request is merged, so the delta spec
  updates `openspec/specs/docs-app/spec.md`.
