## Purpose

Lets consumers show read-only source code with syntax highlighting, line numbers, marked lines, and copy, download and expand actions, arranged from separate parts.

## ADDED Requirements

### Requirement: Compound component export

`CodeBlock` SHALL be exported from `@commercetools/nimbus` as a compound
component namespace object whose first property is `Root`. The namespace SHALL
contain exactly these parts: `Root`, `Header`, `Title`, `LanguageLabel`,
`Actions`, `CopyTrigger`, `DownloadTrigger`, `Content`, `ExpandTrigger`,
`Footer`. `CodeBlock` itself MUST NOT be renderable as a component.

#### Scenario: Import surface

- **WHEN** a consumer imports from `@commercetools/nimbus`
- **THEN** the value `CodeBlock` is exported
- **AND** the types `CodeBlockRootProps`, `CodeBlockHeaderProps`,
  `CodeBlockTitleProps`, `CodeBlockLanguageLabelProps`,
  `CodeBlockActionsProps`, `CodeBlockCopyTriggerProps`,
  `CodeBlockDownloadTriggerProps`, `CodeBlockContentProps`,
  `CodeBlockExpandTriggerProps`, `CodeBlockExpandTriggerRenderProps`,
  `CodeBlockFooterProps` and `CodeLineSelection` are exported
- **AND** these are the only names that the code block adds to the package
  exports

#### Scenario: Root is the first property

- **WHEN** the keys of the `CodeBlock` object are listed in order
- **THEN** the first key is `Root`

#### Scenario: Parts render only inside Root

- **WHEN** any part other than `Root` is rendered outside a `CodeBlock.Root`
- **THEN** it throws an error that names the part and says it must be used
  inside `CodeBlock.Root`

### Requirement: Compound component file layout

The main file `code-block.tsx` SHALL contain exports only, and the parts SHALL
be implemented in `packages/nimbus/src/components/code-block/components/`.

#### Scenario: Parts live in their own files

- **WHEN** the `code-block` component folder is inspected
- **THEN** `code-block.tsx` contains the `CodeBlock` namespace object and
  imports, and no part implementation
- **AND** every part is implemented in a file in `components/`

### Requirement: Root and Content props

`CodeBlock.Root` SHALL accept the `code`, `language` and `size`, the line
options (`showLineNumbers`, `startLineNumber`, `highlightedLines`,
`addedLines`, `removedLines`, `highlightedWords`, `prompt`, `outputLines`,
`wrapLongLines`), `maxLines` and the expanded state. `CodeBlock.Content` SHALL
render the code area and accept only `children` (such as a floating
`CodeBlock.Actions`), style props, `ref` and DOM attributes.

#### Scenario: Line options on Root

- **WHEN** `CodeBlock.Root` has `showLineNumbers`, `highlightedLines={[2]}`,
  `prompt="$"` and `wrapLongLines`, and contains `<CodeBlock.Content />`
- **THEN** the code area shows line numbers, highlights line 2, shows the
  prompt and wraps long lines

#### Scenario: Content takes style props and actions

- **WHEN** `CodeBlock.Content` has `maxH="200px"`, a `data-testid` and a child
  `CodeBlock.Actions` with a `CodeBlock.CopyTrigger`
- **THEN** the code area is not taller than 200px, has the `data-testid`
  attribute, and shows the copy button inside the code area

### Requirement: Built-in highlighting

`CodeBlock` SHALL highlight code with a highlighter that Nimbus owns. The
package MUST NOT export a way to supply another highlighter, to add grammars or
to add aliases, and a consumer MUST NOT need to install a highlighting library.
A language is added by changing Nimbus. Highlighting MUST NOT change global
objects such as `window.Prism`.

#### Scenario: No setup

- **WHEN** a consumer renders `CodeBlock.Root` with `language="bash"` and no
  other setup
- **THEN** the code is highlighted

#### Scenario: No global object changes

- **WHEN** code is highlighted, including in a language that loads on demand
- **THEN** `window.Prism` is not defined or changed

### Requirement: Highlighter output

The highlighter SHALL turn code into one array of tokens `{ content, types }`
per line. No token `content` SHALL contain a line break, and the concatenated
`content` of line _i_ SHALL equal line _i_ of the input code.

#### Scenario: Multi-line token is split per line

- **WHEN** a JavaScript block comment that spans three lines is highlighted
- **THEN** the result has one token per line for the comment, each with type
  `comment`, and no token contains a line break

#### Scenario: Lines reproduce the input

- **WHEN** any supported code string is highlighted
- **THEN** joining the token contents of each line, and joining the lines with
  `\n`, reproduces the normalized input exactly

### Requirement: Failing highlighter

When `highlight` throws, or returns a result that does not have one entry per
line of the code, the block SHALL render the code as plain text and MUST NOT
throw.

#### Scenario: Highlighter throws

- **WHEN** the highlighter throws
- **THEN** the code is visible as plain text and no error is thrown

#### Scenario: Wrong number of lines

- **WHEN** the highlighter returns two lines for code with three lines
- **THEN** the code is visible as plain text, with three lines

### Requirement: Languages in the bundle

The grammars of these languages SHALL be in the bundle, and code in them SHALL
be highlighted synchronously, also during server rendering: tsx, typescript,
javascript, jsx, json, css, markup, bash, yaml, graphql, diff, sql, markdown,
http. The grammars SHALL come from `refractor`. The exception is Markdown with a
fenced code block in a language that loads on demand (Requirement: Markdown
fences in languages loaded on demand).

#### Scenario: Shell code is highlighted

- **WHEN** `code="npm install --save foo # note"` is rendered with
  `language="bash"`
- **THEN** the output contains at least one token with a non-plain type (for
  example `function` or `comment`)

#### Scenario: Languages in the bundle resolve

- **WHEN** each of the 14 language ids is used as `language`
- **THEN** each one resolves to that language id

### Requirement: Default aliases and plain text

The highlighter SHALL resolve these aliases: `ts`→typescript,
`js`→javascript, `html`/`xml`/`svg`→markup,
`sh`/`shell`/`zsh`/`console`/`terminal`/`curl`→bash, `yml`→yaml, `md`→markdown,
`gql`→graphql. The values `plaintext`, `text` and `txt` SHALL mean "no
highlighting".

#### Scenario: Alias resolves to a language

- **WHEN** `language="sh"` is used
- **THEN** the code is highlighted with the bash grammar

#### Scenario: Unknown or plain language renders plain text

- **WHEN** `language` is `"plaintext"`, omitted, or an unsupported value such as
  `"brainfuck"`
- **THEN** the code renders as plain text without throwing or logging an error

### Requirement: Language names ignore letter case

The highlighter SHALL match language ids and aliases without regard to letter
case, for the languages in the bundle, the languages that load on demand, and
all aliases.

#### Scenario: Mixed-case names in the bundle

- **WHEN** `language` is `"TSX"`, `"Json"` or `"YML"`
- **THEN** the code is highlighted like `"tsx"`, `"json"` or `"yaml"`

#### Scenario: Mixed-case names that load on demand

- **WHEN** `language` is `"JAVA"` or `"DotNet"`
- **THEN** the code is highlighted like `"java"` or `"csharp"`

### Requirement: Language label text

`CodeBlock.LanguageLabel` SHALL show its `children`. Without `children`, it
SHALL show the `language` value of `CodeBlock.Root` exactly as given.

#### Scenario: Label keeps the given letter case

- **WHEN** Root has `language="TSX"` and `CodeBlock.LanguageLabel` has no
  children
- **THEN** the label shows "TSX"

#### Scenario: Custom label

- **WHEN** Root has `language="ts"` and the label is
  `<CodeBlock.LanguageLabel>TypeScript</CodeBlock.LanguageLabel>`
- **THEN** the label shows "TypeScript"

### Requirement: Languages loaded on demand

Code in these languages SHALL be highlighted with grammars that load the first
time a block uses the language: `java`, `php` and `csharp` (aliases `cs` and
`dotnet`). Each of these grammars SHALL be a separate chunk of the build, so an
app downloads only the grammars that it shows. Until the grammar has loaded,
the code SHALL render as plain text.

#### Scenario: Language is highlighted after its grammar loads

- **WHEN** `language="java"` is set
- **THEN** the code is visible as plain text at once
- **AND** it is highlighted after the grammar has loaded

#### Scenario: Alias of a language that loads on demand

- **WHEN** `language="cs"` is set
- **THEN** the code is highlighted with the `csharp` grammar

#### Scenario: Grammar in its own chunk

- **WHEN** the package is built
- **THEN** each of these grammars is in its own chunk, and the code block chunk
  loads it with a dynamic import

### Requirement: Loading a grammar

A grammar SHALL load once and serve every block that uses its language. When a
grammar fails to load or to register, the code SHALL stay plain text without an
error, and the next highlight in that language SHALL load the grammar again.

#### Scenario: One load for many blocks

- **WHEN** two blocks use `language="php"` before its grammar has loaded
- **THEN** the grammar is loaded once

#### Scenario: Failed load

- **WHEN** the grammar of a language fails to load
- **THEN** the code is visible as plain text and no error is thrown
- **AND** the next highlight in that language loads the grammar again

### Requirement: Server rendering and hydration with grammars loaded on demand

On the server and while hydrating, code that needs a grammar that loads on
demand SHALL render as plain text, also when the browser has already loaded
that grammar, and no grammar SHALL be loaded. After hydration, the code SHALL
be highlighted. The first render in the browser SHALL therefore match the
server HTML, whichever grammars the browser has loaded.

#### Scenario: Server rendering

- **WHEN** a block with `language="java"` is rendered with `renderToString`
- **THEN** the HTML contains the code as plain text and the grammar is not
  loaded

#### Scenario: Grammar loaded before the block hydrates

- **WHEN** a block with `language="java"` is rendered on the server, and the
  browser loads the Java grammar for another block before this block hydrates
- **THEN** hydration reports no mismatch
- **AND** the block is highlighted after hydration

### Requirement: Markdown fences in languages loaded on demand

When Markdown code has a fenced code block in a language that loads on demand,
the grammar of that language SHALL be loaded, and the fence SHALL be
highlighted with it. The fence language is matched like the Markdown grammar
matches it, by the language id or an alias. Such Markdown counts as code that
needs a grammar that loads on demand.

#### Scenario: Fence in Java

- **WHEN** `language="markdown"` and the code has a fence that starts with
  ` ```java `
- **THEN** the Java grammar is loaded, and the code in the fence is highlighted
  with it

#### Scenario: Fence on the server

- **WHEN** Markdown with a ` ```java ` fence is rendered on the server
- **THEN** the HTML contains the whole Markdown as plain text

### Requirement: Asynchronous highlighters

When the highlighter returns a Promise (while a grammar loads), the visible text
of `CodeBlock.Content` SHALL always equal the current `code`. Before the first
result arrives, every line SHALL render as plain text. When `code` changes,
lines whose text did not change SHALL keep their tokens from the last result,
and new or changed lines SHALL render as plain text until the new result
arrives. Tokens from a result of another language id MUST NOT be kept.

#### Scenario: Plain text while pending

- **WHEN** the highlighter returns a Promise that has not resolved yet
- **THEN** the full code text is visible as plain text

#### Scenario: New text is visible at once

- **WHEN** `code` grows from three lines to four lines and the result for the
  new code is still pending
- **THEN** the visible text equals the new code
- **AND** lines 1–3 keep their tokens and line 4 renders as plain text

#### Scenario: Language change while pending

- **WHEN** `language` changes and `code` stays the same, and the result for the
  new language is still pending
- **THEN** every line renders as plain text until the new result arrives

### Requirement: Asynchronous results

A result for an outdated `code` or `language` MUST NOT be rendered. When the
Promise rejects, the block SHALL render the code as plain text and MUST NOT
throw. The rejection SHALL be handled also when the render that created the
Promise is never committed, for example during server rendering.

#### Scenario: Outdated result is discarded

- **WHEN** `code` changes from A to B while the Promise for A is still pending,
  and the Promise for A resolves after the one for B
- **THEN** the block shows the tokens for B

#### Scenario: Rejected result

- **WHEN** the Promise returned by `highlight` rejects
- **THEN** the code is visible as plain text and no error is thrown

#### Scenario: Rejected result during server rendering

- **WHEN** a component whose highlighter returns a rejecting Promise is
  rendered with `renderToString`
- **THEN** the HTML contains the code as plain text and no unhandled rejection
  is reported

### Requirement: Read-only and safe rendering

`CodeBlock` SHALL be read-only: it MUST NOT accept text input and MUST NOT be
`contentEditable`. No part SHALL accept an `isDisabled` prop, including the
triggers. Tokens SHALL be rendered as React text nodes; the component MUST NOT
use `dangerouslySetInnerHTML`.

#### Scenario: Visible text equals the code

- **WHEN** `<CodeBlock.Root code={src} language="tsx">` with `CodeBlock.Content`
  is rendered
- **THEN** the text content of the `code` element equals `src` without its
  trailing line break, and line numbers, prompts, markers and the hidden start
  and end texts are excluded from that comparison

#### Scenario: No disabled state by default

- **WHEN** a block with a copy, download and expand trigger is rendered without
  extra props
- **THEN** no trigger has a `disabled` or `aria-disabled` attribute

#### Scenario: Untrusted code is not turned into markup

- **WHEN** `code` is `<img src=x onerror=alert(1)>`
- **THEN** the text is shown as code and no `img` element is created

#### Scenario: Empty code

- **WHEN** `code` is an empty string
- **THEN** the block renders without errors with an empty `pre`

### Requirement: Token-driven theming

All visual treatment SHALL come from the `nimbusCodeBlock` slot recipe and
design tokens. The component MUST NOT render inline `style` attributes for token
colors and MUST NOT contain raw color, pixel or spacing values in its logic. The
one computed size SHALL be the minimum width of the line-number column, in `ch`
units, derived from the digit count of the displayed numbers.

#### Scenario: No inline token styles

- **WHEN** highlighted code is rendered
- **THEN** no token element has a `style` attribute

### Requirement: Token type names

Token types SHALL be rendered as classes on token elements. These type names
SHALL get a color: keyword, atrule, attr-name, string, char, comment, prolog,
doctype, cdata, number, boolean, constant, symbol, entity, url, variable,
function, class-name, tag, selector, property, attr-value, punctuation,
operator, regex, important, inserted, deleted. All other names SHALL use the
plain color. Later versions SHALL keep every listed name and can add new ones.

#### Scenario: Listed name gets a color

- **WHEN** a token with the type `keyword` is rendered
- **THEN** the token element has the class `keyword` and its color differs from
  the plain color

#### Scenario: Unlisted name uses the plain color

- **WHEN** a grammar returns a token with the type `namespace`
- **THEN** the token element has the class `namespace` and uses the plain color

### Requirement: Token color variables

Token colors SHALL come from CSS custom properties named `--code-block-token-*`.
The palette tokens behind these properties SHALL carry their own light and dark
values, so switching the color mode changes only the resolved colors.

#### Scenario: Colors come from the variables

- **WHEN** a `keyword` token is rendered
- **THEN** its color is the value of a `--code-block-token-*` custom property

#### Scenario: Dark mode changes only resolved colors

- **WHEN** the color mode switches to dark
- **THEN** token and surface colors resolve to the dark values and the DOM
  structure does not change

### Requirement: Size variants

The recipe SHALL offer `size` `sm` and `md`, with `md` as the default.

#### Scenario: Size variant

- **WHEN** `size="sm"` is set on `CodeBlock.Root`
- **THEN** font size and padding are smaller than with `size="md"`, with no
  change in behavior

### Requirement: Text contrast

In light and dark mode, token text and line numbers SHALL have a contrast ratio
of at least 4.5:1 (WCAG 2.1 AA) against every background they appear on: the
code surface, the highlighted, added and removed line backgrounds, and the word
highlight.

#### Scenario: Token colors on line backgrounds

- **WHEN** every token color and the line-number color is measured against the
  code surface, each line background and the word highlight, in light and dark
  mode
- **THEN** every contrast ratio is at least 4.5:1

### Requirement: Non-text contrast

In light and dark mode, the start-edge bar of highlighted lines, the underline
of highlighted words and the trigger icons SHALL have a contrast ratio of at
least 3:1 (WCAG 2.1 AA) against their adjacent colors.

#### Scenario: Bar, underline and icons

- **WHEN** the start-edge bar, the word-highlight underline and each trigger
  icon are measured against their adjacent colors, in light and dark mode
- **THEN** every contrast ratio is at least 3:1

### Requirement: Region and accessible name

`CodeBlock.Root` SHALL render a `section`. When the `aria-label` prop is set or
a `CodeBlock.Title` is rendered, the section SHALL have `role="region"` and an
accessible name, in this order: the `aria-label` prop; else the text of
`CodeBlock.Title` through `aria-labelledby`. An `aria-label` that is empty or
contains only white space SHALL be treated as not set.

#### Scenario: Title names the region

- **WHEN** a block contains `<CodeBlock.Title>button.tsx</CodeBlock.Title>` and
  Root has no `aria-label`
- **THEN** the region's accessible name is "button.tsx"

#### Scenario: aria-label takes priority over the title

- **WHEN** Root has `aria-label="Example"` and a `Title` is present
- **THEN** the region's accessible name is "Example"

#### Scenario: Blank aria-label

- **WHEN** Root has `aria-label=""` and a `Title` is present
- **THEN** the region's accessible name is the title, and the section has no
  `aria-label`

### Requirement: Region in server-rendered HTML

A block named by the `aria-label` prop SHALL be a region in the server-rendered
HTML. A block named only by a `CodeBlock.Title` SHALL become a region after
hydration, because the Title is detected after mount.

#### Scenario: Region from aria-label on the server

- **WHEN** a block with `aria-label="Example"` is rendered on the server
- **THEN** the server HTML contains the section with `role="region"` and
  `aria-label="Example"`

#### Scenario: Region from Title after hydration

- **WHEN** a block named only by a `CodeBlock.Title` is rendered on the server
  and then hydrated
- **THEN** the server HTML has no `role="region"`, and after hydration the
  section is a region named by the title

### Requirement: Unnamed blocks are not landmarks

The section MUST NOT have a role or an accessible name without a non-blank
`aria-label` prop and without a `CodeBlock.Title`, so that unnamed blocks do not
create landmarks with the same name.

#### Scenario: Unnamed block is not a landmark

- **WHEN** neither `aria-label` nor `Title` is present
- **THEN** the section has no `role`, `aria-label` or `aria-labelledby`
- **AND** several such blocks on one page cause no axe `landmark-unique`
  violation

### Requirement: Code element and language label are not announced

The `code` element MUST NOT have an accessible name. `CodeBlock.LanguageLabel`
SHALL be `aria-hidden="true"`.

#### Scenario: Code element has no name and label is hidden

- **WHEN** the block renders a `LanguageLabel` and `Content`
- **THEN** the `code` element has no `aria-label` or `aria-labelledby`
- **AND** the language label has `aria-hidden="true"`

### Requirement: Screen reader output of line parts

When line numbers are shown, they SHALL be exposed to assistive technology, so
that screen readers read each number with its line. The `+`/`−` markers and the
prompt SHALL be hidden from assistive technology (`aria-hidden="true"`).

#### Scenario: Numbers are read, markers and prompts are not

- **WHEN** a block has `showLineNumbers`, `addedLines={[2]}` and `prompt="$"`
- **THEN** the line-number elements are not `aria-hidden`
- **AND** the marker and prompt elements have `aria-hidden="true"`

### Requirement: Keyboard access and focus order

The `pre` rendered by `CodeBlock.Content` SHALL have `tabIndex={0}` so that
overflowing code can be scrolled with the keyboard (WCAG 2.1.1). No other
non-interactive part SHALL have a `tabIndex`. Focus order SHALL follow DOM
order. Every trigger SHALL be operable with Enter and Space.

#### Scenario: Scroll area is focusable

- **WHEN** the user tabs into a block with overflowing code
- **THEN** the `pre` receives focus and arrow keys scroll it

#### Scenario: Focus follows DOM order

- **WHEN** a block has a `Header` with a `CopyTrigger`, followed by `Content`
- **THEN** pressing Tab focuses the copy button first and the `pre` second

#### Scenario: No stray tab stops

- **WHEN** the block is rendered
- **THEN** the region, header, title, language label, actions container, footer,
  line numbers and markers have no `tabIndex`

### Requirement: Visible focus indicator

The `pre` of `CodeBlock.Content` and every trigger SHALL use the shared Nimbus
focus ring as a visible focus indicator when they receive keyboard focus.

#### Scenario: Focused scroll area

- **WHEN** the user moves keyboard focus to the `pre`
- **THEN** the shared Nimbus focus ring is visible on the code area

#### Scenario: Focused trigger

- **WHEN** the user moves keyboard focus to a copy, download or expand trigger
- **THEN** the shared Nimbus focus ring is visible on that trigger

### Requirement: Header, actions and footer placement

`CodeBlock.Header` SHALL lay out its children in a row. `CodeBlock.Actions`
inside `Header` SHALL align to the end of the header. `CodeBlock.Actions` inside
`CodeBlock.Content` SHALL sit in the top-end corner of the content, in a column
next to the scroll area, so that it never covers code. `CodeBlock.Footer` SHALL
render below the content.

#### Scenario: Actions at the end of the header

- **WHEN** a `Header` contains a `Title` followed by `Actions`
- **THEN** the title starts at the start edge and the actions sit at the end
  edge of the header

#### Scenario: Copy without a header

- **WHEN** `CodeBlock.Actions` with a `CodeBlock.CopyTrigger` is placed inside
  `CodeBlock.Content` and no `Header` is rendered
- **THEN** the copy button is visible in the top-end corner and does not cover
  the text of the first line

#### Scenario: Footer below the code

- **WHEN** a block has `Content` followed by `Footer`
- **THEN** the footer is rendered below the code

### Requirement: Long lines and width

In a constrained container, long lines SHALL scroll horizontally inside the
`pre` without overflowing the container. With `width="full"`, the root SHALL
fill the available width.

#### Scenario: Long line in a narrow container

- **WHEN** a block with a very long line is rendered in a 400px-wide container
- **THEN** the `pre` scrolls horizontally and the root is not wider than 400px

#### Scenario: Full width

- **WHEN** a block with short lines and `width="full"` on Root is rendered in an
  800px-wide container
- **THEN** the root is 800px wide

### Requirement: Height cap

Style props on `CodeBlock.Content` that limit its height, such as `maxH`, SHALL
limit the visible height of the code. The code SHALL then scroll vertically
inside the `pre`, and long lines SHALL still scroll horizontally.

#### Scenario: Content with a maximum height

- **WHEN** a 50-line block with a long line has `maxH` set on
  `CodeBlock.Content` to less than the height of the code
- **THEN** the content is not taller than that height
- **AND** the `pre` scrolls vertically to the last line and horizontally to the
  end of the long line

### Requirement: Code direction on right-to-left pages

The `pre` SHALL have `dir="ltr"`, so code keeps its character order on
right-to-left pages, while the header, actions and footer follow the page
direction.

#### Scenario: Right-to-left page

- **WHEN** a block is rendered inside an element with `dir="rtl"`
- **THEN** the code reads left to right with the line numbers on the left
- **AND** the header and footer are mirrored

### Requirement: Line normalization

`CodeBlock.Root` SHALL split code into lines on `\r\n`, `\n` and `\r`. One
trailing line break SHALL NOT produce an extra rendered line. Copy and download
SHALL keep the line breaks of the original `code` string (or of the trigger's
`text` prop), not those of the normalized lines.

#### Scenario: Trailing newline

- **WHEN** `code="a\nb\n"` is rendered with `showLineNumbers`
- **THEN** exactly two lines and two line numbers are rendered

#### Scenario: Copy keeps the original string

- **WHEN** the user copies `code="a\r\nb\n"`
- **THEN** the clipboard contains `"a\r\nb\n"`

### Requirement: Line numbers

When `showLineNumbers` on `CodeBlock.Root` is `true` (default `false`),
`CodeBlock.Content` SHALL render a line-number column. Numbers SHALL start at
`startLineNumber` (default `1`) and increase by one per line. The column SHALL
be at least as wide as the widest displayed number, so code on all lines
starts at the same horizontal position. Line numbers SHALL use
`user-select: none` and MUST NOT be part of copied text.

#### Scenario: Offset numbering

- **WHEN** a five-line block has `showLineNumbers startLineNumber={42}`
- **THEN** the numbers are 42, 43, 44, 45, 46

#### Scenario: Aligned code across digit counts

- **WHEN** a block shows lines 8 to 11
- **THEN** the first code character of every line starts at the same horizontal
  position

#### Scenario: Numbers are not copied or selected

- **WHEN** the user copies with the copy trigger
- **THEN** the clipboard equals the code with no line numbers
- **AND** the line-number elements have `user-select: none`

### Requirement: Line selections

`CodeBlock.Root` SHALL accept a `CodeLineSelection` in the props
`highlightedLines`, `addedLines`, `removedLines` and `outputLines`: an array of
line numbers and inclusive `[start, end]` ranges. Numbers SHALL refer to
displayed line numbers (`index + startLineNumber`). Entries that are not
integers, or ranges with `start > end`, SHALL be ignored.

#### Scenario: Range is highlighted

- **WHEN** `highlightedLines={[2, [5, 7]]}` is set
- **THEN** exactly lines 2, 5, 6 and 7 are highlighted

#### Scenario: Selection follows the start number

- **WHEN** `startLineNumber={42}` and `highlightedLines={[43]}` are set
- **THEN** the second rendered line is highlighted

#### Scenario: Invalid entries are ignored

- **WHEN** `highlightedLines={[1.5, [6, 4]]}` is set
- **THEN** no line is highlighted and no error is thrown

### Requirement: Highlighted lines

Highlighted lines SHALL get a background band that spans the full scrollable
width and works with or without the line-number column.

#### Scenario: Highlight band covers scrolled text

- **WHEN** a highlighted line is longer than the visible width and the user
  scrolls horizontally
- **THEN** the band continues behind the scrolled text

#### Scenario: Band without line numbers

- **WHEN** `highlightedLines={[2]}` is set and `showLineNumbers` is not set
- **THEN** line 2 has the highlighted background across the full width of the
  code area

### Requirement: Added and removed lines

Lines in `addedLines` and `removedLines` SHALL get the added or removed
background and a marker column showing `+` or `−`. The marker column SHALL use
`user-select: none` and SHALL render only when at least one line is added or
removed.

#### Scenario: Diff markers

- **WHEN** `addedLines={[3]}` and `removedLines={[4]}` are set
- **THEN** line 3 shows `+` with the added background and line 4 shows `−` with
  the removed background

#### Scenario: No marker column without diff lines

- **WHEN** neither `addedLines` nor `removedLines` is set
- **THEN** no marker column is rendered

### Requirement: One mark per line

A line that is in more than one of `highlightedLines`, `addedLines` and
`removedLines` SHALL get exactly one mark, chosen in this order: removed, then
added, then highlighted. That mark alone SHALL decide the line's background, its
start-edge bar or `+`/`−` marker, and the screen-reader start and end text
around it.

#### Scenario: Overlapping selections

- **WHEN** `highlightedLines={[3, 4]}`, `addedLines={[3, 4]}` and
  `removedLines={[4]}` are set
- **THEN** line 3 has the added background, shows `+`, has no start-edge bar,
  and is inside the "Added lines" start and end text only
- **AND** line 4 has the removed background, shows `−`, has no start-edge bar,
  and is inside the "Removed lines" start and end text only

### Requirement: Marked lines are not conveyed by color alone

Highlighted, added and removed lines SHALL have a visible cue that does not
depend on color: a start-edge bar for highlighted lines and the `+`/`−` marker
for added and removed lines (WCAG 1.4.1).

#### Scenario: Cue for each kind of mark

- **WHEN** `highlightedLines={[2]}`, `addedLines={[3]}` and `removedLines={[4]}`
  are set
- **THEN** line 2 has a start-edge bar, line 3 shows `+`, and line 4 shows `−`

### Requirement: Start and end text for marked runs

Each contiguous run of lines of the same kind SHALL be wrapped by visually
hidden, localized start and end text ("Highlighted lines start" / "Highlighted
lines end", "Added lines start" / "Added lines end", "Removed lines start" /
"Removed lines end"). This text SHALL use `user-select: none` and MUST NOT be
part of copied text.

#### Scenario: One announcement pair per run

- **WHEN** `highlightedLines={[[2, 4], 7]}` is set
- **THEN** there are two start texts and two end texts: one pair around lines
  2–4 and one pair around line 7

#### Scenario: Announcement text is not copied

- **WHEN** the user copies a block with highlighted lines
- **THEN** the clipboard equals the code without any announcement text

### Requirement: Word highlighting

`CodeBlock.Root` SHALL accept `highlightedWords`, a list of strings. Every
exact, case-sensitive occurrence of each string SHALL be wrapped in a `mark`
element, also when the occurrence spans more than one token. Occurrences that
overlap, also of the same string, SHALL be covered by one `mark` element.
Syntax colors inside the match SHALL be kept.

#### Scenario: Word is marked

- **WHEN** `highlightedWords={["variant"]}` is set on code containing
  `variant="primary"`
- **THEN** the text `variant` is inside a `mark` element

#### Scenario: Match across tokens

- **WHEN** `highlightedWords={["a.b"]}` is set on code `a.b`, where `a`, `.` and
  `b` are separate tokens
- **THEN** one `mark` element covers `a.b`

#### Scenario: Overlapping occurrences

- **WHEN** `highlightedWords={["ana"]}` is set on code `banana`
- **THEN** one `mark` element covers `anana`, and `b` is not marked

### Requirement: Prompt and output lines

When `prompt` is set on `CodeBlock.Root`, the prompt text SHALL be shown
before every line except the lines in `outputLines`. The prompt SHALL use
`user-select: none` and MUST NOT be part of copied text.

#### Scenario: Prompt on command lines only

- **WHEN** `prompt="$"` and `outputLines={[2]}` are set on a two-line block
- **THEN** line 1 shows `$` and line 2 shows no prompt

#### Scenario: Prompt is not copied

- **WHEN** the user copies that block
- **THEN** the clipboard does not contain the `$` prompt

### Requirement: Wrapping long lines

When `wrapLongLines` is `true` on `CodeBlock.Root`, long lines SHALL wrap
instead of scrolling horizontally. The line number, prompt and marker SHALL stay
on the first visual row of the line, and line backgrounds SHALL cover all
wrapped rows. The default SHALL be `false`.

#### Scenario: Wrapped line

- **WHEN** a long line is rendered with `wrapLongLines` in a 400px container
- **THEN** the `pre` has no horizontal overflow and the line takes more than one
  visual row
- **AND** the line number appears once, on the first row

### Requirement: Copy trigger

`CodeBlock.CopyTrigger` SHALL render an icon button with the localized
accessible name "Copy code" and SHALL work anywhere inside `CodeBlock.Root`. On
activation it SHALL copy its `text` prop if given, otherwise the Root `code`
without the lines in `outputLines`.

#### Scenario: Copy button name

- **WHEN** a `CodeBlock.CopyTrigger` is rendered
- **THEN** it is a button with the accessible name "Copy code"

#### Scenario: Custom copy text

- **WHEN** `<CodeBlock.CopyTrigger text="real-secret" />` is activated in a
  block whose code is `"***"`
- **THEN** the clipboard contains `real-secret`

### Requirement: Copied text leaves out output lines

When `CodeBlock.Root` has `outputLines`, the copy trigger SHALL copy the Root
`code` without those lines, matched by displayed line number as for the prompt.
When every line is an output line, it SHALL copy the full `code`. The prompt,
line numbers, markers and the hidden start and end texts SHALL never be copied.
The copy trigger's `text` prop SHALL replace what is copied. Download SHALL save
the full code.

#### Scenario: Only output lines

- **WHEN** `code="added 3 packages"` and `outputLines={[1]}` are set and the
  user copies
- **THEN** the clipboard contains `"added 3 packages"`

#### Scenario: Output lines are not copied

- **WHEN** `code="npm install\nadded 3 packages\nnpm test"`, `prompt="$"` and
  `outputLines={[2]}` are set and the user copies
- **THEN** the clipboard contains `"npm install\nnpm test"`

#### Scenario: Output lines follow the start number

- **WHEN** `startLineNumber={10}` and `outputLines={[11]}` are set on a
  three-line block and the user copies
- **THEN** the clipboard contains the first and third lines only

#### Scenario: Only a blank line is left

- **WHEN** `code="\nalice"` and `outputLines={[2]}` are set and the user copies
- **THEN** the clipboard does not contain `alice`

#### Scenario: Text prop replaces the copied text

- **WHEN** `outputLines={[2]}` is set and the copy trigger has `text="npm test"`
- **THEN** the clipboard contains `npm test`

#### Scenario: Download keeps output lines

- **WHEN** `outputLines={[2]}` is set and the user activates the download
  trigger
- **THEN** the downloaded file contains every line of `code`, including line 2

### Requirement: Clipboard write and fallback

The copy trigger SHALL write with the Clipboard API
(`navigator.clipboard.writeText`) and, when that API is missing or rejects, fall
back to `execCommand("copy")`. The copy SHALL count as failed when both ways
fail; a manual-copy prompt shown by the fallback SHALL count as a failure.

#### Scenario: Fallback when the Clipboard API is blocked

- **WHEN** `navigator.clipboard.writeText` rejects and `execCommand("copy")`
  succeeds
- **THEN** the copy succeeds and the live region contains "Copied"

### Requirement: Copy success feedback

On success, the copy trigger SHALL call `onCopy` exactly once, show a "copied"
icon, and announce the localized "Copied" message in a polite live region owned
by Root. The icon and message SHALL reset after `timeout` milliseconds (default
2000). Root SHALL clear the message, also when the trigger unmounts first. A
newer message SHALL replace it and restart the timer, so the timer of an
earlier copy MUST NOT clear a newer message.

#### Scenario: Successful copy

- **WHEN** the user activates the copy button once with a click, Enter or Space
- **THEN** the clipboard contains the code, `onCopy` is called once, and the
  live region contains "Copied"

#### Scenario: Feedback resets

- **WHEN** `timeout={500}` is set and the copy succeeds
- **THEN** after 500 ms the icon is the copy icon again and the live region is
  empty

#### Scenario: Trigger unmounts after copying

- **WHEN** `timeout={500}` is set and the trigger unmounts right after a
  successful copy
- **THEN** after 500 ms the live region is empty

#### Scenario: Newer message is kept

- **WHEN** a block has two copy triggers with `timeout={300}` and
  `timeout={5000}`, and the user copies with the first and then the second
- **THEN** 300 ms after the first copy the live region still contains "Copied"

### Requirement: Copy failure feedback

On failure, the copy trigger SHALL announce the localized "Copy failed" message
and call `onCopyError` exactly once with the error (`(error: Error) => void`),
and MUST NOT call `onCopy`.

#### Scenario: Copy failure

- **WHEN** `navigator.clipboard.writeText` rejects and `execCommand("copy")`
  fails
- **THEN** the live region contains "Copy failed", `onCopyError` is called once
  with an `Error`, and `onCopy` is not called

### Requirement: Download trigger

`CodeBlock.DownloadTrigger` SHALL render an icon button with the localized
accessible name "Download code". On activation it SHALL download the `text` prop
if given, otherwise the Root `code`, as a file named `fileName` with MIME type
`mimeType` (default `text/plain;charset=utf-8`), and call `onDownload` once. It
MUST NOT access browser-only APIs during render.

#### Scenario: Download starts

- **WHEN** `<CodeBlock.DownloadTrigger fileName="config.yaml" />` is activated
- **THEN** a download named `config.yaml` is started with the block's code as
  content, and `onDownload` is called once

#### Scenario: Server rendering

- **WHEN** a block with a `DownloadTrigger` is rendered on the server
- **THEN** rendering succeeds without accessing `document`, `Blob` or `URL`

### Requirement: Maximum lines

A block SHALL be collapsible when `maxLines` is set on `CodeBlock.Root` and the
code has more lines than `maxLines`. While collapsed, `CodeBlock.Content` SHALL
render only the first `maxLines` lines. Collapsing SHALL NOT change the text
that copy and download use.

#### Scenario: Collapsed block

- **WHEN** a 30-line block has `maxLines={10}`
- **THEN** 10 lines are rendered

#### Scenario: Copy while collapsed

- **WHEN** the user copies a collapsed 30-line block without output lines
- **THEN** the clipboard contains all 30 lines

### Requirement: Expand trigger

`CodeBlock.ExpandTrigger` SHALL render only when the block is collapsible. It
SHALL set `aria-expanded` and reference the `pre` of `CodeBlock.Content` with
`aria-controls`. Its label SHALL be its `children`, which is a node or a function
that receives `CodeBlockExpandTriggerRenderProps` (`{ isExpanded }`) and returns
a node; without `children` it SHALL be the localized "Show more" or "Show less".

#### Scenario: Collapsed trigger

- **WHEN** a 30-line block has `maxLines={10}`
- **THEN** the expand button shows "Show more", has `aria-expanded="false"`, and
  its `aria-controls` is the id of the `pre`

#### Scenario: Expanding

- **WHEN** the user activates the expand button
- **THEN** all 30 lines are rendered, the button shows "Show less" with
  `aria-expanded="true"`, focus stays on the button, and `onExpandedChange` is
  called with `true`

#### Scenario: Not collapsible

- **WHEN** a 5-line block has `maxLines={10}`
- **THEN** no expand button is rendered

#### Scenario: Label from a render function

- **WHEN** the children are
  `({ isExpanded }) => (isExpanded ? "Hide config" : "Show full config")`
- **THEN** the button shows "Show full config" while collapsed and "Hide config"
  while expanded

### Requirement: Expanded state

`CodeBlock.Root` SHALL support a controlled expanded state with `isExpanded` and
`onExpandedChange`, and an uncontrolled one with `defaultExpanded` (default
`false`).

#### Scenario: Controlled expanded state

- **WHEN** Root has `isExpanded={false}` and `onExpandedChange`, and the user
  activates the expand button
- **THEN** `onExpandedChange` is called with `true` and the block stays
  collapsed until `isExpanded` becomes `true`

#### Scenario: Uncontrolled start state

- **WHEN** a 30-line block has `maxLines={10}` and `defaultExpanded`
- **THEN** all 30 lines are rendered and the expand button shows "Show less"

### Requirement: Touch target size

Each trigger SHALL have a pointer target of at least 44×44 CSS pixels in every
size variant. This applies to `CodeBlock.CopyTrigger`,
`CodeBlock.DownloadTrigger` and `CodeBlock.ExpandTrigger`. When the visible
button is smaller, the hit area SHALL extend beyond the visible box.

#### Scenario: Compact copy button target

- **WHEN** `size="sm"` is set and the copy button is visibly smaller than 44px
- **THEN** a pointer press anywhere within a 44×44px area centered on the button
  activates it

### Requirement: Streaming updates

`CodeBlock.Root` SHALL accept a `code` value that changes many times per second.
On each change the block SHALL show the latest code at once, keep the scroll
position of the `pre`, and MUST NOT remount `Header`, `Actions` or triggers.
Incomplete code (for example an unterminated string or comment) SHALL render
without errors.

#### Scenario: Growing code keeps scroll position

- **WHEN** the user has scrolled the `pre` horizontally and `code` grows by one
  line
- **THEN** the horizontal scroll position does not change and the new line is
  rendered

#### Scenario: Copy button state survives updates

- **WHEN** the copy button shows its "copied" state and `code` changes
- **THEN** the copy button is not remounted and keeps its state until the
  timeout

#### Scenario: Unterminated string

- **WHEN** `code` ends inside an open string literal
- **THEN** the block renders without throwing

### Requirement: Localized messages

All user-facing strings SHALL come from `code-block.i18n.ts` under the
`Nimbus.CodeBlock.*` namespace: copy code, copied, copy failed, download code,
show more, show less, and the start/end texts for highlighted, added and removed
lines.

#### Scenario: Locale change

- **WHEN** the block is rendered with the `de` locale
- **THEN** the trigger names and announcement texts use the German messages

### Requirement: Event and prop integrity

Event handlers SHALL fire exactly once per user activation. Internal or React
Aria-only props MUST NOT appear as attributes on rendered DOM elements.

#### Scenario: No prop leakage

- **WHEN** a block with all parts is rendered
- **THEN** no internal props (such as `maxLines`, the line options,
  `onExpandedChange`) appear as DOM attributes
