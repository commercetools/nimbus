import { useEffect, useRef } from "react";
import { useActiveTooltipDataPoints, useIsTooltipActive } from "recharts";
import { useChartContext } from "../chart.context";
import type { ChartDataPoint } from "../chart.types";

/**
 * Key that a chart can set on the row copies it gives to Recharts, with the
 * index of the row in `data`. `Pie` copies a row into its tooltip payload and
 * keeps symbol keys, so the tracker finds the exact row, also when two rows
 * have the same values.
 */
export const CHART_ROW_INDEX = Symbol("nimbus.chart.rowIndex");

/**
 * Finds the row of `data` that an active tooltip payload came from. Cartesian
 * charts pass the row itself. `Pie` passes a copy that adds fields to the row,
 * and a payload from an earlier render can hold a row of an earlier `data`
 * array. So when the row is not found by identity, it is the first row whose
 * fields all have the same value in the payload.
 */
const findRowIndex = (data: readonly object[], datum: object): number => {
  const byIdentity = data.indexOf(datum);
  if (byIdentity !== -1) return byIdentity;
  const marked = (datum as { [CHART_ROW_INDEX]?: number })[CHART_ROW_INDEX];
  if (marked !== undefined) return marked;
  const payload = datum as Record<string, unknown>;
  return data.findIndex((row) =>
    Object.entries(row).every(([key, value]) => Object.is(payload[key], value))
  );
};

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

  const index =
    isActive && !isTooltipHidden && datum !== undefined
      ? findRowIndex(data, datum as object)
      : -1;

  // Charts pass a new callback on every render. Keep the latest one in a ref
  // and report only when the point changes.
  const callbackRef = useRef(onActiveDataPointChange);
  useEffect(() => {
    callbackRef.current = onActiveDataPointChange;
  });
  const reportedIndex = useRef(-1);

  useEffect(() => {
    const point: ChartDataPoint | undefined =
      index === -1 ? undefined : { index, datum: data[index] };
    activePointRef.current = point;
    // Compare the index, not the row: a consumer can pass a new `data` array
    // on every render, and that must not report the same point again.
    if (reportedIndex.current === index) return;
    reportedIndex.current = index;
    callbackRef.current?.(point);
  }, [index, data, activePointRef]);

  return null;
};

ChartActivePointTracker.displayName = "ChartActivePointTracker";
