## Why

Nimbus has an inline `Code` component but no way to show a block of source code
with syntax highlighting. Products build their own: the dashboard has two
`CodeSnippet` stand-ins (one says it exists because Nimbus `CodeBlock` "didn't
make it into the published bundle"), merchant-center-frontend shows JSON, curl
commands and multi-language snippets with hand-made `pre` blocks, and Nimbus
`Markdown` renders code fences as plain text while its docs promise "a richer
`CodeBlock`" as a fast-follow. See `research.md` for the evidence.

## What Changes

The code block has three layers, following the Component vs Pattern split in
`docs/file-type-guidelines/component-vs-pattern.md`:

- **Layer 1 — highlighting engine (internal).** Nimbus turns code into lines
  of typed tokens with `refractor` (Prism grammars): 14 languages in the
  bundle, including `bash`, `diff` and `http`, and Java, PHP and C# loaded on
  demand. Language names ignore letter case. Nothing of the engine is
  exported: consumers do not install or configure a highlighting library, and
  a team that needs another language asks the Nimbus team.
- **Layer 2 — `CodeBlock` compound component** (`src/components/code-block/`).
  Parts: `CodeBlock.Root`, `.Header`, `.Title`, `.LanguageLabel`, `.Actions`,
  `.CopyTrigger`, `.DownloadTrigger`, `.Content`, `.ExpandTrigger`, `.Footer`.
  Capabilities: copy and download anywhere in the block, a title that names the
  region (a block is a landmark only when named), line numbers, line ranges,
  added/removed lines, word highlight, command prompts with output lines (output
  lines are left out when copying), wrap long lines, maximum lines with
  expand/collapse, and safe updates for streamed code.
- **Layer 3 — pattern** (`src/patterns/code/`), with a flat-props API and no
  own recipe:
  - `CodeSnippet` — the default snippet: title, language label, copy and
    download buttons, footer, line numbers with a start number, highlighted,
    added and removed lines, word highlights, wrapping, and `maxLines` with
    expand/collapse (controlled or uncontrolled).
- Both `CodeBlock` and `CodeSnippet` ship as Beta.

## Capabilities

### New Capabilities

- `nimbus-code-block`: the highlighting engine interface, the default Prism
  highlighter, the highlighter provider, and the `CodeBlock` compound component
  with all its parts.
- `nimbus-code-snippet`: the `CodeSnippet` pattern.

### Modified Capabilities

(none)

`nimbus-code` (the existing inline `Code` component) and `nimbus-markdown` are
unchanged.

## Impact

- **New code**: `packages/nimbus/src/components/code-block/` (compound
  component, internal highlighter) and `packages/nimbus/src/patterns/code/`
  (one pattern), with stories, docs and consumer tests.
- **Dependencies**: add `refractor` `^5.0.0` (utils catalog) to
  `packages/nimbus/package.json`. It is bundled into the Nimbus dist, so
  consumers do not install it. Measured engine size: 24.1 KB gzip with 14
  languages (`research.md` §2); Java, PHP and C# are separate chunks. `pnpm
  check:bundle-size` and `pnpm check:package-shape` apply.
- **Exports**: from the components barrel, `CodeBlock` and the types
  `CodeBlockRootProps`, `CodeBlockHeaderProps`, `CodeBlockTitleProps`,
  `CodeBlockLanguageLabelProps`, `CodeBlockActionsProps`,
  `CodeBlockCopyTriggerProps`, `CodeBlockDownloadTriggerProps`,
  `CodeBlockContentProps`, `CodeBlockExpandTriggerProps`,
  `CodeBlockExpandTriggerRenderProps`, `CodeBlockFooterProps` and
  `CodeLineSelection`; from the patterns barrel, `CodeSnippet` and
  `CodeSnippetProps`.
- **Theme**: new `nimbusCodeBlock` slot recipe, registered in
  `packages/nimbus/src/theme/slot-recipes/index.ts`.
- **i18n**: 12 new `Nimbus.CodeBlock.*` messages (copy, copied, copy failed,
  download, show more, show less, and start/end texts for highlighted, added and
  removed lines); requires `pnpm extract-intl`.
- **Changeset**: a minor changeset that introduces `CodeBlock` (Beta) and
  `CodeSnippet` (Beta).
- **Not changed here** (follow-up changes): Nimbus `Markdown` using `CodeBlock`
  for fences, and the Nimbus docs app replacing `react-syntax-highlighter`.
