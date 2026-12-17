## Context

Nimbus has an inline `Code` component (`nimbus-code` spec) but no block-level
code display with syntax highlighting. An earlier version on this branch (the
"first version" below) was a single props-driven `CodeBlock` built on
`prism-react-renderer`. It was never released.

`research.md` holds the evidence for this design:

- **Section 1:** features and API shapes of 11 code block components and 8
  highlighting libraries.
- **Section 2:** measured bundle sizes and a synchronous Shiki test.
- **Section 3:** a scan of commercetools repositories. The most common needs are
  copy, formatted JSON, wrap, collapse, and switching between languages with
  download.
- **Section 4:** four defects in the first version.

Constraints:

- WCAG 2.1 AA, with the project rule of 44×44px touch targets
  (`openspec/config.yaml`)
- strict TypeScript
- no inline styles or raw design values; recipes and tokens only
- safe for server rendering
- the bundle-size and package-shape CI gates

## Goals / Non-Goals

**Goals:**

- Cover the needs found in commercetools products with one consistent,
  accessible code block.
- Make the common case easy to find and use, through flat-props patterns.
- Let teams build uncommon layouts from the same parts, through a compound
  component.
- Keep the highlighting engine replaceable inside Nimbus without changing the
  component API.
- Keep the engine at or below the size of `prism-react-renderer` (the engine of
  the first version) while adding `bash`, `diff` and `http`.
- Keep the public surface small for Beta: export only what consumers need to
  compose blocks. Nimbus owns highlighting, so consumers do not install or
  configure a highlighting library.

**Non-Goals:**

- Editing code (that is an editor, not a display component).
- Focus/dim lines, error/warning lines, auto-scroll for logs. Each was found 0–1
  times in our repositories. They can be added later as more line options on
  `Root`.
- Comment notation (`[!code ++]`) or Markdown meta strings (`{1,3-4}`) as an
  API. Props are the API; the Markdown follow-up can map fence meta to props.
- Automatic language detection, virtualization, terminal window frames.
- Highlighters, grammars or aliases supplied by consumers (Decision 2).
- Interactive JSON trees and copyable secret fields: different components
  (`research.md` §3).
- In this change: Markdown using `CodeBlock`, and the docs app switching away
  from `react-syntax-highlighter`. Both are follow-up changes.

## Decisions

### Decision 1: Three layers, using the documented Component vs Pattern split

`docs/file-type-guidelines/component-vs-pattern.md` says components are
"building blocks" and patterns are "convenience wrappers with a flat-props API"
that do "not need [their] own recipe". The code block maps onto that:

| Layer | What                                                               | Where                        |
| ----- | ------------------------------------------------------------------ | ---------------------------- |
| 1     | Internal highlighter (not exported)                                | `src/components/code-block/` |
| 2     | `CodeBlock` compound component                                     | `src/components/code-block/` |
| 3     | `CodeSnippet`                                                      | `src/patterns/code/`         |

All visual treatment lives in the `CodeBlock` recipe, because patterns may not
have their own recipe. A pattern only arranges parts and passes props.

`CodeBlock` follows `compound-components.md`: the main file contains exports
only, and `Root` is the first property.

**Alternatives considered:**

- _Keep the single props-driven component._ Rejected: every layout choice
  becomes a prop (`showHeader`, `showCopyButton`, …). The copy button cannot
  move out of the header, and new needs keep growing the prop list.
- _Make `CodeBlock` itself usable and attach the parts to it with
  `Object.assign`._ Rejected: the team treats this as a legacy approach and does
  not want it repeated.
- _Compound component only, no patterns._ Rejected: most uses are the same few
  layouts, and building them from ten parts every time hurts discoverability and
  consistency.

### Decision 2: Engine — `refractor`, owned by Nimbus

The engine is `refractor` 5 (Prism grammars, output as a hast tree), wrapped by
an internal `createPrismHighlighter`. Measured cost (`research.md` §2):

| Option                                | Gzip     |
| ------------------------------------- | -------- |
| `prism-react-renderer` (first version) | 26.2 KB  |
| `refractor/core` + 14 languages       | 24.1 KB  |
| Shiki core + JS engine + 14 languages | 167.0 KB |

Why `refractor`:

- It is smaller than today and adds `bash`, `diff` and `http`.
- It registers grammars without changing global objects. `prism-react-renderer`
  needs the Prism instance assigned to `global`/`window` to add a language.
- It is synchronous, so code never flashes as plain text, server rendering
  works, and streamed code is simple.
- Its output is a data tree that we render as React elements, so we never use
  `dangerouslySetInnerHTML`.
- It covers the languages our products use (java, php, csharp, properties, yaml,
  markup, graphql, http); only `dotenv` is missing.

Languages in the bundle: tsx, typescript, javascript, jsx, json, css, markup,
bash, yaml, graphql, diff, sql, markdown, http. Languages loaded on demand:
java, php, csharp. Default aliases: `ts`, `js`, `html`,
`xml`, `svg`, `sh`, `shell`, `zsh`, `console`, `terminal`, `curl`, `yml`, `md`,
`gql`, plus `cs` and `dotnet` for csharp. The shell aliases follow the
commercetools docs kit. `plaintext`, `text` and `txt` mean "no highlighting".

- **Letter case.** Language ids and aliases are matched without regard to
  letter case (`TSX`, `Json` and `YML` resolve like their lowercase forms),
  also for the languages that load on demand. Reason: consumers expect `TSX` and
  `tsx` to name the same language. `LanguageLabel` still shows the value as
  given.
- **Language lists are internal.** The language lists are not exported, and
  there is no public `resolveLanguage`. Reason: the smallest public surface for
  Beta. A check for supported languages can be added later without a breaking
  change.

The internal interface (TypeScript sketch; not exported):

```ts
type CodeToken = { content: string; types: readonly string[] };
type CodeLine = readonly CodeToken[];
type CodeHighlighter = {
  /** Returns the canonical language id, or undefined when unsupported. */
  resolveLanguage(language: string): string | undefined;
  /** One entry per line; no token contains a line break. */
  highlight(
    code: string,
    language: string
  ): readonly CodeLine[] | Promise<readonly CodeLine[]>;
};
```

**Nimbus owns highlighting.** The package exports no way to pass a
highlighter, a grammar or an alias. Reason: a consumer who brings a grammar or
an engine also brings its version, and Nimbus cannot version it or keep it
aligned. `refractor` is bundled into the Nimbus dist, so a grammar from the
consumer's own `refractor` would run against another copy. A consumer engine
would have to emit the token names that the recipe colors. A team that needs a
language asks the Nimbus team, and the language is added to the internal list;
the component API does not change.

**Languages loaded on demand.** java, php and csharp are listed in an internal
map of language id → `() => import("refractor/<language>")`. Each grammar is a
separate chunk of the build (for example `dist/chunks/java-*.es.js` and
`.cjs`), so an app downloads only the grammars that it shows. The unminified
grammar files in `refractor@5.0.0/lang` are 1.8 KB (java), 2.7 KB (php) and
4.6 KB (csharp) gzip.

- Until a grammar has loaded, `highlight` returns a Promise and the block shows
  plain text (the asynchronous path below). Afterwards, it is synchronous.
- One load serves every block. A failed load, or a grammar that fails to
  register, is forgotten, so the next highlight tries again.
- On the server and while hydrating, code that needs an on-demand grammar
  renders as plain text, and nothing is loaded (the internal `bundledOnly`
  option). The hook reads this state from `useSyncExternalStore` with a server
  snapshot, which React uses "only during server rendering and during
  hydration of server-rendered content on the client"
  ([react.dev](https://react.dev/reference/react/useSyncExternalStore)). After
  hydration, React renders again with the client snapshot, and the code is
  highlighted.
- Reason: the registry is shared, so checking only whether a grammar has loaded
  is not enough. A block that hydrates later (inside a `Suspense` boundary, or
  in a second root) can find the grammar already loaded by another block,
  render tokens, and not match the plain server HTML. A unit test reproduced
  this: "Hydration failed because the server rendered text didn't match the
  client".
- Markdown fences: the Markdown grammar highlights a fenced code block with the
  grammar registered under the fence's language name (`var grammar =
  Prism.languages[codeLang]` in `refractor@5.0.0/lang/markdown.js`). So its
  output changes when such a grammar loads. The highlighter finds the
  `language-<name>` classes that the grammar puts on fences, loads the
  on-demand grammars that they name, and treats this Markdown as code that
  needs an on-demand grammar. The other bundled grammars do not depend on
  on-demand grammars: `markup` looks up a grammar by name only in `addInlined`
  and `addAttribute`, which only `css.js` and `javascript.js` call, and the PHP
  hooks return early for code in any other language
  (`markup-templating.js`: `if (env.language !== language)`).

Reason for loading on demand: every language in the bundle adds to the size of
every app that uses `CodeBlock`. Java, PHP and C# are needed by one known
screen (`research.md`: merchant-center-frontend developer settings). Adding a
language is one entry in the map and a test.

`refractor/core` exports one shared instance, so all grammars are registered in
one registry, once per name. No global object (such as `window.Prism`) is
changed.

`highlight` can return a `Promise`. Languages that load on demand use it
today, and an asynchronous engine (Shiki with lazy grammars) could use it later
without an API change. While a result is pending:

- The visible text always equals `code`. When `code` changes, the new text is
  visible at once.
- Lines whose text did not change keep their tokens from the last result. New
  or changed lines render as plain text until the new result arrives.
- Outdated results are discarded. A rejected result shows plain text. The
  rejection is handled where the Promise is created, because effects do not run
  on the server or for a render that React discards.

Any highlighter, sync or async, that throws or returns another number of lines
than the code has also gives plain text. Root and Content count lines from the
highlighted result, while copy works on the code itself, so a wrong count would
make the visible lines and the copied text disagree.

Reason: streamed code (chat, Markdown) must never show old text, and keeping
the tokens of unchanged lines avoids the whole block flashing to plain text on
every update.

**Alternatives considered:**

- _Keep `prism-react-renderer`._ Rejected: no `bash`/`diff`/`http`, global state
  to add languages, last release 2024-12-11.
- _Shiki as default._ Shiki is actively developed (4.5.0, 2026-10-01) and uses
  VS Code grammars. We tested that it works synchronously and maps colors to our
  token CSS variables. Rejected as default because it is about 7 times
  larger for the same 14 languages and its first tsx highlight took 94 ms. If
  Nimbus adopts Shiki later, it replaces the internal engine; consumers do not
  install it.
- _sugar-high (10.8 KB gzip)._ Rejected: JavaScript-like languages only.
- _highlight.js / lowlight._ Not measured; no advantage over Prism grammars was
  found that would justify a different token vocabulary.
- _Let consumers add grammars (`createPrismHighlighter({ additionalLanguages,
  aliases })`) or their own engine (`CodeHighlighterProvider`)._ This was the
  first Beta API. Rejected before the first release: see "Nimbus owns
  highlighting".
- _Put every requested language in the bundle._ Rejected for languages that few
  apps show: every app would download them.

### Decision 3: Rendering and theming — token classes mapped in the recipe

The highlighter returns token types (Prism names such as `keyword`, `string`,
`comment`). `Content` renders each token as a `span` with React text children
and exposes the types as classes. The recipe maps types to CSS custom properties
named `--code-block-token-*`, namespaced with the component name as the project
requires for CSS variables. The palette tokens behind them carry their own light
and dark values, so switching the color mode changes only resolved values. There
are no inline styles. This replaces the static `PrismTheme` object of the first
version, which used inline `style` attributes.

| Variable                         | Prism token types                                        |
| -------------------------------- | -------------------------------------------------------- |
| `--code-block-token-plain`       | everything not listed                                    |
| `--code-block-token-keyword`     | keyword, atrule, attr-name                               |
| `--code-block-token-string`      | string, char                                             |
| `--code-block-token-comment`     | comment, prolog, doctype, cdata                          |
| `--code-block-token-number`      | number, boolean, constant, symbol, entity, url, variable |
| `--code-block-token-function`    | function, class-name                                     |
| `--code-block-token-tag`         | tag, selector, property                                  |
| `--code-block-token-attr`        | attr-value                                               |
| `--code-block-token-punctuation` | punctuation                                              |
| `--code-block-token-operator`    | operator, regex, important                               |
| `--code-block-token-inserted`    | inserted (diff grammar)                                  |
| `--code-block-token-deleted`     | deleted (diff grammar)                                   |

**Token-name contract.** The type names in the right column are a stable,
documented list: later versions keep every name and can add new ones. Every
other name gets the plain color. Reason: the recipe and the engine must agree
on these names; if the engine changes, the names it emits are mapped to this
list.

Shiki's CSS-variable theme uses the same `token-*` naming (`token-keyword`,
`token-string`, `token-inserted`, …), so a later Shiki engine can share these
tokens.

### Decision 4: Compound parts

Part names use the vocabulary already common in Nimbus (counted across compound
main files): `Root` (33), `Content` (11), `Header` (9), `Footer` (8), `Title`
(7), `Actions` (5), and `…Trigger` for buttons (`CloseTrigger`, `PrevTrigger`).

| Part                        | Element / role                     | Main props                                                                                                                           |
| --------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `CodeBlock.Root`            | `section`; a region when named     | `code`, `language`, `size`, line options (Decision 5), `maxLines`, `isExpanded`, `defaultExpanded`, `onExpandedChange`, `aria-label` |
| `CodeBlock.Header`          | `div`                              | —                                                                                                                                    |
| `CodeBlock.Title`           | `span`; names the region           | `children`                                                                                                                           |
| `CodeBlock.LanguageLabel`   | `span`, `aria-hidden`              | `children` (defaults to the language)                                                                                                |
| `CodeBlock.Actions`         | `div`                              | —                                                                                                                                    |
| `CodeBlock.CopyTrigger`     | icon button                        | `text`, `onCopy`, `onCopyError(error)`, `timeout`                                                                                    |
| `CodeBlock.DownloadTrigger` | icon button                        | `fileName`, `mimeType`, `text`, `onDownload`                                                                                         |
| `CodeBlock.Content`         | `pre` (focusable) > `code` > lines | `children` (floating `Actions`), style props such as `maxH`                                                                          |
| `CodeBlock.ExpandTrigger`   | button                             | `children`: a node or `({ isExpanded }) => node`                                                                                     |
| `CodeBlock.Footer`          | `div`                              | —                                                                                                                                    |

- **Line options on `Root`.** The line options (`showLineNumbers`,
  `startLineNumber`, `highlightedLines`, `addedLines`, `removedLines`,
  `highlightedWords`, `prompt`, `outputLines`, `wrapLongLines`) are props of
  `Root`, next to `code`, `language`, `size` and `maxLines`. `Content` renders
  the code area and accepts only `children`, style props, `ref` and DOM
  attributes. Reasons: the Nimbus compound component guideline says "The Root
  component receives all theme and component configuration"
  (`docs/file-type-guidelines/compound-components.md`, "Root Accepts
  Configuration"); Chakra UI v3 also puts its line options on
  `CodeBlock.Root` ("Pass the `meta.highlightLines` prop to the
  `CodeBlock.Root` component",
  https://github.com/chakra-ui/chakra-ui/blob/main/apps/www/content/docs/components/code-block.mdx);
  and `maxLines` was already on `Root`. This also removes the internal
  registration through which `Content` shared `outputLines` with `Root`:
  `Root` resolves `outputLines` itself, and the copy text and the prompt column
  use that result from the `Root` context.
- **No `isDisabled` on triggers.** Copy, download and expand triggers do not
  accept `isDisabled`. Reason: the smallest public surface for Beta; a trigger
  that cannot act is left out instead of rendered disabled. The deprecated
  `disabled`, `aria-disabled` and `allowFocusWhenDisabled` props that come
  from `ButtonProps` stay, as on every other Nimbus button part. `isDisabled`
  can be added later without a breaking change.
- **Copy when every line is output.** Copy leaves out `outputLines`; when every
  line is an output line, it copies the full code, so the "Copied"
  announcement stays true. The check counts lines, not the copied text: when
  only blank lines are left, they are copied, and the output lines stay out.
- **Expand label as a function.** `ExpandTrigger` accepts a render function
  that receives `CodeBlockExpandTriggerRenderProps` (`{ isExpanded }`). Reason:
  consumers expect to write labels that depend on the state (for example "Show
  all 40 lines" / "Show fewer lines") without controlling the state
  themselves. The default label stays the localized "Show more" / "Show less".

`Root` holds shared state in context:

- normalized code and resolved language
- highlight result
- line options
- expanded state
- element ids (`Title`, `Content`)
- one polite live region for announcements

`Actions` placed inside `Header` aligns to the end of the header. `Actions`
placed inside `Content` sits in the top-end corner, in its own column next to the
scroll area, so it never covers code, also when the code scrolls horizontally. This gives a copy button without a
header, which the first version could not do and the Nimbus docs icon dialog
builds by hand.

### Decision 5: Line model

All line options in this decision are props of `Root` (Decision 4).

- **Normalization.** Lines are split on `\r\n`, `\n` and `\r`. One trailing line
  break is not rendered as an extra empty line. Copy and download keep the line
  breaks of the original `code` string (or of the trigger's `text`).
- **Line selections.** `highlightedLines`, `addedLines`, `removedLines` and
  `outputLines` accept `ReadonlyArray<number | readonly [start, end]>`. Numbers
  are displayed line numbers (`index + startLineNumber`), so they match the
  gutter. Ranges are inclusive. Invalid entries are ignored. Atlassian uses a
  string (`"1-5,7"`); a typed array was chosen for type safety.
- **One mark per line.** A line in more than one of `highlightedLines`,
  `addedLines` and `removedLines` gets one mark, with priority removed, then
  added, then highlighted. That one mark decides the background, the start-edge
  bar or `+`/`−` marker, and the screen-reader start/end text. Reason: two marks
  on one line would give conflicting visual and spoken cues.
- **Gutter.** The line-number column gets a minimum width in `ch` units,
  computed from the digit count of the first and last displayed numbers, so it
  is at least as wide as the widest number. This fixes the alignment defect. It
  is the only size the component computes.
- **Word highlight.** `highlightedWords: readonly string[]` marks every exact,
  case-sensitive match with a `mark` element, also when a match spans tokens.
- **Prompt.** `prompt` (for example `"$"`) is shown before every line except
  `outputLines`.
- **Wrap.** `wrapLongLines` wraps long lines instead of scrolling. The gutter
  stays on the first visual row, and backgrounds cover all wrapped rows.
- **Line width.** The `code` element is a one-column grid that is as wide as
  its widest line (and at least as wide as the scroll area). Every line
  stretches to that width, so the background of a short marked line also
  continues behind horizontally scrolled text. With `wrapLongLines`, the grid
  is limited to the scroll area.
- **Height cap.** Style props on `Content` that limit its height, such as
  `maxH`, limit the visible height; the `pre` then scrolls vertically, and
  horizontal scrolling keeps working. Reason: consumers expect a style prop on
  the code area to cap its height, as an alternative to `maxLines` when the
  full code should stay rendered.
- **Not selectable.** Line numbers, prompts, diff markers and announcement text
  use `user-select: none`, so manual text selection copies only code.
- **Direction.** The `pre` is always `dir="ltr"`. Without it, the bidi algorithm
  reorders code punctuation on right-to-left pages (seen in the `Rtl` story:
  `export const App = () => (` rendered as `) <= () = export const App`).

### Decision 6: Marked lines are not shown by color alone

This changes the first version's Decision 8 ("visual only"). Highlighted, added
and removed lines carry meaning, and WCAG 1.4.1 (Use of Color) does not allow
meaning by color alone. Atlassian provides `highlightedStartText` for the same
reason.

- **Visible cue that is not color.** Highlighted lines get a start-edge bar.
  Added and removed lines get a `+` / `−` marker column (`aria-hidden`).
- **Screen-reader cue.** Each contiguous run of marked lines gets visually
  hidden start and end text, for example "Highlighted lines start" and
  "Highlighted lines end" (localized). There is one pair per run, not one per
  line, to limit noise.

### Decision 7: Copy, download, expand

- **`CopyTrigger`.**
  - Copies `text` if given; otherwise `code` without the lines in
    `outputLines` (displayed line numbers, as for the prompt). The prompt, line
    numbers, markers and hidden start/end texts are never copied. Reason:
    consumers expect a copied command example to paste into a terminal without
    its output.
  - Writes with the Clipboard API. When the API is missing or rejects (for
    example a permission policy in an iframe), it falls back to the existing
    `useCopyToClipboard` hook (`execCommand("copy")`).
  - On success it swaps the icon, announces "Copied" in the Root live region,
    calls `onCopy` once, and resets after `timeout` (default 2000 ms, as in Kibo
    UI and Vercel AI Elements).
  - On failure it announces "Copy failed" and calls
    `onCopyError(error: Error)`, so consumers can log or report the cause. The
    copy fails when both ways fail; the manual-copy prompt that the
    fallback shows counts as a failure. Consumer tests in JSDOM still succeed:
    `userEvent.setup()` installs a clipboard stub (user-event 14.6.7,
    `dist/esm/setup/setup.js:56`).
  - It works anywhere inside `Root`.
- **`DownloadTrigger`.**
  - Creates a `Blob` from `text ?? code` (default MIME type
    `text/plain;charset=utf-8`) and starts a download named `fileName`. The
    download keeps output lines: it saves the full code.
  - Browser APIs are used only on press, so server rendering is safe.
  - Found in 3 product places (`research.md` §3); none of the researched
    libraries offer it.
- **Expand.**
  - When `maxLines` is set and the code has more lines, `Content` renders only
    the first `maxLines` lines while collapsed, so the visible text and the
    screen-reader text match.
  - `ExpandTrigger` renders only in that case. It shows the localized "Show
    more" / "Show less" text (or its `children`, see Decision 4), sets
    `aria-expanded`, and its `aria-controls` points to the id of the `pre`.
  - Expanded state can be controlled (`isExpanded`, `onExpandedChange`) or
    uncontrolled (`defaultExpanded`), following `CollapsibleMotion`.
  - There is no height animation in v1.

### Decision 8: Accessibility structure

- **Region only when named.** Root is a region only when `aria-label` is set or
  a `Title` is rendered; `aria-label` takes priority over the `Title` text
  (through `aria-labelledby`). Without a name it is a plain `section`. A fixed
  default name made several blocks on one page into landmarks with the same
  name, which fails axe `landmark-unique`; `CodeSnippet` follows the same rule
  (no default name).
- **Region in server HTML.** With `aria-label`, the region is in the server
  HTML. A block named only by a `Title` becomes a region after hydration,
  because the `Title` is detected after mount (see Risks).
- **No name on `code`.** `<code>` never has an accessible name, because ARIA
  prohibits it.
- **Screen-reader output of lines.** Line numbers, when shown, are read with
  their line. The `+`/`−` markers and the prompt are `aria-hidden`.
- **Focusable code area.** The `pre` keeps `tabIndex={0}` so overflowing code
  can be scrolled with the keyboard (WCAG 2.1.1, axe
  `scrollable-region-focusable`). The `pre` and the triggers use the shared
  Nimbus focus ring as their visible focus indicator.
- **Tab order.** It follows DOM order. The docs keyboard table must describe the
  real order, which fixes the docs defect.
- **Touch targets.** `CopyTrigger`, `DownloadTrigger` and `ExpandTrigger` have a
  pointer target of at least 44×44px. When the visible button is smaller (the
  `sm` size), the hit area is extended beyond the visible box.
- **Contrast.** The spec requires WCAG 2.1 AA in light and dark mode: at least
  4.5:1 for token text and line numbers against every background they appear on
  (code surface, highlighted, added and removed line backgrounds, word
  highlight), and at least 3:1 for the start-edge bar and the trigger icons
  against their adjacent colors. The colors were chosen with APCA: the recipe's
  color comments and the values below use APCA (60Lc, the axe rule in the story
  tests), not WCAG 2.x ratios, which explains the gap listed under Risks. Token
  colors use shade 11/12 on `neutral.2`. Measured per shade (APCA):
  - Line bands: shade 3 in light mode (61.4–64.6Lc), shade 1 in dark mode
    (60.6–60.7Lc). Dark shade 2 reaches only 59.96Lc for `blue.11`.
  - Word highlights: `amber.4` in light mode (60.2Lc), `amber.1` in dark mode,
    plus an `amber.9` underline so they stay visible on highlighted lines.

### Decision 9: Streaming

`Root` accepts a `code` that changes often (Markdown and chat streams):

- The highlight result is memoized by `(code, language, highlighter)`.
- Line elements are keyed by index, so the `pre` is reused and its scroll
  position stays.
- `Header` and `Actions` do not remount.
- Unfinished code (for example an open string) is highlighted without errors.
- With an asynchronous engine, the new text is visible at once and unchanged
  lines keep their tokens (Decision 2).

Throttling is left to the caller (react-shiki offers `delay` for the same
reason).

### Decision 10: Patterns

The pattern lives in `src/patterns/code/` and is exported through
`src/patterns/index.ts`. It follows the existing pattern file set (no recipe,
no slots).

- **`CodeSnippet`** — `code`, `language`, `title`, `showLanguage` (default
  `true`), `showCopyButton` (default `true`), `downloadFileName`, the line
  options `showLineNumbers`, `startLineNumber`, `highlightedLines`,
  `addedLines`, `removedLines`, `highlightedWords` and `wrapLongLines` (passed
  to `Root`),
  `maxLines`, `isExpanded`, `defaultExpanded`, `onExpandedChange`, `size`,
  `aria-label`, `onCopy`, `footer`.
  - A `Header` is rendered when a title or the language label is shown.
  - Otherwise the actions float inside `Content`.
  - `onCopyError` is left out to keep the Beta API small. A consumer who needs
    it composes `CodeBlock` and passes `onCopyError` to `CodeBlock.CopyTrigger`.
    Adding it later is not a breaking change.

Further patterns (a tabbed or select-based group of examples, a JSON snippet and
a command snippet) are deferred until a product asks for them. They can be built
on `CodeBlock` and `CodeSnippet` without changing this change's API.

### Decision 11: Names and discoverability

- **`CodeBlock`.** The component keeps this name: it is the block sibling of
  inline `Code`, and the name Chakra uses for its compound API.
- **"Snippet" for the pattern.** The dashboard named both of its stand-ins
  `CodeSnippet`, and IBM Carbon uses `CodeSnippet`.
- **Cross-links.** Patterns appear in a separate docs section. The `CodeBlock`
  docs ("When to use") therefore start with a table that points to the
  pattern, and the pattern links back to `CodeBlock` for custom layouts.

### Decision 12: Public surface for Beta

`CodeBlock` and `CodeSnippet` ship as Beta. The code block exports only:

- `CodeBlock` and the props type of every part, plus
  `CodeBlockExpandTriggerRenderProps` for the `ExpandTrigger` render function;
- `CodeLineSelection`, the type of the line props such as `highlightedLines`.

Nothing of the highlighting engine is exported (Decision 2).

Reason: the smallest public surface for Beta. Anything left out (such as the
default language list) can be exported later without a breaking change, while
an export, once published, can only be removed with one.

## Risks / Trade-offs

- [Prism grammars are no longer actively developed; prismjs 1.30.0 is from
  2025-03-10] → The engine is internal, so Nimbus can replace it without an API
  change.
- [Teams cannot add a language themselves] → They ask the Nimbus team, and the
  language ships in a Nimbus release. Accepted: in exchange, Nimbus controls the
  grammar versions and the token names.
- [A language that loads on demand shows plain text until its grammar has
  loaded, and in server-rendered HTML until the page has hydrated; the same
  holds for Markdown with a fence in such a language] → Accepted for languages
  outside the bundle. A language that most apps show belongs in the bundle
  instead.
- [After hydration, React renders each server-rendered block once more, because
  the server snapshot differs from the client snapshot, and the block
  highlights its code a second time] → Accepted: it happens once per block, and
  only on pages rendered on the server. Client-only renders use the client
  snapshot from the start and highlight once.
- [While a grammar loads, streamed code can change] → Lines whose text did not
  change keep their tokens; only new or changed lines are plain until the new
  result arrives.
- [Known open item: light-mode colors miss the WCAG 2.x contrast target.
  Measured from token values: dark mode passes everything. In light mode, the
  shade-11 syntax colors for string, number, function, tag, attr and operator
  are below 4.5:1 on at least one background (worst: `orange.11` at 3.88:1),
  and the word-highlight underline `amber.9` is below 3:1. The shared Nimbus
  focus ring (`--focus-ring-color: colors.primary.7`, set globally for every
  component) is below 3:1 in both modes.] → Colors are not changed in this
  change. A designer picks the light-mode syntax colors and the underline
  (task 11.13); the shared focus ring is a separate design-system issue (task
  11.14). The spec keeps the WCAG 2.1 AA target.
- [`tabIndex={0}` on `pre` adds a tab stop even when nothing overflows] → Kept
  from the first version for simplicity; a later refinement can set it only when
  the content overflows.
- [`CodeBlock.Title` is detected after mount, so server-rendered HTML has no
  region until the page hydrates] → Documented on the Title prop; set
  `aria-label` on Root where the server HTML matters.
- [Very long code renders every line; there is no virtualization] → `maxLines`
  limits the rendered lines while collapsed.
- [Some screen readers announce `mark` elements] → Accepted: word highlights are
  meaningful emphasis.
- [44×44px touch targets conflict with the compact `sm` copy button (24px high
  on this branch)] → Extend the hit area with a pseudo-element; the visible size
  stays compact.

## Migration Plan

`CodeBlock` and `CodeSnippet` are new, so no consumer migration is needed.

Rollback: revert the change; nothing else depends on it.

## Open Questions

None. The earlier questions, extra languages and a global highlighter, are
answered by Decision 2: Nimbus loads extra languages on demand, and the
highlighter is not configurable.
