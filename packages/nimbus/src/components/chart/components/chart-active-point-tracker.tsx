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
  const { data, onActiveDataPointChange, isTooltipHidden, activePointRef } =
    useChartContext();
  const isActive = useIsTooltipActive();
  const datum = useActiveTooltipDataPoints()?.[0];

  // Recharts passes the rows of `data` themselves, so the index is the
  // position of that object
  const index =
    isActive && !isTooltipHidden && datum !== undefined
      ? data.indexOf(datum as object)
      : -1;

  // Charts pass a new callback on every render. Keep the latest one in a ref
  // and report only when the index changes.
  const callbackRef = useRef(onActiveDataPointChange);
  callbackRef.current = onActiveDataPointChange;
  const reportedIndex = useRef(-1);

  useEffect(() => {
    const point: ChartDataPoint | undefined =
      index === -1 ? undefined : { index, datum: data[index] };
    activePointRef.current = point;
    if (reportedIndex.current === index) return;
    reportedIndex.current = index;
    callbackRef.current?.(point);
  }, [index, data, activePointRef]);

  return null;
};

ChartActivePointTracker.displayName = "ChartActivePointTracker";
