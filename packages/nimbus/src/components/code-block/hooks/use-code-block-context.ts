import { useContext } from "react";
import {
  CodeBlockContext,
  type CodeBlockContextValue,
} from "../code-block.context";

/**
 * Returns the context of the nearest `CodeBlock.Root`. Throws an error that
 * names the part when there is none.
 *
 * @param partName - The name of the calling part without the `CodeBlock.`
 * prefix, for example `"Content"`; used in the error message.
 * @returns The shared state that `CodeBlock.Root` provides.
 * @throws When the part is rendered outside `CodeBlock.Root`.
 *
 * @example
 * ```tsx
 * const CodeBlockFooter = (props: CodeBlockFooterProps) => {
 *   const { code } = useCodeBlockContext("Footer");
 *   // …
 * };
 * ```
 */
export const useCodeBlockContext = (
  partName: string
): CodeBlockContextValue => {
  const context = useContext(CodeBlockContext);
  if (!context) {
    throw new Error(`CodeBlock.${partName} must be used inside CodeBlock.Root`);
  }
  return context;
};
