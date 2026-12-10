import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type {
  CodeHighlighter,
  CodeLine,
} from "../highlighter/code-highlighter.types";
import { normalizeLines } from "../utils/normalize-lines";

/**
 * A store that never changes. With it, `useSyncExternalStore` returns the
 * server snapshot on the server and while hydrating, and the client snapshot
 * otherwise.
 */
const subscribeToNothing = () => () => {};
const getClientSnapshot = () => false;
const getServerSnapshot = () => true;

/**
 * The last settled result of an asynchronous highlighter.
 */
type SettledResult = {
  /** The Promise that produced the lines. */
  request: Promise<readonly CodeLine[]>;
  /** The highlighter that produced the lines. */
  highlighter: CodeHighlighter;
  /** The resolved language id the lines were highlighted with. */
  languageId: string;
  /** The text of each line that was highlighted. */
  sourceLines: readonly string[];
  /** The highlighted lines, or plain lines when highlighting failed. */
  lines: readonly CodeLine[];
};

/**
 * Returns the highlighted lines of `code`, normalized with `normalizeLines`.
 *
 * - The result is memoized by `code`, `language` and `highlighter`. After
 *   hydration, it is computed once more (see the last point).
 * - Without a language, or for a language the highlighter does not support,
 *   the lines are plain text.
 * - When the highlighter returns a Promise, the lines always show the current
 *   `code`. While the Promise is pending, a line reuses the tokens of the last
 *   highlighted result when that result came from the same highlighter and
 *   language id and has the same text at the same line index; other lines
 *   are plain text. When the Promise resolves, its lines are used. Results
 *   for outdated input are discarded.
 * - Highlighting fails when `highlight` throws, when its Promise rejects, or
 *   when the result does not have one entry per line. The lines are then
 *   plain text.
 * - On the server and while hydrating, code that needs a grammar that loads
 *   on demand is plain text (`bundledOnly`), so that the first render in the
 *   browser matches the server HTML. It is highlighted after hydration.
 *
 * @param code - The source code, with any line breaks.
 * @param language - The language id or alias, as given to `CodeBlock.Root`.
 * @param highlighter - The engine that turns code into lines of tokens.
 * @returns One line of tokens per normalized line of `code`.
 *
 * @example
 * ```tsx
 * const highlighter = getDefaultCodeHighlighter();
 * const lines = useHighlightedLines("const a = 1;", "tsx", highlighter);
 * // lines[0] → [{ content: "const", types: ["keyword"] }, …]
 * ```
 */
export const useHighlightedLines = (
  code: string,
  language: string | undefined,
  highlighter: CodeHighlighter
): readonly CodeLine[] => {
  const lines = useMemo(() => normalizeLines(code), [code]);
  const plainLines = useMemo<readonly CodeLine[]>(
    () =>
      lines.map((line) => (line === "" ? [] : [{ content: line, types: [] }])),
    [lines]
  );

  const languageId = useMemo(
    () =>
      language === undefined
        ? undefined
        : highlighter.resolveLanguage(language),
    [language, highlighter]
  );

  // The server cannot load grammars, so it renders code that needs an
  // on-demand grammar as plain text. Hydration renders the same, even when
  // the browser has already loaded that grammar for another block.
  const bundledOnly = useSyncExternalStore(
    subscribeToNothing,
    getClientSnapshot,
    getServerSnapshot
  );

  const result = useMemo(() => {
    if (languageId === undefined || lines.length === 0) return plainLines;
    // Every part of the block counts lines from `lines`, so a result with
    // another number of lines is not used.
    const checkLineCount = (highlighted: readonly CodeLine[]) =>
      Array.isArray(highlighted) && highlighted.length === lines.length
        ? highlighted
        : plainLines;
    let highlighted: readonly CodeLine[] | Promise<readonly CodeLine[]>;
    try {
      highlighted = highlighter.highlight(lines.join("\n"), languageId, {
        bundledOnly,
      });
    } catch {
      return plainLines;
    }
    if (!(highlighted instanceof Promise)) return checkLineCount(highlighted);
    // The rejection is handled here, where the Promise is created, because
    // the effect below does not always run: not on the server, not for a
    // render that React discards, and not for the second call of this
    // function in StrictMode.
    return highlighted.then(checkLineCount, () => plainLines);
  }, [lines, plainLines, languageId, highlighter, bundledOnly]);

  const [settled, setSettled] = useState<SettledResult>();

  useEffect(() => {
    // A Promise is only returned for a resolved language id.
    if (!(result instanceof Promise) || languageId === undefined) return;
    let isCurrent = true;
    // `result` never rejects: the memo above turns a rejection into plain
    // lines.
    result.then((settledLines) => {
      if (isCurrent) {
        setSettled({
          request: result,
          highlighter,
          languageId,
          sourceLines: lines,
          lines: settledLines,
        });
      }
    });
    return () => {
      isCurrent = false;
    };
  }, [result, highlighter, languageId, lines]);

  // While a Promise is pending: the current lines, with the tokens of the
  // last result for every line whose text is unchanged at the same index.
  // Tokens from another highlighter or language would show wrong colors.
  const pendingLines = useMemo<readonly CodeLine[]>(() => {
    if (
      settled === undefined ||
      settled.highlighter !== highlighter ||
      settled.languageId !== languageId
    ) {
      return plainLines;
    }
    return plainLines.map((plainLine, index) => {
      const settledLine = settled.lines[index];
      return settledLine !== undefined &&
        settled.sourceLines[index] === lines[index]
        ? settledLine
        : plainLine;
    });
  }, [settled, highlighter, languageId, lines, plainLines]);

  if (!(result instanceof Promise)) return result;
  return settled?.request === result ? settled.lines : pendingLines;
};
