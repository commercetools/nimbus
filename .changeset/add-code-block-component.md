---
"@commercetools/nimbus": minor
---

`CodeBlock` (Beta) and `CodeSnippet` (Beta): new components that show read-only
source code with syntax highlighting, line numbers, marked lines, and copy and
download buttons. See the
[CodeBlock docs](https://nimbus-documentation.vercel.app/components/data-display/codeblock).

### `CodeBlock` (Beta)

Compose `CodeBlock.Root` with `Header`, `Title`, `LanguageLabel`, `Actions`,
`CopyTrigger`, `DownloadTrigger`, `Content`, `ExpandTrigger` and `Footer`.

- Highlighting for tsx, typescript, javascript, jsx, json, css, markup (aliases
  `html`, `xml` and `svg`), bash, yaml, graphql, diff, sql, markdown and http,
  with aliases such as `ts`, `sh` and `yml`. Language names ignore letter case.
- Java, PHP and C# (aliases `cs` and `dotnet`) are highlighted too, also in
  Markdown code fences. Their grammars load the first time a block uses them, so
  an app downloads only the grammars it shows. In server-rendered HTML, this
  code is plain text until the page has hydrated. To get another language, ask
  the Nimbus team.
- Line numbers with a start number, highlighted lines and ranges, added and
  removed lines with `+`/`−` markers, word highlights, command prompts with
  output lines, and wrapping of long lines. Marked lines are announced to screen
  readers, and numbers, prompts and markers are never copied.
- Copy and download buttons anywhere in the block, including next to the code
  without a header. Copy leaves out output lines. Copy results are announced,
  and `onCopy` / `onCopyError` report them.
- Long code can start collapsed with `maxLines` and a "Show more" button.
- A block is a named region only when it has `aria-label` or a `Title`.
- Light and dark mode, `sm` and `md` sizes.

### `CodeSnippet` (Beta)

- One snippet from props: title, language label, copy and download buttons, line
  numbers and marked lines, word highlights, wrapping, `maxLines` with a "Show
  more" button, and a footer.
