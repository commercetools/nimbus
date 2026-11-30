import { ChartLegendSwatchSlot } from "../chart.slots";
import { useChartContext } from "../chart.context";

/** Props of `ChartSwatch` */
export type ChartSwatchProps = {
  /** Data key (or category name) of the series, a key of `config` */
  seriesKey: string;
  /** Color of the series, a CSS value */
  color: string;
  /**
   * The mark: a color swatch, a line or a dashed line. An `icon` of the
   * config entry replaces any of them.
   * @default "swatch"
   */
  indicator?: "swatch" | "line" | "dashed";
};

/**
 * # ChartSwatch
 *
 * The marker of a series in the legend and the tooltip: the `icon` of its
 * `config` entry in the series color, or the color swatch when it has no icon.
 * It is hidden from assistive technology; the text label next to it carries
 * the name.
 */
export const ChartSwatch = ({
  seriesKey,
  color,
  indicator = "swatch",
}: ChartSwatchProps) => {
  const { config } = useChartContext();
  const icon = Object.hasOwn(config, seriesKey)
    ? config[seriesKey].icon
    : undefined;

  if (icon === undefined || icon === null) {
    if (indicator === "line") {
      return (
        <ChartLegendSwatchSlot
          aria-hidden="true"
          style={{ color }}
          width="0.25em"
          height="1em"
          borderRadius="{radii.50}"
        />
      );
    }
    if (indicator === "dashed") {
      return (
        <ChartLegendSwatchSlot
          aria-hidden="true"
          style={{ color }}
          width="0"
          height="1em"
          borderRadius="0"
          backgroundColor="transparent"
          borderInlineStart="0.125em dashed currentColor"
        />
      );
    }
    return <ChartLegendSwatchSlot aria-hidden="true" style={{ color }} />;
  }
  return (
    <ChartLegendSwatchSlot
      aria-hidden="true"
      style={{ color }}
      // The icon takes the place of the swatch
      backgroundColor="transparent"
      width="auto"
      height="auto"
      display="inline-flex"
      alignItems="center"
    >
      {icon}
    </ChartLegendSwatchSlot>
  );
};

ChartSwatch.displayName = "ChartSwatch";
