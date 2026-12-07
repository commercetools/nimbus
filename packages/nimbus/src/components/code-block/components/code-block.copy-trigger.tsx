import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ContentCopy } from "@commercetools/nimbus-icons";
import { IconButton } from "@/components/icon-button/icon-button";
import { useCopyToClipboard, useLocalizedStringFormatter } from "@/hooks";
import { CodeBlockTriggerSlot } from "../code-block.slots";
import type { CodeBlockCopyTriggerProps } from "../code-block.types";
import { codeBlockMessagesStrings } from "../code-block.messages";
import { useCodeBlockContext } from "../hooks/use-code-block-context";

/**
 * CodeBlock.CopyTrigger - An icon button that copies the code to the
 * clipboard, without the `outputLines` of `CodeBlock.Content`, or copies
 * `text` when set. It shows a "copied" icon and announces the result in the
 * live region of `CodeBlock.Root`. Works anywhere inside `CodeBlock.Root`.
 *
 * @supportsStyleProps
 */
export const CodeBlockCopyTrigger = (props: CodeBlockCopyTriggerProps) => {
  const { getCopyText, announce } = useCodeBlockContext("CopyTrigger");
  const msg = useLocalizedStringFormatter(codeBlockMessagesStrings);
  const {
    text,
    onCopy,
    onCopyError,
    timeout = 2000,
    "aria-label": ariaLabel,
    ...restProps
  } = props;

  const [isCopied, setIsCopied] = useState(false);
  // Increases with every copy result, so the reset timer restarts.
  const [resultCount, setResultCount] = useState(0);

  // Without an error the copy succeeded.
  const reportResult = useCallback(
    (error?: Error) => {
      setIsCopied(error === undefined);
      setResultCount((count) => count + 1);
      if (error === undefined) {
        announce(msg.format("copied"));
        onCopy?.();
      } else {
        announce(msg.format("copyFailed"));
        onCopyError?.(error);
      }
    },
    [announce, msg, onCopy, onCopyError]
  );

  // Fallback when the Clipboard API is missing or blocked: react-use copies
  // with execCommand("copy") and sets a new state object on every call.
  // `noUserInteraction` is false when the browser could only offer a
  // manual-copy prompt, which counts as a failure.
  const [fallbackState, copyWithFallback] = useCopyToClipboard();
  // The last fallback state we already reacted to, so each call is reported
  // exactly once even when the effect re-runs for other reasons.
  const handledFallbackStateRef = useRef(fallbackState);

  useEffect(() => {
    if (fallbackState === handledFallbackStateRef.current) return;
    handledFallbackStateRef.current = fallbackState;
    reportResult(
      fallbackState.error ??
        (fallbackState.noUserInteraction
          ? undefined
          : new Error("The browser did not allow copying to the clipboard"))
    );
  }, [fallbackState, reportResult]);

  // Reset the icon and clear the live region after `timeout`
  useEffect(() => {
    if (resultCount === 0) return;
    const id = setTimeout(() => {
      setIsCopied(false);
      announce("");
    }, timeout);
    return () => clearTimeout(id);
  }, [resultCount, timeout, announce]);

  // Copies a string, not the DOM text, so line numbers, prompts and markers
  // are never included. Browser APIs are used only on press.
  const handlePress = async () => {
    const value = text ?? getCopyText();
    let isWritten = false;
    if (navigator.clipboard?.writeText !== undefined) {
      try {
        await navigator.clipboard.writeText(value);
        isWritten = true;
      } catch {
        // Blocked, for example by a permission policy in an iframe.
      }
    }
    // Reported outside the try, so an error thrown by `onCopy` is not
    // mistaken for a failed write (which would copy and report again).
    if (isWritten) {
      reportResult();
    } else {
      copyWithFallback(value);
    }
  };

  return (
    <CodeBlockTriggerSlot>
      <IconButton
        variant="ghost"
        size="xs"
        {...restProps}
        aria-label={ariaLabel ?? msg.format("copyCode")}
        onPress={handlePress}
      >
        {isCopied ? <Check /> : <ContentCopy />}
      </IconButton>
    </CodeBlockTriggerSlot>
  );
};

CodeBlockCopyTrigger.displayName = "CodeBlock.CopyTrigger";
