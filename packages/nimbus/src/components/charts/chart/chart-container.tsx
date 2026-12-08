import {
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { ResponsiveContainer } from "recharts";
import { Skeleton } from "@/components/skeleton/skeleton";
import { VisuallyHidden } from "@/components/visually-hidden/visually-hidden";
import { useLocalizedStringFormatter } from "@/hooks";
import { ChartContext } from "./chart.context";
import { chartMessagesStrings } from "./chart.messages";
import {
  ChartCenterSlot,
  ChartEmptySlot,
  ChartPlotSlot,
  ChartRootSlot,
} from "./chart.slots";
import type { ChartContainerProps, ChartDataPoint } from "./chart.types";
import { ChartLegend } from "./components/chart-legend";
import { usePrefersReducedMotion } from "./hooks";
import { resolveChartConfig, resolveIsAnimationActive } from "./utils";

/**
 * Milliseconds before a chart follows a new size of its container, so that a
 * size that lasts only one frame is ignored. A full page screenshot in Chromium
 * (Chromatic, Playwright `fullPage`) sets a 1×1 px viewport for one frame before
 * the full size. Without the wait, the chart takes the narrow size, and the
 * screenshot shows it scaled down: Recharts sizes the wrapper one render before
 * the drawing in it.
 */
const RESIZE_DELAY_MS = 50;

/**
 * # ChartContainer
 *
 * Shared root of all charts (internal). Sizes the chart with a default aspect
 * ratio, shows the loading skeleton or the empty state, resolves the series
 * colors once and shares them, with the animation setting, through context.
 * The legend is shown for two or more series, or for one series with
 * `showLegend`.
 *
 * @supportsStyleProps
 */
export const ChartContainer = (props: ChartContainerProps) => {
  const {
    ref,
    data,
    config,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    isLoading = false,
    showTooltip = true,
    showLegend = false,
    isAnimationActive,
    valueFormatter,
    categoryFormatter,
    tooltipLabelFormatter,
    onActiveDataPointChange,
    onDataPointClick,
    defaultActiveIndex,
    onKeyDown,
    onKeyDownCapture,
    onMouseMove,
    seriesKeys,
    renderTooltipContent,
    tooltipIndicator = "swatch",
    showTooltipLabel = true,
    showTooltipCursor = true,
    legendPosition = "bottom",
    centerContent,
    centerLabel,
    children,
    ...rest
  } = props;
  const msg = useLocalizedStringFormatter(chartMessagesStrings);
  const centerLabelId = useId();
  const prefersReducedMotion = usePrefersReducedMotion();
  // Escape hides the tooltip until the next pointer move or arrow key
  const [isTooltipHidden, setIsTooltipHidden] = useState(false);
  const hideTooltip = useCallback(() => setIsTooltipHidden(true), []);
  // The active data point, for the Space key
  const activePointRef = useRef<ChartDataPoint | undefined>(undefined);
  // Set by a bar click, so that the click is not reported a second time by the chart
  const isItemClickReportedRef = useRef(false);
  // Text of the live region. The region stays mounted, so a screen reader
  // announces each change of the active data point.
  const [announcement, setAnnouncement] = useState("");

  // Charts pass a new array on every render. Memoizing on the joined keys
  // resolves (and warns) only when the keys or the config change.
  const keysId = JSON.stringify(seriesKeys);
  const stableKeys = useMemo(() => JSON.parse(keysId) as string[], [keysId]);
  // An inline `config={{ ... }}` is a new object on every render. Keying on its
  // serialized form keeps the series (and the development warnings) from being
  // recomputed on every render.
  // An `icon` is a React element and can hold circular references, so the key
  // holds only the label and palette of each entry. Icons are read from
  // `config` when they are drawn.
  const configKey = JSON.stringify(
    Object.entries(config ?? {}).map(([name, entry]) => [
      name,
      entry.label,
      entry.palette,
    ])
  );
  const series = useMemo(
    () => resolveChartConfig(config, stableKeys),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `configKey` stands for `config`
    [configKey, stableKeys]
  );

  const labelProps = useMemo(
    () => ({ "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby }),
    [ariaLabel, ariaLabelledby]
  );

  const contextValue = useMemo(
    () => ({
      data,
      series,
      config,
      isAnimationActive: resolveIsAnimationActive(
        isAnimationActive,
        prefersReducedMotion
      ),
      showTooltip,
      labelProps,
      valueFormatter,
      categoryFormatter,
      tooltipLabelFormatter,
      onActiveDataPointChange,
      onDataPointClick,
      defaultActiveIndex,
      isTooltipHidden,
      hideTooltip,
      activePointRef,
      isItemClickReportedRef,
      announce: setAnnouncement,
      renderTooltipContent,
      tooltipIndicator,
      showTooltipLabel,
      showTooltipCursor,
      legendPosition,
    }),
    [
      data,
      series,
      config,
      isAnimationActive,
      prefersReducedMotion,
      showTooltip,
      labelProps,
      valueFormatter,
      categoryFormatter,
      tooltipLabelFormatter,
      onActiveDataPointChange,
      onDataPointClick,
      defaultActiveIndex,
      isTooltipHidden,
      hideTooltip,
      renderTooltipContent,
      tooltipIndicator,
      showTooltipLabel,
      showTooltipCursor,
      legendPosition,
    ]
  );

  // Escape closes the tooltip only while the focus is on the chart and a
  // tooltip is shown. The event stops there, so a parent such as a dialog does
  // not close with the same key press. With no tooltip shown, Escape bubbles on.
  const handleKeyDownCapture = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDownCapture?.(event);
    // After Escape, Recharts still has its keyboard state on. Without this, the
    // Enter key would toggle that state off and the tooltip would need a second
    // Enter to show again. Stop the event here, before Recharts sees it.
    if (
      event.key === "Enter" &&
      isTooltipHidden &&
      (event.target as Element).closest(".recharts-wrapper")
    ) {
      event.stopPropagation();
      setIsTooltipHidden(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    // Only keys pressed on the chart itself, not on the legend
    if (!(event.target as Element).closest(".recharts-wrapper")) return;
    if (event.key === "Escape" && showTooltip && activePointRef.current) {
      event.stopPropagation();
      hideTooltip();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      setIsTooltipHidden(false);
    } else if (
      event.key === " " &&
      !event.repeat &&
      onDataPointClick &&
      activePointRef.current
    ) {
      // Space activates the active point, once per key press. Without the
      // callback, Space keeps its default behavior.
      event.preventDefault();
      onDataPointClick(activePointRef.current);
    }
  };

  const isEmpty = data.length === 0;
  const isLegendShown =
    series.length >= 2 || (series.length === 1 && showLegend);

  if (isLoading) {
    return (
      <ChartRootSlot
        ref={ref}
        role="group"
        {...labelProps}
        {...rest}
        onKeyDown={onKeyDown}
        onKeyDownCapture={onKeyDownCapture}
        onMouseMove={onMouseMove}
        aria-busy="true"
      >
        <ChartPlotSlot>
          <Skeleton width="100%" height="100%" />
        </ChartPlotSlot>
      </ChartRootSlot>
    );
  }

  if (isEmpty) {
    return (
      <ChartRootSlot
        ref={ref}
        role="group"
        {...labelProps}
        {...rest}
        onKeyDown={onKeyDown}
        onKeyDownCapture={onKeyDownCapture}
        onMouseMove={onMouseMove}
      >
        <ChartPlotSlot>
          <ChartEmptySlot role="status">{msg.format("empty")}</ChartEmptySlot>
        </ChartPlotSlot>
      </ChartRootSlot>
    );
  }

  return (
    <ChartContext.Provider value={contextValue}>
      <ChartRootSlot
        ref={ref}
        role="group"
        {...labelProps}
        {...rest}
        onKeyDown={handleKeyDown}
        onKeyDownCapture={handleKeyDownCapture}
        // `centerLabel` joins the description of the group
        aria-describedby={
          [rest["aria-describedby"], centerLabel ? centerLabelId : undefined]
            .filter(Boolean)
            .join(" ") || undefined
        }
        onMouseMove={(event) => {
          onMouseMove?.(event);
          setIsTooltipHidden(false);
        }}
      >
        {isLegendShown && legendPosition === "top" && <ChartLegend />}
        <ChartPlotSlot>
          <ResponsiveContainer
            width="100%"
            height="100%"
            debounce={RESIZE_DELAY_MS}
          >
            {children}
          </ResponsiveContainer>
          {centerContent !== undefined && (
            <ChartCenterSlot aria-hidden="true">
              {centerContent}
            </ChartCenterSlot>
          )}
        </ChartPlotSlot>
        {isLegendShown && legendPosition === "bottom" && <ChartLegend />}
        {centerLabel && (
          <VisuallyHidden as="div" id={centerLabelId}>
            {centerLabel}
          </VisuallyHidden>
        )}
        <VisuallyHidden as="div" role="status" aria-live="polite" aria-atomic>
          {announcement}
        </VisuallyHidden>
      </ChartRootSlot>
    </ChartContext.Provider>
  );
};

ChartContainer.displayName = "ChartContainer";
