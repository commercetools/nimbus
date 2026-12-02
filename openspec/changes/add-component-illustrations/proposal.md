# Proposal

## Why

The docs overview pages show every component as a text card with a generic
icon. Components are hard to tell apart at a glance. A drawn picture for every
component makes the overview easier to scan. Without a rule and a test,
pictures would be missing for new components and would drift apart in style.

## What Changes

- Add one 96×96 SVG illustration for every component, derivative and pattern
  that has a main doc page (107 in total).
- Add illustrations for docs pages that are not a component or pattern, such
  as Design Tokens and its sub-pages (23 in total, in
  `packages/nimbus/src/docs/illustrations/`). A page selects one with the
  optional `illustration` front matter field. The docs build fails for a name
  that has no source.
- Add a small drawing kit (not published) so every illustration has the same
  look: Nimbus colors, Nimbus corner radii, light and dark mode, CSS variables
  only.
- Add a generator that renders each `.illustration.ts` source to an SVG for the
  docs app (build output, not committed), and a contact-sheet tool to review them.
- Add a unit test that fails when a component has no illustration, when an
  SVG is out of date, or when a source or SVG breaks the rules.
- Show the illustration on the docs overview cards (grid and list). A
  category card shows the illustrations of the pages below it. Search results
  show the illustration of their page too.
- Add a writing guideline, a skill, and updates to the existing agents,
  commands and docs, so new components get an illustration.

No consumer-facing API changes. Nothing is added to the npm package.

## Capabilities

### New Capabilities

- `nimbus-illustrations`: coverage, visual language, theme-aware colors,
  sanitizer-safe output and source-only rules for component illustrations.

### Modified Capabilities

- `nimbus-core`: "Consistent File Structure" lists the illustration source as a
  required file.
- `docs-app`: overview cards and search results show the illustration of the
  page.

## Impact

- `packages/nimbus/src/illustration-kit/` (new), `packages/nimbus/scripts/illustrations/` (new),
  `*.illustration.ts` in every component, derivative and pattern folder, and
  `packages/nimbus/src/docs/illustrations/` (new).
- `packages/nimbus/vite.config.ts` (type-declaration exclude), `.gitignore`,
  `scripts/clean.mjs`.
- `packages/nimbus-docs-build` (`illustration` front matter field,
  `illustrations` route field) and `apps/docs` (new `Illustration` and
  `IllustrationCollage`, `CategoryOverview`).
- `.claude/` skills, commands and agents, and `docs/` guidelines.
- No changeset: nothing ships to npm.
