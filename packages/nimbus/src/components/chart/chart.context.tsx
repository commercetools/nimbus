import { createContext, useContext } from "react";
import type { ResolvedChartSeries } from "./utils/chart-config";

/**
 * Values that `ChartContainer` resolves once and shares with the chart,
 * tooltip and legend, so labels and colors always match the drawing.
 */
export type ChartContextValue = {
  /** The rows of the chart, for `Chart.Plot` */
  data: readonly object[];
  /** Series with resolved label and CSS color, unknown keys already removed */
  series: ResolvedChartSeries[];
  /** Whether Recharts animates the drawing (prop, else off under reduced motion) */
  isAnimationActive: boolean;
  /** Whether the chart renders its tooltip */
  showTooltip: boolean;
  /** Accessible name of the chart (`aria-label` or `aria-labelledby`), for the Recharts chart element */
  labelProps: { "aria-label"?: string; "aria-labelledby"?: string };
  /** Formats every number the chart shows (`valueFormatter` of the chart) */
  valueFormatter?: (value: number) => string;
  /** Formats the category labels of the axes (`categoryFormatter` of the chart) */
  categoryFormatter?: (value: string) => string;
  /** Formats the tooltip label (`tooltipLabelFormatter` of the chart) */
  tooltipLabelFormatter?: (label: string) => string;
  /** Sets the text of the live region that announces the active data point */
  announce: (text: string) => void;
};

export const ChartContext = createContext<ChartContextValue | undefined>(
  undefined
);

/**
 * Hook to access the resolved series and the animation setting.
 * @returns The values from the surrounding `ChartContainer`
 * @throws Error if used outside of `ChartContainer`
 */
export const useChartContext = (): ChartContextValue => {
  const context = useContext(ChartContext);
  if (!context) {
    throw new Error(
      "Chart parts must be used within Chart.Root (useChartContext was called outside ChartContainer)"
    );
  }
  return context;
};
