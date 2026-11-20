import { createContext, useContext } from "react";

/**
 * How the stacked series of a plot are laid out: `"none"` adds the absolute
 * values, `"percent"` scales each category to the full height.
 */
export type ChartStackMode = "none" | "percent";

const ChartStackModeContext = createContext<ChartStackMode>("none");

/** Provides the stack mode of a plot to its axis parts */
export const ChartStackModeProvider = ChartStackModeContext.Provider;

/** Reads the stack mode of the surrounding plot (`"none"` outside a plot) */
export const useChartStackMode = (): ChartStackMode =>
  useContext(ChartStackModeContext);
