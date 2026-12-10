/**
 * One highlighted piece of a line.
 *
 * @internal
 */
export type CodeToken = {
  /**
   * The text of the token. Never contains a line break.
   */
  content: string;
  /**
   * Token types from the outermost to the innermost syntax element, for
   * example `["tag", "punctuation"]`. Empty for plain text.
   */
  types: readonly string[];
};

/**
 * One line of highlighted code, as a list of tokens. An empty line has no
 * tokens.
 *
 * @internal
 */
export type CodeLine = readonly CodeToken[];

/**
 * The engine that turns code into lines of typed tokens. Code blocks use the
 * one highlighter that `getDefaultCodeHighlighter` returns; the type is not
 * part of the public API.
 *
 * @internal
 */
export type CodeHighlighter = {
  /**
   * Returns the canonical id of a language or alias, or `undefined` when the
   * language is not supported (the code is then shown as plain text).
   */
  resolveLanguage(language: string): string | undefined;
  /**
   * Highlights `code` as `language`. Returns one entry per line of `code`; the
   * joined token contents of each line equal that line. Returns a Promise
   * while a grammar that the code needs is still loading. When it throws, its
   * Promise rejects, or the result has another number of lines, the code is
   * shown as plain text.
   */
  highlight(
    code: string,
    language: string,
    options?: CodeHighlightOptions
  ): readonly CodeLine[] | Promise<readonly CodeLine[]>;
};

/**
 * Options for `CodeHighlighter.highlight`.
 *
 * @internal
 */
export type CodeHighlightOptions = {
  /**
   * When `true`, code that needs a grammar that loads on demand is returned
   * as plain text, even when that grammar has loaded, and nothing is loaded.
   * Server rendering and hydration use it: the server cannot load grammars,
   * so the first render in the browser must not use them either.
   */
  bundledOnly?: boolean;
};

/**
 * Line numbers and inclusive `[start, end]` ranges of displayed line numbers,
 * for example `[2, [5, 7]]` for lines 2, 5, 6 and 7.
 */
export type CodeLineSelection = ReadonlyArray<
  number | readonly [start: number, end: number]
>;
