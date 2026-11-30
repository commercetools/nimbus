import type { KeyboardEvent as ReactKeyboardEvent } from "react";

/** Events that this module sent itself, so that it does not remap them again */
const resent = new WeakSet<Event>();

/**
 * Recharts moves the active data point with ArrowRight and ArrowLeft only, and
 * in a chart with horizontal bars it moves in the opposite direction. Bars are
 * stacked from top to bottom, so ArrowDown and ArrowUp are the keys that match
 * what the user sees. Call this from a capture handler of the chart root: it
 * sends ArrowDown as the key that moves to the next category, ArrowUp as the
 * key that moves to the previous one, and swallows ArrowLeft and ArrowRight.
 * Only keys pressed on the chart itself are changed, not keys in the legend.
 *
 * @param event - The keydown event of the chart root, in the capture phase
 */
export const remapVerticalArrowKeys = (
  event: ReactKeyboardEvent<HTMLElement>
) => {
  if (resent.has(event.nativeEvent)) return;
  const target = event.target as Element;
  if (!target.closest(".recharts-wrapper")) return;
  // In this layout Recharts reads ArrowLeft as "next" and ArrowRight as "previous"
  const key =
    event.key === "ArrowDown"
      ? "ArrowLeft"
      : event.key === "ArrowUp"
        ? "ArrowRight"
        : undefined;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && !key) return;

  event.stopPropagation();
  event.preventDefault();
  if (!key) return;
  const next = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
  });
  resent.add(next);
  target.dispatchEvent(next);
};
