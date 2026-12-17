import { createContext } from "react";
import type {
  CodeLine,
  CodeLineSelection,
} from "./highlighter/code-highlighter.types";
import type { CodeBlockActionsPlacement } from "./code-block.types";

/**
 * Shared state that `CodeBlock.Root` provides to its parts.
 */
export type CodeBlockContextValue = {
  /** The original `code` string; download uses it. */
  code: string;
  /** The `language` prop as given (not resolved). */
  language: string | undefined;
  /** The highlighted, normalized lines. */
  lines: readonly CodeLine[];
  /** Whether `CodeBlock.Content` shows a line-number column. */
  showLineNumbers: boolean;
  /** The displayed number of the first line. */
  startLineNumber: number;
  /** The `highlightedLines` prop, in displayed line numbers. */
  highlightedLines: CodeLineSelection | undefined;
  /** The `addedLines` prop, in displayed line numbers. */
  addedLines: CodeLineSelection | undefined;
  /** The `removedLines` prop, in displayed line numbers. */
  removedLines: CodeLineSelection | undefined;
  /** The `highlightedWords` prop. */
  highlightedWords: readonly string[] | undefined;
  /** The text shown before every line that is not an output line. */
  prompt: string | undefined;
  /**
   * The `outputLines` prop resolved to 0-based line indexes; lines outside
   * the code are left out.
   */
  outputLineIndexes: ReadonlySet<number>;
  /** Whether long lines wrap instead of scrolling horizontally. */
  wrapLongLines: boolean;
  /** The number of lines shown while collapsed, when the block is collapsible. */
  maxLines: number | undefined;
  /** Whether the code has more lines than `maxLines`. */
  isCollapsible: boolean;
  /** Whether all lines are shown. */
  isExpanded: boolean;
  /** Expands or collapses the block. */
  setExpanded: (isExpanded: boolean) => void;
  /** The id that `CodeBlock.Title` renders. */
  titleId: string;
  /** Registers a rendered title; returns a function that removes it. */
  registerTitle: () => () => void;
  /**
   * Returns the text that `CodeBlock.CopyTrigger` copies by default: `code`
   * without the output lines, or the full `code` when no other line is left.
   * Call it only in event handlers.
   */
  getCopyText: () => string;
  /** The id of the scrollable code element, for `aria-controls`. */
  contentId: string;
  /**
   * Writes a message to the polite live region of the block and clears it
   * after `clearAfter` milliseconds. A newer message replaces it and restarts
   * the timer.
   */
  announce: (message: string, clearAfter: number) => void;
};

/**
 * Internal context shared between `CodeBlock.Root` and its parts.
 *
 * @internal
 */
export const CodeBlockContext = createContext<
  CodeBlockContextValue | undefined
>(undefined);

/**
 * Tells `CodeBlock.Actions` whether it is placed in the header or next to the
 * code.
 *
 * @internal
 */
export const CodeBlockActionsPlacementContext = createContext<
  CodeBlockActionsPlacement | undefined
>(undefined);
