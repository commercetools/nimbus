import type { ReactNode } from "react";
import {
  Badge,
  Box,
  Chart,
  Heading,
  SimpleGrid,
  Stack,
  Text,
} from "@commercetools/nimbus";
import { ArrowDownward, ArrowUpward } from "@commercetools/nimbus-icons";
import { expect, waitFor } from "storybook/test";

/** Numbers line up in columns when every digit has the same width */
export const figures = { fontVariantNumeric: "tabular-nums" } as const;

/**
 * The playground pages are visual regression pages, so their charts do not
 * animate: Chromatic would otherwise capture a frame in the middle of the
 * drawing.
 */
export const still = { isAnimationActive: false } as const;

/**
 * Waits until every chart has the width of its container. Chromatic takes the
 * snapshot when the play ends, and a chart that was measured before the layout
 * settled is drawn too small.
 */
export const waitForChartWidths = (canvasElement: HTMLElement) =>
  waitFor(
    () => {
      const surfaces = Array.from(
        canvasElement.querySelectorAll("svg.recharts-surface")
      );
      expect(surfaces.length).toBeGreaterThan(0);
      for (const surface of surfaces) {
        const container = surface.closest(".recharts-responsive-container");
        const containerWidth = container?.getBoundingClientRect().width ?? 0;
        expect(containerWidth).toBeGreaterThan(0);
        expect(
          Math.abs(surface.getBoundingClientRect().width - containerWidth)
        ).toBeLessThanOrEqual(2);
      }
    },
    { timeout: 5000 }
  );

/** A change against an earlier period. Green means better, also for a falling rate. */
export const Delta = ({
  children,
  falling,
}: {
  children: string;
  falling?: boolean;
}) => (
  <Badge size="2xs" colorPalette="positive">
    {falling ? <ArrowDownward /> : <ArrowUpward />}
    {children}
  </Badge>
);

/**
 * A small chart without axes, built from the Chart parts. The rows hold values
 * scaled to show the shape of a trend (see `toShape`), so it has no tooltip.
 */
export const Sparkline = ({
  label,
  data,
  dataKey,
  seriesLabel,
}: {
  label: string;
  data: Record<string, unknown>[];
  dataKey: string;
  seriesLabel: string;
}) => (
  <Box
    marginInline="-12px"
    css={{ "& .nimbus-chart__plot": { aspectRatio: "6 / 1" } }}
  >
    <Chart.Root
      aria-label={label}
      data={data}
      config={{ [dataKey]: { label: seriesLabel, palette: "ctviolet" } }}
      {...still}
    >
      <Chart.Plot>
        <Chart.Area dataKey={dataKey} />
      </Chart.Plot>
    </Chart.Root>
  </Box>
);

/** A group of variants under one heading, separated from the next by a hairline */
export function VariantGroup({
  title,
  lead,
  minChildWidth,
  children,
}: {
  title: string;
  lead: string;
  /** Fixed minimum width of a cell, for charts with a set width; default is three columns */
  minChildWidth?: string;
  children: ReactNode;
}) {
  return (
    <Stack
      as="section"
      gap="600"
      borderTopWidth="1px"
      borderColor="neutral.6"
      paddingTop="600"
    >
      <Stack gap="100">
        <Heading as="h2" size="xl">
          {title}
        </Heading>
        <Text color="fg.subtle" textStyle="md">
          {lead}
        </Text>
      </Stack>
      <SimpleGrid
        {...(minChildWidth
          ? { minChildWidth }
          : { columns: { base: 1, lg: 3 } })}
        gap="800"
      >
        {children}
      </SimpleGrid>
    </Stack>
  );
}

/** One chart with a caption that names the props that make it different */
export function Variant({
  caption,
  children,
}: {
  caption: string;
  children: ReactNode;
}) {
  return (
    <Stack gap="300" minWidth="0">
      {children}
      <Text color="fg.subtle" textStyle="sm" textAlign="center">
        {caption}
      </Text>
    </Stack>
  );
}
