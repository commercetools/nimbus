## Why

The docs pages work, but they look flat and repeat themselves. Looking at the
Button page in the running docs app:

- The header is a title, one line of text and grey tag chips. The component
  illustration is not used there, although every component has one.
- The first heading under the tab bar repeats the tab name ("Overview" under the
  "Overview" tab, "Getting started" under "Implementation").
- Heading sizes and spacing are close to body text, so sections do not stand
  apart.
- Links to design and code resources are hidden in a "Resources" section in the
  page body, and only the Figma link has a front matter field.

## What Changes

- **Page header.** Pages with the `app-frame` layout get a new header: title and
  lifecycle badge, a larger description, a row of resource link buttons, and the
  component illustration on the right when the page has one. The tag chips are
  removed from the header. Tags stay in the front matter and in the search
  index.
- **Resource links.** Add two optional front matter fields, `storybookLink` and
  `githubLink`, next to the existing `figmaLink`. The header shows a link button
  for each field that is set. Fill in both fields for all component pages. The
  body "Resources" sections no longer repeat the Figma, Storybook and GitHub
  links.
- **Resources list.** Add an optional front matter field `resources`: a list of
  external links, each with a `label` and a `link` (React Aria, WAI-ARIA, MDN
  and similar sources). It is set in the main `.mdx` file only. The docs app
  shows it as a "Resources" list at the end of every tab, before the related
  content. The "Resources" sections leave all MDX files: external links move to
  `resources`, links to other Nimbus pages move to `related`. The docs build
  warns about a new "Resources" heading. `get_docs_page` of the MCP server
  returns `resources`. Links inside a sentence stay in the text.
- **View tabs.** Replace the full-width rounded pill with left-aligned underline
  tabs in a larger font. Each tab is as wide as its label. The bar is sticky
  flush under the top bars. It no longer hides when the reader scrolls down.
- **Duplicate heading.** The first `h2` of a view, when its text equals the
  active tab label, is hidden visually but stays in the page for screen readers.
  The table of contents drops that entry and lists its sub-headings at the top
  level.
- **Related content.** The related documents (change
  `add-related-docs-property`) show as a carousel of small cards at the end of
  the page, after the content, on every view. The carousel is a docs app
  component.
- **One scroll area.** The content and the table of contents scroll together in
  one scroll area. The table of contents is sticky instead of a scroll area of
  its own.
- **Content width.** The page fills its column. Only paragraphs and lists are
  limited to `80ch`.
- **Type hierarchy.** Larger `h2` with more space above it and a rule under it,
  a clear size step down for `h3` and `h4`, and body text at 16px with a line
  height of 1.6.
- **Table of contents.** Show only `h2` entries by default. The `h3` entries of
  the section that contains the active heading are shown too. The existing
  active marker (colored rail segment) is kept.
- Update the documentation, skills and commands that describe the front matter
  and the docs page structure.

Not changed: the left navigation, the top bar, the `wide` and `no-sidebar`
layouts (the start page and Icons), the props table, the token demos, and the
published `@commercetools/nimbus` package. The `@commercetools/nimbus-mcp`
package gets the `resources` field in `get_docs_page` (a changeset).

## Capabilities

### New Capabilities

- `docs-page-presentation`: How a documentation page is laid out in the docs
  app: header, related content carousel, view tabs, duplicate heading handling,
  scroll area, content width, type hierarchy and table of contents.
- `docs-resource-links`: The `figmaLink`, `storybookLink` and `githubLink` front
  matter fields, their validation, and how the header shows them.

## Impact

- `apps/docs/src/components/doc-metadata/`: becomes the new page header.
- `apps/docs/src/components/document-renderer/document-renderer.tsx`: header for
  all `app-frame` pages, duplicate heading handling.
- `apps/docs/src/components/view-tabs/view-tabs.tsx`: underline style, larger
  font, flush sticky position.
- `apps/docs/src/components/app-frame/` and `layouts/app-layout.tsx`: one scroll
  area with a sticky table of contents.
- `apps/docs/src/components/carousel/` and `related-documents/`: the carousel of
  related content.
- `apps/docs/src/components/document-renderer/components/base-tags/` (`h2`,
  `h3`, `h4`, paragraph): type hierarchy.
- `apps/docs/src/components/navigation/toc/toc.tsx` and `hooks/useToc`: shorter
  list and promoted sub-headings.
- `packages/nimbus-docs-build/src/schemas/mdx-document.ts` and
  `apps/docs/src/schemas/mdx-document.ts`: new link fields and `resources`
  (both copies).
- About 90 component MDX files: `storybookLink` and `githubLink`.
- `docs/file-type-guidelines/documentation.md`, the `writing-*-documentation`
  skills and `.claude/commands/mdx-from-wireframe.md`: front matter reference.
- The change `use-nimbus-components-in-docs-app` edits nearby files in
  `apps/docs/src` (`app-frame.tsx`, `app-layout.tsx` and others). Both changes
  are implemented on the same branch.
- No change to the published `@commercetools/nimbus` package API. The
  `@commercetools/nimbus-mcp` package needs a changeset for `resources` in
  `get_docs_page`.
