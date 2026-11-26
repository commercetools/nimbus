import type { ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { composeStories } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Box, Stack } from "@commercetools/nimbus";
import * as coverage from "./chart.variants-coverage.stories";
import { VariantGroup } from "./chart.playground.parts";

/**
 * All 70 variants of the charts .com/charts) that the
 * Nimbus charts can draw, built with Nimbus props only. The charts are the
 * stories of `chart.variants-coverage.stories.tsx`, rendered side by side, so the
 * page and the tests always show the same charts. Each caption is the name of
 * the coverage story: the variant it replicates.
 *
 * Where Nimbus differs on purpose: area charts keep the `monotone` curve where
 * uses `natural`, and series colors that are not palette names are not
 * supported.
 */
const meta: Meta = {
  title: "Playground/Charts/Variants",
};

export default meta;

type Story = StoryObj;

const composed = composeStories(coverage) as unknown as Record<
  string,
  ComponentType
>;

/** "AreaStackedExpand" becomes "Stacked expand" for the prefix "Area" */
const caption = (name: string, prefix: string) => {
  const words = name
    .slice(prefix.length)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase();
  return words ? words[0].toUpperCase() + words.slice(1) : "Default";
};

const namesOf = (prefix: string) =>
  Object.keys(composed).filter((name) => name.startsWith(prefix));

const Gallery = ({
  prefix,
  title,
  lead,
}: {
  prefix: string;
  title: string;
  lead: string;
}) => (
  <Box
    maxWidth="1400px"
    marginInline="auto"
    paddingX={{ base: "400", md: "800" }}
    paddingY="800"
  >
    <VariantGroup title={title} lead={lead} minChildWidth="640px">
      {namesOf(prefix).map((name) => {
        const Chart = composed[name];
        return (
          <Stack key={name} gap="300" minWidth="0">
            <Chart />
            <Box
              textAlign="center"
              color="fg.subtle"
              textStyle="sm"
              data-variant={name}
            >
              {title} · {caption(name, prefix)}
            </Box>
          </Stack>
        );
      })}
    </VariantGroup>
  </Box>
);

/** Plays: the page draws one chart for each coverage story of the type */
const drawsAll =
  (prefix: string): NonNullable<Story["play"]> =>
  async ({ canvasElement }) => {
    const count = namesOf(prefix).length;
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll("svg.recharts-surface").length
      ).toBeGreaterThanOrEqual(count)
    );
    await expect(canvasElement.querySelectorAll("[data-variant]").length).toBe(
      count
    );
  };

export const Area: Story = {
  render: () => (
    <Gallery
      prefix="Area"
      title="Area"
      lead="Default, stacked, legend, linear, step, percent, gradient, axes, icons and a filter."
    />
  ),
  play: drawsAll("Area"),
};

export const Bar: Story = {
  render: () => (
    <Gallery
      prefix="Bar"
      title="Bar"
      lead="Stacked, horizontal, labels, negative values, active bar, multiple, mixed and a switch."
    />
  ),
  play: drawsAll("Bar"),
};

export const Line: Story = {
  render: () => (
    <Gallery
      prefix="Line"
      title="Line"
      lead="Curves, dots, custom dots, labels and a switch."
    />
  ),
  play: drawsAll("Line"),
};

export const Pie: Story = {
  render: () => (
    <Gallery
      prefix="Pie"
      title="Pie"
      lead="Legend, donut, text in the hole, active slice, labels, separators and rings."
    />
  ),
  play: drawsAll("Pie"),
};

export const Radar: Story = {
  render: () => (
    <Gallery
      prefix="Radar"
      title="Radar"
      lead="Dots, lines only, grid shapes and fills, custom labels, radius axis, legend and icons."
    />
  ),
  play: drawsAll("Radar"),
};

export const Radial: Story = {
  render: () => (
    <Gallery
      prefix="Radial"
      title="Radial"
      lead="Rings with a track, labels, grid, text in the middle, short sweep and stacked."
    />
  ),
  play: drawsAll("Radial"),
};

export const Tooltip: Story = {
  render: () => (
    <Gallery
      prefix="Tooltip"
      title="Tooltip"
      lead="Indicators, labels, cursor, formatters, icons and custom content."
    />
  ),
  play: drawsAll("Tooltip"),
};
