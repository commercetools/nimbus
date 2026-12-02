# Design

## Context

See proposal.md for the reasons. The code for this change exists already: it
was built on the branch `misama-ct/component-illustrations`, together with the
changes `add-component-illustrations`, `redesign-doc-page-rendering`,
`add-related-docs-property` and `use-nimbus-components-in-docs-app`. This
document records the decisions that the code made.

Constraints:

- The docs app reads all pages from the route manifest that
  `@commercetools/nimbus-docs-build` writes. Routes come from the `menu` front
  matter through `menuToPath`.
- The MCP server (`@commercetools/nimbus-mcp`) builds its index from the same
  MDX files, so a change to titles or code blocks also changes its responses.
- `use-nimbus-components-in-docs-app` already modifies the `docs-app`
  requirement "Navigation System". This change adds new requirements instead
  of modifying it a second time.

## Goals / Non-Goals

**Goals:**

- Make the `docs-app` spec describe the app as it is on this branch.
- Keep every existing page URL working, also the ones that changed.

**Non-Goals:**

- New content sections. A Learn and a Foundations section were built and then
  removed again on this branch; they are not part of this change.
- The top bar at narrow widths (still cut off; see
  `use-nimbus-components-in-docs-app`, design decision 6).

## Decisions

### 1. One change for several docs areas

The areas (token pages, titles, code tabs, start page, sidebar, icons, quotes,
stats page) were built on one branch, and all of them change only the
`docs-app` capability. One change with one delta spec is easier to review and
archive than eight small ones. Alternative: one change per area. Rejected,
because the work is done and eight changes would repeat the same context.

### 2. Separate words for PascalCase labels, with a redirect

`menuToPath` now puts a space before each capital letter that follows a lower
case letter or a digit, then slugifies. So `IconButton` and `Icon button` give
the same segment, `icon-button`. Component pages could switch their title to
the component name without a URL change.

Labels that were already PascalCase (for example `DefaultPage`) used to give
one word (`defaultpage`), so their URL changed. The catch-all route compares
the path with every route without dashes and redirects to the longest match,
keeping a tab suffix (`findMovedPath` in `dynamic-route.tsx`). The link check
(decision 3) uses the same comparison, so old links in the content do not
cause warnings.

Alternative: keep one-word segments for PascalCase labels. Rejected, because
then the new component titles would change the URLs of many more pages.

### 3. Unknown links are warnings, unknown related ids are errors

`findUnknownInternalLinks` reads Markdown links in the text of each page and
tab. A link to an unknown page is a warning. Before this change the validation
found these links and did nothing with them. The commit that added the check
(257311ca9) does not record why it chose a warning over an error. An unknown id
in `related` fails the build (`add-related-docs-property`). If a broken link
should fail the build later, only the severity in `validate-content.ts` has to
change.

### 4. Code tabs as a remark plugin

`remarkCodeTabs` groups two or more labeled code blocks in a row into one
`CodeTabs` element and removes `tab="…"` from the meta string. It runs before
`remarkLiveCode`, so a label such as `tab="deliver"` is not read as the `live`
flag. `CodeTabs` renders the Nimbus `Tabs`. The chosen label is stored with
`atomWithStorage` in localStorage, so all groups with that label follow it on
every page.

The MCP server keeps each label as a `[Label]` line before the code, so an AI
client still sees which code belongs to which package manager.

### 5. Resolve imports instead of removing them

Live examples used to have their import lines removed, so an example could not
show what an app must import, and an icon could not be imported next to a
Nimbus component with the same name (`Menu`). `resolveImports` now turns each
import into a lookup in a fixed list of modules (`liveModules` in
`live-code-editor.tsx`). An import from any other module throws an error that
the preview shows, instead of being removed without a word.

### 6. Shape the sidebar at runtime

`shapeNavigation` builds the sections from the menu tree and applies
`navigationConfig` (hidden, merged and relabeled routes). It runs in
`menuAtom`, so the front matter and the URLs stay the same. Alternative: move
or rename the MDX files and their `menu` front matter. Rejected, because that
changes URLs and search categories for a change that is only about the menu.

### 7. Token demos with shared parts

Each token page has its own demo component (`*Scale`), built from shared parts:
`TokenTable` (name with a copy button, the columns of the caller),
`TokenPicker` (a radio group of token chips) and `CopyButton`. The Colors page
shows one palette at a time instead of all of them, and keeps the chosen
palette in the URL (`?palette=red`), so a view can be shared.

### 8. Start page from section pages

`SectionCards` uses the same `DocumentCard` as the category overviews, so the
title, description and illustration of each card come from the section page.
The list of sections is fixed in `SECTION_PATHS`. A path that is not in the
manifest is left out, so a renamed section removes its card instead of
breaking the page.

### 9. Icon search on committed metadata

The search reads `icon-meta.generated.json` (names, keyword tags, categories,
popularity). `pnpm --filter docs sync:icon-meta` writes it from Google's
metadata feed for the Material icons, joined with the icons that
`@commercetools/nimbus-icons` ships, and the hand-written metadata of the custom
icons. The file is committed, so the docs build does not need the network.

## Risks / Trade-offs

- [Old URLs of PascalCase labels] → The redirect keeps them working. It only
  matches when the path without dashes equals a route, so it cannot send a
  reader to an unrelated page.
- [A wrong link in the content does not fail the build] → The build prints a
  warning with the file and the path. The docs build on this branch prints no
  such warning.
- [The icon metadata gets out of date after an icon update] → Run
  `sync:icon-meta` after `build:icons`, as the script header says. An icon
  without metadata is still found by its name.
- [The MCP titles change] → Published as a minor version of
  `@commercetools/nimbus-mcp` (changeset `pascal-case-component-titles`). A
  search for the spaced form still finds the component.

## Migration Plan

No migration. Old URLs redirect. To roll back, revert the branch; the route
manifest is generated at build time.
