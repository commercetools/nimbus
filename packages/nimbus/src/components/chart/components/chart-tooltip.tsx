import { useEffect } from "react";
import { useNumberFormatter } from "react-aria";
import type { TooltipContentProps } from "recharts";
import { useChartContext } from "../chart.context";
import {
  ChartLegendSwatchSlot,
  ChartTooltipItemSlot,
  ChartTooltipLabelSlot,
  ChartTooltipSlot,
  ChartTooltipValueSlot,
} from "../chart.slots";

/** Props of `ChartTooltip`: the content props that Recharts passes, plus `nameKey` */
export type ChartTooltipProps = Partial<
  TooltipContentProps<number | string, string | number>
> & {
  /**
   * Key of the data field that holds the category name. Set it for charts
   * whose payload entries carry no category name (radial charts name them
   * after the value key and use the row index as label). The category is
   * then read from the data row, and the label is left out.
   */
  nameKey?: string;
  /**
   * Key of the data field that holds the value. Set it for charts that plot a
   * changed value, for example a value clamped to a maximum. The tooltip and
   * the live region then show the value of the data row, not the plotted one.
   */
  valueKey?: string;
  /**
   * Keys of several data fields that make up one data point, for a pie with
   * one ring per key. The tooltip then shows one row per key, with the value
   * of that field, under the category name. Set `nameKey` too.
   */
  valueKeys?: readonly string[];
  /**
   * Names for the value keys, for rows of `valueKeys` and for the rows of
   * series whose data key is a key of this record. Without a name the row
   * shows the key (for `valueKeys`) or the label from `config`.
   */
  valueLabels?: Record<string, string>;
  /**
   * Key of the data field whose value is the header of the tooltip, for
   * example the name of a ring in a stacked radial chart.
   */
  labelKey?: string;
};

/**
 * # ChartTooltip
 *
 * Content for the Recharts `<Tooltip content={...} />`. A screen reader
 * announces the active data point through the polite live region of the chart
 * root, so the visible tooltip is hidden from assistive technology. Each row
 * shows the swatch, label and value of a series, read from the resolved chart
 * config. Entries that are not in the config are left out.
 *
 * @example
 * ```tsx
 * <Tooltip content={<ChartTooltip />} />
 * ```
 */
export const ChartTooltip = (props: ChartTooltipProps) => {
  const {
    active,
    payload,
    nameKey,
    valueKey,
    valueKeys,
    valueLabels,
    labelKey,
  } = props;
  const firstRow = payload?.[0]?.payload as Record<string, unknown> | undefined;
  // With `nameKey`, the label would be the row index, not a name. `labelKey`
  // takes the header from the data row.
  const rawLabel =
    labelKey !== undefined
      ? firstRow?.[labelKey]
      : nameKey === undefined
        ? props.label
        : undefined;
  const { series, announce, valueFormatter, tooltipLabelFormatter } =
    useChartContext();
  const numberFormatter = useNumberFormatter();

  let categoryLabel: string | undefined;
  const rows: {
    rowKey: string;
    item: (typeof series)[number];
    value: unknown;
  }[] =
    !active || !payload
      ? []
      : valueKeys && nameKey !== undefined
        ? // One row per value key, under the category of the active row
          (() => {
            const category = firstRow?.[nameKey];
            const item = series.find((s) => s.key === String(category));
            if (!item) return [];
            categoryLabel = item.label;
            return valueKeys.map((key) => ({
              rowKey: key,
              item: { ...item, label: valueLabels?.[key] ?? key },
              value: firstRow?.[key],
            }));
          })()
        : payload.flatMap((entry) => {
            const category =
              nameKey === undefined
                ? undefined
                : (entry.payload as Record<string, unknown> | undefined)?.[
                    nameKey
                  ];
            const found =
              (category === undefined
                ? undefined
                : series.find((s) => s.key === String(category))) ??
              series.find((s) => s.key === String(entry.dataKey)) ??
              series.find((s) => s.key === String(entry.name));
            const rowValue =
              valueKey === undefined
                ? undefined
                : (entry.payload as Record<string, unknown> | undefined)?.[
                    valueKey
                  ];
            if (!found) return [];
            const name = valueLabels?.[String(entry.dataKey)];
            return [
              {
                rowKey: found.key,
                item: name === undefined ? found : { ...found, label: name },
                value: rowValue === undefined ? entry.value : rowValue,
              },
            ];
          });

  // One function builds the visible text and the live region text, so they
  // always say the same.
  const label =
    categoryLabel !== undefined
      ? categoryLabel
      : rawLabel === undefined ||
          rawLabel === "" ||
          labelKey !== undefined ||
          !tooltipLabelFormatter
        ? rawLabel
        : tooltipLabelFormatter(String(rawLabel));
  const formatValue = (value: unknown) => {
    if (typeof value !== "number") return String(value);
    return valueFormatter
      ? valueFormatter(value)
      : numberFormatter.format(value);
  };
  const text = [
    label === undefined || label === "" ? "" : String(label),
    ...rows.map(({ item, value }) => `${item.label} ${formatValue(value)}`),
  ]
    .filter(Boolean)
    .join(", ");
  const announcement = rows.length === 0 ? "" : text;

  useEffect(() => {
    announce(announcement);
  }, [announce, announcement]);
  // Clear the region when the tooltip goes away
  useEffect(() => () => announce(""), [announce]);

  if (rows.length === 0) return null;

  return (
    <ChartTooltipSlot aria-hidden="true">
      {label !== undefined && label !== "" && (
        <ChartTooltipLabelSlot>{String(label)}</ChartTooltipLabelSlot>
      )}
      {rows.map(({ rowKey, item, value }) => (
        <ChartTooltipItemSlot key={rowKey}>
          <ChartLegendSwatchSlot
            aria-hidden="true"
            style={{ color: item.color }}
          />
          <span>{item.label}</span>
          <ChartTooltipValueSlot>{formatValue(value)}</ChartTooltipValueSlot>
        </ChartTooltipItemSlot>
      ))}
    </ChartTooltipSlot>
  );
};

ChartTooltip.displayName = "ChartTooltip";
