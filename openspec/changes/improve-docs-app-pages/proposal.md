# Proposal

## Why

The docs app on this branch changed in more places than the other open changes
describe. The Design Tokens pages, the start page, the page titles, the code
blocks, the Icons page and the sidebar all work differently now, and the
`docs-app` spec still names a removed component (`<ColorScales>`). This change
records that behavior so the spec matches the app.

The work was done first and is written down here afterwards. Every task is
done; each one names how it was checked.

## What Changes

- **Design Tokens pages.** Every token page has its own demo: the Colors page
  picks one palette at a time and explains the 12 steps, and each other token
  group (spacing, sizes, radii, borders, shadows, blurs, cursors, z-index,
  aspect ratios, breakpoints, typography, animations) shows each token with
  its value, a visual sample and a button that copies the token name. The Animations page adds a
  motion playground. `ColorScales`, the old animation demos and
  `GenericTokenTableDemo` are removed.
- **Component names as titles.** Component pages use the React component name
  as their title and menu label (`IconButton`, not `Icon button`). A PascalCase
  label gives a URL with separate words (`/components/buttons/icon-button`).
  Labels that were PascalCase before gave one word, so their URLs change
  (`/components/layout/defaultpage` is now `/components/layout/default-page`).
  The old URLs redirect to the new ones.
- **Link check.** The docs build reports each link to an unknown page as a
  warning.
- **Code tabs.** Code blocks that follow each other and have a `tab="Label"`
  form one group with tabs. The chosen tab is kept for all groups and pages.
- **Imports in live examples.** A live example can start with the import lines
  of a real app. Each import is looked up in a fixed list of modules; an import
  from another module shows an error.
- **Start page.** The start page shows a hero and one illustrated card for each
  main section, instead of the component showcase, the stats band and the
  destination cards.
- **Sidebar shaping.** A configuration hides the playground pages, merges the
  "Other" token group into its parent and changes two labels. A group without a
  page of its own is text, not a link.
- **Icons page.** The search reads words in the icon name, keywords and
  categories, and shows which keyword matched. The tag bar is removed.
- **GitHub-style quotes.** `> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`
  and `[!CAUTION]` quotes render as a Nimbus `Alert`.
- **Export Stats page.** The table shows for each export which doc pages and
  required source files (stories, illustration, types) exist, and filters by
  lifecycle state.
- **MCP server** (`@commercetools/nimbus-mcp`, minor): component titles use
  the component name, a search for the spaced form still finds the component,
  and code tab labels are kept as a `[Label]` line.

No change to the published `@commercetools/nimbus` package.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `docs-app`:
  - "Interactive Code Examples": import lines are resolved, not removed.
  - "Dynamic Route Resolution": PascalCase labels give separate words, and old
    URLs redirect.
  - "Token Demonstration Components": the color palette browser, the steps
    table, one demo for each token group, the motion playground, and the new
    icon search.
  - "MDX Runtime Evaluation": the list of components that MDX can use.
  - New requirements for code tabs, the start page, sidebar shaping, component
    titles, the link check, GitHub-style quotes and the Export Stats page.

## Impact

- `apps/docs/src/components/document-renderer/` (token demos, frontpage, code
  tabs, `remark-code-tabs`, live code editor, blockquote, nimbus exports list,
  component map)
- `apps/docs/src/components/navigation/menu/` (`shape-navigation.ts`,
  `navigation-config.ts`), `apps/docs/src/atoms/menu.ts`,
  `apps/docs/src/routes/dynamic-route.tsx`
- `packages/nimbus-docs-build` (`sluggify`, `find-unknown-links`,
  `validate-content`, `resolve-source-files`)
- `packages/nimbus-mcp` (titles, search, code tab labels; changeset
  `pascal-case-component-titles`)
- `packages/nimbus/src/**/*.mdx` (titles, menu labels, token pages, start page)
- `apps/docs/CLAUDE.md` and `docs/file-type-guidelines/` (live code blocks and
  code tabs)
