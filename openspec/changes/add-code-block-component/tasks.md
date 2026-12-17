> This list replaces the task list of an earlier, unreleased single-component
> version on this branch. Reuse existing code, stories and docs where the task
> says so.

## 1. Engine (Layer 1)

- [x] 1.1 In `packages/nimbus/package.json`, add `refractor` (`^5.0.0`, through
      the `utils` catalog) and run `pnpm install`. `prism-react-renderer` is
      removed in 4.9, together with the first-version code that imports it.
- [x] 1.2 Create `code-block/highlighter/code-highlighter.types.ts` with
      `CodeToken`, `CodeLine`, `CodeHighlighter`, the grammar type for
      `additionalLanguages` and `CodeLineSelection`, each with JSDoc.
- [x] 1.3 Create `code-block/highlighter/create-prism-highlighter.ts`: the
      shared `refractor/core` registry with a separate language and alias list
      per highlighter, the 14 default languages, the default aliases, `plaintext`/`text`/`txt` as no highlighting,
      `additionalLanguages`, `aliases`, `resolveLanguage`, and a hast-to-lines
      conversion that splits multi-line text nodes and keeps the token types of
      all ancestor elements.
- [x] 1.4 Keep the default language ids in one list that
      `createPrismHighlighter` uses (public surface: task 11.1).
- [x] 1.5 Create `code-block/highlighter/code-highlighter-provider.tsx` with its
      context and a shared default highlighter; it renders no DOM element; set
      `displayName`.
- [x] 1.6 Unit tests (`create-prism-highlighter.spec.ts`): lines reproduce the
      input, a three-line block comment is split per line, bash code gets
      non-plain tokens, `sh` resolves to bash, unknown and plain languages
      return plain tokens, `additionalLanguages` adds Java, two highlighters are
      isolated, no global object changes, an unterminated string does not throw.

## 2. Shared utilities and hooks

- [x] 2.1 `code-block/utils/normalize-lines.ts`: split on `\r\n`, `\n`, `\r`;
      drop one trailing line break. Unit tests for CRLF, CR, trailing newline,
      empty string.
- [x] 2.2 `code-block/utils/line-selection.ts`: turn a `CodeLineSelection` into
      a set of displayed line numbers (inclusive ranges, ignore non-integers and
      reversed ranges) and group marked lines into contiguous runs. Unit tests.
- [x] 2.3 `code-block/utils/highlight-words.ts`: split token runs at exact,
      case-sensitive word matches, also across token borders, and keep token
      types. Unit tests.
- [x] 2.4 `code-block/hooks/use-highlighted-lines.ts`: memoize by code, language
      and highlighter; for Promise results render plain lines first, keep the
      last highlighted result while a new one is pending, and discard outdated
      results. Unit tests with a fake async highlighter.

## 3. Recipe, slots and types

- [x] 3.1 Rewrite `code-block.recipe.ts` (slot recipe `nimbusCodeBlock`): slots
      for root, header, title, languageLabel, actions, trigger, content, pre,
      code, line, lineNumber, marker, prompt, lineContent, expandTrigger,
      footer; token-class → CSS variable mapping from design Decision 3
      including `inserted`/`deleted`; highlighted start-edge bar and background;
      added/removed backgrounds; actions inside content in a column next to the
      scroll area; gutter width in `ch` (set by `Content`); wrap styles; `user-select: none` on
      numbers, prompts, markers and announcement text; extended 44×44px hit area
      for triggers; `size` `sm`/`md`. Keep the existing contrast notes.
- [x] 3.2 Confirm the recipe is still registered as `nimbusCodeBlock` in
      `packages/nimbus/src/theme/slot-recipes/index.ts`, then run
      `pnpm --filter @commercetools/nimbus build-theme-typings`.
- [x] 3.3 Rewrite `code-block.slots.tsx` for the new slots, each with a
      `SlotComponent` return type.
- [x] 3.4 Rewrite `code-block.types.ts` with the four-layer type structure:
      recipe props, slot props, helper types, and the props of every part, with
      JSDoc and `@default` tags.

## 4. CodeBlock parts (Layer 2)

- [x] 4.1 `code-block.context.ts`: Root context; and
      `hooks/use-code-block-context.ts`: a `useCodeBlockContext(partName)` hook
      that throws an error naming the part when used outside `CodeBlock.Root`.
- [x] 4.2 `components/code-block.root.tsx`: `section`, a `role="region"` only
      when named (`aria-label`, then `Title`); element ids; highlighter from the provider; line normalization;
      expanded state (controlled and uncontrolled); one polite live region;
      recipe and style prop split.
- [x] 4.3 `components/` for `Header`, `Title` (registers its id for
      `aria-labelledby`), `LanguageLabel` (`aria-hidden`, defaults to the
      language), `Actions` (placement depends on whether it is inside `Header`
      or `Content`) and `Footer`.
- [x] 4.4 `components/code-block.content.tsx`: focusable `pre` (`tabIndex={0}`)
      and `code`; token spans with type classes and React text children; line
      numbers with `startLineNumber`; highlighted, added and removed lines with
      precedence; `+`/`−` marker column only when needed; visually hidden
      start/end text per run; word highlights with `mark`; `prompt` and
      `outputLines`; `wrapLongLines`; only the first `maxLines` lines while
      collapsed; content id for `aria-controls`.
- [x] 4.5 `components/code-block.copy-trigger.tsx`: icon button "Copy code";
      copies `text ?? code` with the Clipboard API and an `execCommand`
      fallback (a manual-copy prompt counts as a failure); `onCopy`, `onCopyError`, `timeout` (default 2000);
      icon swap; "Copied" and "Copy failed" announcements; state survives `code`
      updates. Reuse the copy logic of the first version.
- [x] 4.6 `components/code-block.download-trigger.tsx`: icon button "Download
      code"; `fileName`, `mimeType`, `text`, `onDownload`; uses `Blob` and
      object URLs only on press.
- [x] 4.7 `components/code-block.expand-trigger.tsx`: renders only when
      collapsible; localized "Show more" / "Show less" or `children`;
      `aria-expanded` and `aria-controls`; focus stays on the button.
- [x] 4.8 Make `code-block.tsx` exports only, with `Root` first and JSDoc for
      every part; add `components/index.ts`; set `displayName` on every part.
- [x] 4.9 Delete the static `PrismTheme` in `code-block.constants.ts` and any
      other code from the first version that is no longer used; remove
      `prism-react-renderer` from `packages/nimbus/package.json` and run
      `pnpm install`.

## 5. i18n

- [x] 5.1 Extend `code-block.i18n.ts` with `copyFailed`, `downloadCode`,
      `showMore`, `showLess`, `highlightedLinesStart`, `highlightedLinesEnd`,
      `addedLinesStart`, `addedLinesEnd`, `removedLinesStart`,
      `removedLinesEnd`, next to `copyCode` and `copied` (12 messages).
- [x] 5.2 Run `pnpm extract-intl` and confirm the generated files and `en`
      defaults.

## 6. CodeBlock stories and tests

- [x] 6.1 Move the existing stories in `code-block.stories.tsx` to the compound
      API and keep every scenario they cover today.
- [x] 6.2 Add play functions for engine behavior: bash highlighting, alias,
      unknown language, custom provider, async highlighter (plain text first,
      then tokens; outdated result discarded).
- [x] 6.3 Add play functions for safety, theming and semantics: injected markup
      stays text, empty code, no `style` attribute on tokens, dark mode, region
      name order (`aria-label`, `Title`, default), hidden language label, no
      name on `code`, locale `de`, no prop leakage.
- [x] 6.4 Add play functions for keyboard and layout: Tab reaches the header
      copy button before the `pre`, no stray `tabIndex`, Enter and Space
      activate every trigger, visible focus, floating actions inside content do
      not cover the first line, long line in a 400px container.
- [x] 6.5 Add play functions for lines: trailing newline, CRLF copied as given,
      offset numbers, equal code start position for lines 9 and 10 (bounding
      boxes), `user-select: none` on numbers, prompts, markers and announcement
      text, ranges, invalid selections, diff markers, one announcement pair per
      run, word highlight across tokens, prompt with output lines, wrapped line
      with one line number.
- [x] 6.6 Add play functions for actions: copy success, custom copy text, reset
      after `timeout`, Clipboard API fallback, copy failure (mocked clipboard), download (spy on object
      URL and anchor click), expand collapsed/expanded with `aria-expanded`,
      `aria-controls` and focus, copy while collapsed copies all lines, 44×44px
      hit area for `sm` triggers.
- [x] 6.7 Add play functions for streaming: scroll position kept when code
      grows, copy state kept across updates, unterminated string renders.
- [x] 6.8 Mark the visual stories for Chromatic (sizes, light/dark, diff,
      highlighted lines, wrap, collapsed) following
      `docs/chromatic-visual-testing.md`.

## 7. Patterns (Layer 3)

- [x] 7.1 Create `packages/nimbus/src/patterns/code/index.ts` and export it from
      `packages/nimbus/src/patterns/index.ts`.
- [x] 7.2 `patterns/code/code-snippet/`: `.tsx`, `.types.ts`, `.stories.tsx`
      with play functions for every scenario in
      `specs/nimbus-code-snippet/spec.md`, `.mdx`, `.dev.mdx`, `.docs.spec.tsx`,
      `index.ts`. Reuse docs content from the first version.
- [x] 7.3 Confirm that no pattern folder contains a `.recipe.ts` or `.slots.tsx`
      file.

## 8. Documentation

- [x] 8.1 Rewrite `code-block.mdx` for the compound API: start "When to use"
      with a table that points to the pattern; fix the keyboard table so
      it matches DOM order.
- [x] 8.2 Rewrite `code-block.dev.mdx` and `code-block.docs.spec.tsx` with
      composition examples: copy without header, title, diff lines, collapse,
      download, `createPrismHighlighter` with `additionalLanguages`,
      `CodeHighlighterProvider`.
- [x] 8.3 Add `code-block.a11y.mdx` and `code-block.guidelines.mdx` following
      the existing component docs files (for example `tabs.a11y.mdx`,
      `tabs.guidelines.mdx`).
- [x] 8.4 Link every pattern doc back to `CodeBlock` for custom layouts.
- [x] 8.5 Confirm the docs site lists the new `patterns/code` category; update
      any place that lists pattern categories (skills, commands, guidelines,
      templates).

## 9. Exports and release notes

- [x] 9.1 `code-block/index.ts`: export `CodeBlock`, `CodeHighlighterProvider`,
      `createPrismHighlighter` and the public types (final list: task 11.1).
- [x] 9.2 Confirm `packages/nimbus/src/components/index.ts` and
      `packages/nimbus/src/patterns/index.ts` expose all new exports.
- [x] 9.3 Rewrite `.changeset/add-code-block-component.md` for consumers: the
      `CodeBlock` compound component and the `CodeSnippet` pattern.

## 10. Validation

- [x] 10.1 `pnpm --filter @commercetools/nimbus typecheck:dev` — green.
- [x] 10.2 `pnpm lint` — green.
- [x] 10.3 `pnpm test:unit` for the new utilities, hooks and highlighter —
      green.
- [x] 10.4 `pnpm build`, then `pnpm typecheck:strict` — green.
- [x] 10.5 `pnpm test:storybook` for the four CodeBlock story files
      (`code-block.stories.tsx`, `code-block.actions.stories.tsx`,
      `code-block.highlighting.stories.tsx`, `code-block.lines.stories.tsx`)
      and `code-snippet.stories.tsx` — green.
- [x] 10.6 `pnpm check:package-shape` and `pnpm check:bundle-size` — within the
      gates. The last size measurement (`research.md` §2, 2026-10-10) was taken
      before three patterns were removed and was not repeated afterwards.
- [x] 10.7 Review with the `nimbus-reviewer` agent and fix all findings.

## 11. Beta review follow-ups

- [x] 11.1 Narrow the code block exports to the list in the "Import surface"
      scenario of `specs/nimbus-code-block/spec.md` (default language list
      internal) and rename the grammar type to `PrismLanguageDefinition`;
      verify with `pnpm --filter @commercetools/nimbus typecheck:dev` and by
      comparing `code-block/index.ts` with the scenario.
- [x] 11.2 `CodeBlock.ExpandTrigger` accepts a node or a render function
      `(renderProps: CodeBlockExpandTriggerRenderProps) => ReactNode` and
      exports `CodeBlockExpandTriggerRenderProps`; verify with a play function
      that checks both labels.
- [x] 11.3 Document the token type names that get a color (spec "Token type
      names") in the engineering docs; verify the list matches the recipe.
- [x] 11.4 Rename the token CSS variables to `--code-block-token-*` in the
      recipe and docs; verify that no `--code-token-` remains in
      `packages/nimbus/src` and the dark-mode story passes.
- [x] 11.5 Remove `isDisabled` from the copy, download and expand trigger
      props; verify with `typecheck:dev` and the "No disabled state by default"
      scenario.
- [x] 11.6 Change `onCopyError` to `(error: Error) => void`; verify with a play
      function that the failure callback receives an `Error`.
- [x] 11.7 Document controlled expansion (`isExpanded`, `onExpandedChange`) for
      `CodeSnippet`; verify with a story or docs example that uses it.
- [x] 11.8 Copy leaves out the lines in `outputLines` (spec "Copied text leaves
      out output lines"); verify with play functions for output lines, the
      start number, the `text` prop and the full download.
- [x] 11.9 Match language ids and aliases without regard to letter case,
      including added ones, and show the label as given; verify with unit tests
      for `TSX`, `Json`, `YML` and an added alias.
- [x] 11.10 With an asynchronous highlighter, show new text at once and keep
      the tokens of unchanged lines (spec "Asynchronous highlighters"); verify
      with unit tests using a fake async highlighter, including a rejected
      result.
- [x] 11.11 Document and test the server-rendered region (spec "Region in
      server-rendered HTML"); verify with a test that checks the server HTML
      with `aria-label` and with only a `Title`.
- [x] 11.12 Contrast measured in light and dark mode (WCAG 2.x)
- [ ] 11.13 Light-mode syntax colours (string, number, function, tag, attr,
      operator) and the word-highlight underline meet the contrast requirement;
      colours to be chosen by design
- [ ] 11.14 The shared Nimbus focus ring colour meets 3:1 (separate
      design-system issue, outside this change)
- [x] 11.15 Style props such as `maxH` on `CodeBlock.Content` cap the height
      and the code scrolls inside it (spec "Height cap"); verify with a play
      function that checks height and both scroll directions.
- [x] 11.16 Mark both components as Beta: `lifecycleState: Beta` in the
      `.mdx` files, `@beta` JSDoc tags on the public exports, and the changeset;
      verify on the docs site and in the built `.d.ts`.
- [x] 11.17 Rewrite `code-block.docs.spec.tsx` and `code-snippet.docs.spec.tsx`
      as consumer tasks; verify with `pnpm test:unit` for those files.
- [x] 11.18 Put every `@docs-description` on one line; verify by searching the
      `.docs.spec.tsx` files of both components.
- [x] 11.19 Plain-language pass over the CodeBlock and CodeSnippet docs;
      verify that the docs build and the examples match the specs.
- [x] 11.20 Add `utils/download-text.spec.ts` for the download helper; verify
      with `pnpm test:unit`.
- [x] 11.21 Add JSDoc to the code block hooks in `code-block/hooks/`; verify
      that every exported hook has a JSDoc block.
- [x] 11.22 Align the description of the `copyCode` i18n message with its use
      in every locale file; verify that `pnpm extract-intl` leaves the locale
      files unchanged.
- [x] 11.23 Move the line options (`showLineNumbers`, `startLineNumber`,
      `highlightedLines`, `addedLines`, `removedLines`, `highlightedWords`,
      `prompt`, `outputLines`, `wrapLongLines`) from `CodeBlock.Content` to
      `CodeBlock.Root`; verify with `typecheck:dev`, the stories and the docs
      specs.
- [x] 11.24 Docs specs wrap every render in `NimbusProvider` without a helper;
      split story files share `title` and `component` and type stories with
      `StoryObj<typeof CodeBlock.Root>`; play functions use `userEvent.tab()`
      instead of `element.focus()`.
- [x] 11.25 A failing highlighter gives plain text: a sync throw, a rejected
      Promise (also when no effect runs: server rendering, a discarded render,
      StrictMode) and a result with another number of lines (specs
      "Failing highlighter" and "Asynchronous results"); verify with unit
      tests in `use-highlighted-lines.spec.ts` and a `renderToString` test in
      `code-block.ssr.spec.tsx`.
- [x] 11.26 Copy falls back to the full code only when every line is an output
      line, not when the copied text is empty; verify with unit tests for
      `"\nalice"` with `outputLines={[2]}` and for CRLF code.
- [x] 11.27 Word highlighting finds overlapping occurrences of the same word
      and covers them with one `mark`; verify with unit tests for
      `banana`/`ana` and `aaaa`/`aa`.
- [x] 11.28 Document the light-mode contrast gap in the accessibility docs,
      and how to react to a failed copy in `CodeSnippet`.
- [x] 11.29 Close the highlighting extension points before the first release
      (design Decision 2, "Nimbus owns highlighting"): remove
      `createPrismHighlighter`, `CodeHighlighterProvider`, `CodeHighlighter`,
      `PrismLanguageDefinition`, `CodeLine` and `CodeToken` from the exports;
      verify with `typecheck:dev` and the "Import surface" scenario.
- [x] 11.30 Load Java, PHP and C# (aliases `cs`, `dotnet`) on demand, each
      grammar as its own chunk, plain text on the server (specs "Languages
      loaded on demand" and "Loading a grammar"); verify with unit tests for
      loading once, retrying after a failed load and server rendering, the
      `OnDemandLanguage` story, and the chunks in `dist/chunks` after `pnpm
      build`, with `check:bundle-size`, `check:bundler-compat` and
      `check:package-shape`.
- [x] 11.31 Render code that needs an on-demand grammar as plain text on the
      server and while hydrating, load the grammars of Markdown fences in
      on-demand languages, and forget a load whose grammar fails to register
      (specs "Server rendering and hydration with grammars loaded on demand",
      "Markdown fences in languages loaded on demand" and "Loading a
      grammar"); verify with `hydrateRoot` tests that report no mismatch after
      the grammar has loaded, unit tests for fences, `bundledOnly` and a
      failed registration, a test that the listed aliases match each grammar,
      and the server HTML in `code-block.ssr.spec.tsx`.

## Follow-up changes (not tracked in this change)

- Nimbus `Markdown` renders code fences with `CodeBlock` and maps fence meta
  (`{1,3-4}`, `/word/`) to the line options of `Root`.
- The Nimbus docs app replaces `react-syntax-highlighter` with `CodeSnippet`.
