import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { useDisclosureState } from "react-stately";
import { useSlotRecipe } from "@chakra-ui/react/styled-system";
import { VisuallyHidden } from "@/components/visually-hidden/visually-hidden";
import { extractStyleProps } from "@/utils";
import { CodeBlockRootSlot } from "../code-block.slots";
import {
  CodeBlockContext,
  type CodeBlockContextValue,
} from "../code-block.context";
import type { CodeBlockRootProps } from "../code-block.types";
import { getDefaultCodeHighlighter } from "../highlighter/create-prism-highlighter";
import { useHighlightedLines } from "../hooks/use-highlighted-lines";
import { removeLines } from "../utils/remove-lines";
import { toLineNumberSet } from "../utils/line-selection";

/**
 * CodeBlock.Root - Holds the code, highlights it, and provides shared state to
 * all parts, including the line options that `CodeBlock.Content` renders and
 * the output lines that `CodeBlock.CopyTrigger` leaves out. Renders a
 * `section`.
 *
 * The section is a region only when it has a name: a non-blank `aria-label`,
 * else the text of `CodeBlock.Title`. The Title is detected after mount, so
 * server-rendered HTML has no region until then.
 *
 * @supportsStyleProps
 */
export const CodeBlockRoot = (props: CodeBlockRootProps) => {
  const {
    code,
    language,
    showLineNumbers = false,
    startLineNumber = 1,
    highlightedLines,
    addedLines,
    removedLines,
    highlightedWords,
    prompt,
    outputLines,
    wrapLongLines = false,
    maxLines,
    isExpanded,
    defaultExpanded = false,
    onExpandedChange,
    "aria-label": ariaLabel,
    children,
    ref,
    ...restProps
  } = props;
  const recipe = useSlotRecipe({ key: "nimbusCodeBlock" });
  const [recipeProps, restRecipeProps] = recipe.splitVariantProps(restProps);
  const [styleProps, functionalProps] = extractStyleProps(restRecipeProps);

  const highlighter = getDefaultCodeHighlighter();
  const lines = useHighlightedLines(code, language, highlighter);
  const expandedState = useDisclosureState({
    isExpanded,
    defaultExpanded,
    onExpandedChange,
  });

  const titleId = useId();
  const contentId = useId();
  const [titleCount, setTitleCount] = useState(0);
  const registerTitle = useCallback(() => {
    setTitleCount((count) => count + 1);
    return () => setTitleCount((count) => count - 1);
  }, []);

  // Output lines as 0-based indexes, the form that copy and the prompt
  // column of `CodeBlock.Content` use. Lines outside the code are left out.
  const lastLineNumber = startLineNumber + lines.length - 1;
  const outputLineIndexes = useMemo<ReadonlySet<number>>(
    () =>
      new Set(
        Array.from(
          toLineNumberSet(outputLines, startLineNumber, lastLineNumber),
          (lineNumber) => lineNumber - startLineNumber
        )
      ),
    [outputLines, startLineNumber, lastLineNumber]
  );
  // When every line is an output line, nothing would be left, so the full
  // code is copied instead. `lines` has one entry per line of `code`, and
  // `outputLineIndexes` holds only indexes of those lines.
  const lineCount = lines.length;
  const getCopyText = useCallback(
    () =>
      outputLineIndexes.size === lineCount
        ? code
        : removeLines(code, outputLineIndexes),
    [code, lineCount, outputLineIndexes]
  );

  // `count` re-keys the message node, so an identical message (a second copy)
  // is announced again.
  const [announcement, setAnnouncement] = useState({
    message: "",
    count: 0,
    clearAfter: 0,
  });
  const announce = useCallback(
    (message: string, clearAfter: number) =>
      setAnnouncement((previous) => ({
        message,
        count: previous.count + 1,
        clearAfter,
      })),
    []
  );

  // Root owns the timer that clears the message, so a newer message cancels
  // it, and the message is still cleared when the part that announced it
  // unmounts.
  useEffect(() => {
    if (announcement.message === "") return;
    const id = setTimeout(
      () => setAnnouncement((previous) => ({ ...previous, message: "" })),
      announcement.clearAfter
    );
    return () => clearTimeout(id);
  }, [announcement]);

  const isCollapsible =
    maxLines !== undefined && maxLines >= 0 && lines.length > maxLines;

  const contextValue = useMemo<CodeBlockContextValue>(
    () => ({
      code,
      language,
      lines,
      showLineNumbers,
      startLineNumber,
      highlightedLines,
      addedLines,
      removedLines,
      highlightedWords,
      prompt,
      outputLineIndexes,
      wrapLongLines,
      maxLines,
      isCollapsible,
      isExpanded: expandedState.isExpanded,
      setExpanded: expandedState.setExpanded,
      titleId,
      registerTitle,
      getCopyText,
      contentId,
      announce,
    }),
    [
      code,
      language,
      lines,
      showLineNumbers,
      startLineNumber,
      highlightedLines,
      addedLines,
      removedLines,
      highlightedWords,
      prompt,
      outputLineIndexes,
      wrapLongLines,
      maxLines,
      isCollapsible,
      expandedState.isExpanded,
      expandedState.setExpanded,
      titleId,
      registerTitle,
      getCopyText,
      contentId,
      announce,
    ]
  );

  // A region only when named: unnamed blocks would otherwise be landmarks
  // with the same name (axe `landmark-unique`). A blank `aria-label` is no
  // name, so the Title names the block instead.
  const hasAriaLabel = ariaLabel !== undefined && ariaLabel.trim() !== "";
  const nameProps = hasAriaLabel
    ? { role: "region", "aria-label": ariaLabel }
    : titleCount > 0
      ? { role: "region", "aria-labelledby": titleId }
      : {};

  return (
    <CodeBlockContext.Provider value={contextValue}>
      <CodeBlockRootSlot
        ref={ref}
        {...nameProps}
        {...recipeProps}
        {...styleProps}
        {...functionalProps}
      >
        {children}
        {/*
         * Always-mounted polite live region for copy feedback.
         * aria-atomic ensures the full message is announced.
         */}
        <VisuallyHidden>
          <span aria-live="polite" aria-atomic="true">
            <span key={announcement.count}>{announcement.message}</span>
          </span>
        </VisuallyHidden>
      </CodeBlockRootSlot>
    </CodeBlockContext.Provider>
  );
};

CodeBlockRoot.displayName = "CodeBlock.Root";
