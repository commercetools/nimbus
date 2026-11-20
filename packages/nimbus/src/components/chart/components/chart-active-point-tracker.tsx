import { useEffect, useRef } from "react";
import { useActiveTooltipDataPoints, useIsTooltipActive } from "recharts";
import { useChartContext } from "../chart.context";
import type { ChartDataPoint } from "../chart.types";

/**
 * Reports the active data point of the Recharts chart around it to
 * `onActiveDataPointChange`, and keeps it for the Space key. It draws nothing.
 * Place it inside the Recharts chart element.
 *
 * The point is `undefined` when no tooltip is shown: the pointer or focus has
 * left the chart, or Enter or Escape closed the tooltip.
 */
export const ChartActivePointTracker = () => {
  const {
    data,
    onActiveDataPointChange,
    isTooltipHidden,
    hideTooltip,
    activePointRef,
  } = useChartContext();
  const isActive = useIsTooltipActive();
  const datum = useActiveTooltipDataPoints()?.[0];

  // Recharts passes the rows of `data` themselves, so the index is the
  // position of that object
  const index =
    isActive && !isTooltipHidden && datum !== undefined
      ? data.indexOf(datum as object)
      : -1;

  // Charts pass a new callback on every render. Keep the latest one in a ref
  // and report only when the point changes.
  const callbackRef = useRef(onActiveDataPointChange);
  useEffect(() => {
    callbackRef.current = onActiveDataPointChange;
  });
  const reportedDatum = useRef<object | undefined>(undefined);

  useEffect(() => {
    const point: ChartDataPoint | undefined =
      index === -1 ? undefined : { index, datum: data[index] };
    activePointRef.current = point;
    if (reportedDatum.current === point?.datum) return;
    reportedDatum.current = point?.datum;
    callbackRef.current?.(point);
  }, [index, data, activePointRef]);

  // Escape hides the tooltip, also when the focus is not in the chart (WCAG
  // 1.4.13: content shown on hover or focus can be dismissed without moving
  // the pointer or the focus)
  const isShown = isActive && !isTooltipHidden;
  useEffect(() => {
    if (!isShown) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") hideTooltip();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isShown, hideTooltip]);

  return null;
};

ChartActivePointTracker.displayName = "ChartActivePointTracker";
