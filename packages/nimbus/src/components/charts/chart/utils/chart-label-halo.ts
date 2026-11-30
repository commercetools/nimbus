/**
 * A ring of the page background color around label text, so it stays readable
 * where it crosses a bar or a line.
 */
export const chartLabelHalo = {
  stroke: "var(--nimbus-colors-bg)",
  strokeWidth: 4,
  strokeLinejoin: "round",
  paintOrder: "stroke",
} as const;
