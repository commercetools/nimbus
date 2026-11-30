import { useEffect, useRef, type ReactNode } from "react";
import { Box, useColorMode } from "@commercetools/nimbus";
import { waitFor } from "storybook/test";

/**
 * Helpers shared by the chart stories. Only stories import this file; it is
 * not exported from any `index.ts`, and the `.test-` name keeps it out of the
 * generated type declarations.
 */

/** The Recharts svg, once the chart has been measured */
export const findSvg = (canvasElement: HTMLElement) =>
  waitFor(() => {
    const svg = canvasElement.querySelector("svg.recharts-surface");
    if (!svg) throw new Error("chart not drawn yet");
    return svg;
  });

/** The tooltip element, or null when none is shown */
export const tooltipText = (root: HTMLElement) =>
  root.querySelector(".nimbus-chart__tooltip");

/** The polite live region of the chart root, which announces the active data point */
export const liveRegion = (root: HTMLElement) =>
  root.querySelector<HTMLElement>('[role="status"][aria-live="polite"]');

/** Red channel of the legend text color: low in light mode, high in dark mode */
export const legendRed = (root: HTMLElement): number => {
  const legend = root.querySelector<HTMLElement>(".nimbus-chart__legend")!;
  return Number(getComputedStyle(legend).color.match(/\d+/)![0]);
};

/**
 * Switches the color mode to dark while mounted, with the same hook an app
 * uses. The Storybook theme decorator lets next-themes own the mode class on
 * the document root, so adding a `dark` class by hand would leave both
 * `light` and `dark` there and the light tokens would win.
 */
export const DarkMode = ({ children }: { children: ReactNode }) => {
  const { colorMode, setColorMode } = useColorMode();
  // The setter gets a new identity on every mode change, so hold it in a ref
  // and switch the mode only once, on mount.
  const setColorModeRef = useRef(setColorMode);
  setColorModeRef.current = setColorMode;
  const initialMode = useRef(colorMode);
  useEffect(() => {
    const previousMode = initialMode.current ?? "light";
    setColorModeRef.current("dark");
    return () => setColorModeRef.current(previousMode);
  }, []);
  return (
    <Box bg="bg" p="400">
      {children}
    </Box>
  );
};

/**
 * The x axis labels with their position, and the bounds of the chart svg.
 * Used to check that every label is drawn and none is cut off at an edge.
 */
export const xAxisLabels = (root: HTMLElement) => {
  const svg = root
    .querySelector("svg.recharts-surface")!
    .getBoundingClientRect();
  return {
    svgLeft: svg.left,
    svgRight: svg.right,
    labels: Array.from(
      root.querySelectorAll(".recharts-cartesian-axis-tick-label text")
    ).map((text) => {
      const box = text.getBoundingClientRect();
      return { text: text.textContent ?? "", left: box.left, right: box.right };
    }),
  };
};

/**
 * The Y axis tick labels and the chart edge. Used to check that the labels are
 * drawn, none is cut off at the left edge, and they have the tick text color.
 */
export const yAxisLabels = (root: HTMLElement) => {
  const svg = root
    .querySelector("svg.recharts-surface")!
    .getBoundingClientRect();
  const texts = Array.from(
    root.querySelectorAll<SVGTextElement>(".recharts-yAxis-tick-labels text")
  );
  return {
    svgLeft: svg.left,
    texts,
    lefts: texts.map((text) => text.getBoundingClientRect().left),
    fills: texts.map((text) => getComputedStyle(text).fill),
  };
};

/** Fill color of the first X axis tick label */
export const xAxisFill = (root: HTMLElement) =>
  getComputedStyle(
    root.querySelector<SVGTextElement>(".recharts-xAxis-tick-labels text")!
  ).fill;
