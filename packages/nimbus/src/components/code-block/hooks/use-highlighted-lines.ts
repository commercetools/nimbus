import { useEffect, useMemo, useState } from "react";
import type {
  CodeHighlighter,
  CodeLine,
} from "../highlighter/code-highlighter.types";
import { normalizeLines } from "../utils/normalize-lines";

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
  /** The highlighted lines, or plain lines when the Promise rejected. */
  lines: readonly CodeLine[];
};

/**
 * Returns the highlighted lines of `code`, normalized with `normalizeLines`.
 *
 * - The result is memoized by `code`, `language` and `highlighter`.
 * - Without a language, or for a language the highlighter does not support,
 *   the lines are plain text.
 * - When the highlighter returns a Promise, the lines always show the current
 *   `code`. While the Promise is pending, a line reuses the tokens of the last
 *   highlighted result when that result came from the same highlighter and
 *   language id and has the same text at the same line index; other lines
 *   are plain text. When the Promise resolves, its lines are used. Results
 *   for outdated input are discarded, and a rejected Promise gives plain
 *   lines.
 *
 * @param code - The source code, with any line breaks.
 * @param language - The language id or alias, as given to `CodeBlock.Root`.
 * @param highlighter - The engine that turns code into lines of tokens.
 * @returns One line of tokens per normalized line of `code`.
 *
 * @example
 * ```tsx
 * const highlighter = useCodeHighlighter();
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

  const result = useMemo(() => {
    if (languageId === undefined || lines.length === 0) return plainLines;
    return highlighter.highlight(lines.join("\n"), languageId);
  }, [lines, plainLines, languageId, highlighter]);

  const [settled, setSettled] = useState<SettledResult>();

  useEffect(() => {
    // A Promise is only returned for a resolved language id.
    if (!(result instanceof Promise) || languageId === undefined) return;
    let isCurrent = true;
    const settle = (settledLines: readonly CodeLine[]) => {
      if (isCurrent) {
        setSettled({
          request: result,
          highlighter,
          languageId,
          sourceLines: lines,
          lines: settledLines,
        });
      }
    };
    result.then(settle, () => settle(plainLines));
    return () => {
      isCurrent = false;
    };
  }, [result, highlighter, languageId, lines, plainLines]);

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
