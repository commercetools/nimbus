import type { ReactElement } from "react";
import type {
  ChartBaseProps,
  ChartCategoryFormatterProps,
} from "@/components/charts/chart/chart.types";

// ============================================================
// RENDER FUNCTION PAYLOAD
// ============================================================

/**
 * What `renderCategoryLabel` receives for one spoke label.
 */
export type RadarCategoryLabelPoint = {
  /** Horizontal position of the label anchor in the chart, in px */
  x: number;
  /** Vertical position of the label anchor in the chart, in px */
  y: number;
  /** Position of the spoke (the row in `data`) */
  index: number;
  /** The category name of the spoke, after `categoryFormatter` */
  value: string;
  /** The row of `data` itself */
  datum: object;
  /** How the text should be anchored to `x`, so that it points away from the center */
  textAnchor: "start" | "middle" | "end";
};

// ============================================================
// MAIN PROPS
// ============================================================

/**
 * Props of the `RadarChart` component. Chakra style props apply to the root
 * element.
 */
export type RadarChartProps = ChartBaseProps &
  ChartCategoryFormatterProps & {
    /**
     * Key of the data field that names each spoke of the radar, for example
     * `"skill"`
     */
    xAxisKey: string;
    /**
     * Data keys of the series to draw, in drawing order. Each key must exist
     * in `config`; keys that are missing there are skipped.
     */
    series: string[];
    /**
     * Shows the polar grid (the rings and spokes) behind the series
     * @default true
     */
    showGrid?: boolean;
    /**
     * Draws a dot at each corner of each polygon.
     * @default false
     */
    showDots?: boolean;
    /**
     * Radius of the dots in px. Used with `showDots`.
     */
    dotSize?: number;
    /**
     * Opacity of the polygon fill, from `0` (outline only) to `1`. Values
     * outside that range are set to the nearest limit.
     * @default 0.3
     */
    polygonFillOpacity?: number;
    /**
     * Shape of the grid rings: polygons that follow the spokes, or circles.
     * @default "polygon"
     */
    gridShape?: "polygon" | "circle";
    /**
     * Shows the grid lines from the center to each spoke label.
     * @default true
     */
    showRadialLines?: boolean;
    /**
     * Fills the area inside the grid with the color of the first series, at a
     * low opacity.
     * @default false
     */
    gridFill?: boolean;
    /**
     * Radii of the grid rings in px, for example `[90]` for one ring. Without
     * it the grid draws its default rings. The radii do not change when the
     * chart is resized.
     */
    gridRadii?: readonly number[];
    /**
     * Shows an axis with value labels along one spoke. The labels use the
     * value formatting of the chart.
     * @default false
     */
    showRadiusAxis?: boolean;
    /**
     * Angle of the radius axis in degrees (counterclockwise from 3 o'clock, as
     * in Recharts). Used with `showRadiusAxis`.
     * @default 60
     */
    radiusAxisAngle?: number;
    /**
     * Draws your own spoke label instead of the default text. The label is
     * purely decorative: Nimbus hides it from assistive technology and gives it
     * no pointer events and no focus. Do not use color as the only signal. The
     * spoke names are still in the tooltip. Return `null` to draw nothing for a
     * spoke.
     */
    renderCategoryLabel?: (
      point: RadarCategoryLabelPoint
    ) => ReactElement | null;
  };
