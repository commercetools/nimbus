import { normalizeLines } from "./normalize-lines";

const lineBreakSeparator = /(\r\n|\r|\n)/;

/**
 * Returns `code` without the lines at `lineIndexes` (0-based indexes of the
 * lines that `normalizeLines` returns). Kept lines keep the line break that
 * followed them in `code`, so `\r\n` stays `\r\n`. The last kept line ends
 * with a line break only when `code` ends with one. Indexes outside the code
 * are ignored; without indexes, `code` is returned unchanged.
 */
export const removeLines = (
  code: string,
  lineIndexes: ReadonlySet<number>
): string => {
  if (lineIndexes.size === 0) return code;

  // Even entries are lines, odd entries are the line breaks after them.
  const parts = code.split(lineBreakSeparator);
  const lineCount = normalizeLines(code).length;
  const finalLineBreak =
    parts.length > 1 && parts[parts.length - 1] === ""
      ? parts[parts.length - 2]
      : "";

  const keptLines: Array<{ text: string; lineBreak: string }> = [];
  for (let index = 0; index < lineCount; index++) {
    if (!lineIndexes.has(index)) {
      keptLines.push({
        text: parts[2 * index],
        lineBreak: parts[2 * index + 1] ?? "",
      });
    }
  }
  if (keptLines.length === 0) return "";

  return (
    keptLines
      .map(({ text, lineBreak }, position) =>
        position < keptLines.length - 1 ? text + lineBreak : text
      )
      .join("") + finalLineBreak
  );
};
