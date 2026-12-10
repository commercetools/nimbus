import type { ReactNode, FC, Ref } from "react";
import type { DataTableRowKeyResolver } from "./utils/row-keys.utils";
import type { DataTableRegistry } from "./utils/registry.types";
import type {
  SortDirection as RaSortDirection,
  TableHeaderProps as RaTableHeaderProps,
  ColumnProps as RaColumnProps,
  TableBodyProps as RaTableBodyProps,
  RowProps as RaRowProps,
  CellProps as RaCellProps,
  Selection,
  Key,
  DragAndDropHooks as RaDragAndDropHooks,
} from "react-aria-components";
import type {
  HTMLChakraProps,
  UnstyledProp,
} from "@chakra-ui/react/styled-system";
import type { UPDATE_ACTIONS } from "./constants";
import type { OmitInternalProps } from "../../type-utils";

// ============================================================
// RECIPE PROPS
// ============================================================

type DataTableSlotRecipeProps = {
  /** Whether to truncate cell content with ellipsis */
  truncated?: boolean;
  /**
   * Controls cell padding, header padding and cell text size.
   *
   * Supported values are `sm`, `md` and `lg`; they match the sizes of
   * `Table`. `xl` is the default and keeps the cell padding, header height and
   * text from before this prop existed. It is deprecated: do not pass `xl`
   * explicitly — use `md`, the default in the next major release. `lg` is the
   * larger option.
   */
  size?: DataTableSize;
  /**
   * Vertical cell padding (`condensed` reduces it from 16px to 12px).
   *
   * @deprecated Use `size` instead. `size` sets the default text size and the
   * density (cell padding). Ignored when `size` is set. Will be removed in the
   * next major release.
   */
  density?: "default" | "condensed";
} & UnstyledProp;

// ============================================================
// SLOT PROPS
// ============================================================

export type DataTableRootSlotProps = HTMLChakraProps<
  "div",
  DataTableSlotRecipeProps
>;

export type DataTableTableSlotProps = Omit<
  HTMLChakraProps<"table">,
  "translate"
> & {
  translate?: "yes" | "no";
  ref?: React.Ref<HTMLTableElement>;
  /**
   * Drag-and-drop hooks returned by `useDragAndDrop`.
   * When provided, enables drag-and-drop on the table.
   */
  dragAndDropHooks?: RaDragAndDropHooks;
};

export type DataTableHeaderSlotProps = HTMLChakraProps<"thead">;
export type DataTableColumnSlotProps = HTMLChakraProps<"th">;
export type DataTableBodySlotProps = HTMLChakraProps<"tbody">;
export type DataTableRowSlotProps = HTMLChakraProps<"tr">;
export type DataTableCellSlotProps = HTMLChakraProps<"td">;

// ============================================================
// HELPER TYPES
// ============================================================

export type SortDirection = RaSortDirection;

export type SortDescriptor = {
  column: string;
  direction: SortDirection;
};

export type DataTableColumnItem<T extends object = Record<string, unknown>> = {
  id: string;
  header: ReactNode;
  accessor: (row: T) => ReactNode;
  render?: (cell: {
    value: unknown;
    row: T;
    column: DataTableColumnItem<T>;
  }) => ReactNode;
  isResizable?: boolean;
  width?: number | null;
  defaultWidth?: number | null;
  minWidth?: number | null;
  maxWidth?: number | null;
  sticky?: boolean;
  align?: "start" | "center" | "end" | "stretch";
  isSortable?: boolean;
  isRowHeader?: boolean;
  headerIcon?: ReactNode;
  [key: string]: unknown;
};

export type DataTableRowItem<T extends object = Record<string, unknown>> = T & {
  id: string;
  isDisabled?: boolean;
  [key: string]: unknown;
};

export type DataTableNestedContentOptions = {
  /** Collapses the nested content for the current row */
  close: () => void;
};

/**
 * @deprecated Use `DataTableSize` and the `size` prop instead. Will be
 * removed in the next major release.
 */
export type DataTableDensity = "default" | "condensed";

/**
 * Size of a DataTable. `sm`, `md` and `lg` match the sizes of `Table`; `xl`
 * is the deprecated default that keeps the appearance from before `size`
 * existed.
 */
export type DataTableSize = "sm" | "md" | "lg" | "xl";

/**
 * Options for `DataTableApi.scrollToRow`.
 */
export type DataTableScrollToRowOptions = {
  /**
   * Where the row ends up in the visible area, which starts below the header.
   * `"nearest"` does not scroll when the row is already fully visible, and
   * otherwise scrolls the shortest distance. The first and last rows stop at
   * the edges of the scroll range. A sticky row that is stuck at an edge never
   * scrolls, whatever `align` is, because it is already in view.
   *
   * @default "nearest"
   */
  align?: "start" | "center" | "end" | "nearest";
  /**
   * How the table scrolls. `"auto"` scrolls instantly. `"smooth"` scrolls
   * instantly when the user prefers reduced motion.
   *
   * @default "auto"
   */
  behavior?: ScrollBehavior;
  /**
   * Also move keyboard focus to the row after the scroll. React Aria's focused
   * key is always set, so the next Tab or arrow key starts at the row. Ignored
   * for a disabled row.
   *
   * @default false
   */
  focus?: boolean;
};

/**
 * The imperative handle that `DataTable` writes to `apiRef`.
 */
export type DataTableApi = {
  /**
   * Scrolls a row into view. Call it after the rows have rendered.
   *
   * Resolves `true` when the row is at its final position. Resolves `false`,
   * without scrolling, for a key that is not a shown row: an unknown key, a row
   * that `search` hides, or a nested child row. It also resolves `false` when
   * `DataTable.Root` is used without `DataTable.Table`. It resolves `false`
   * too, without moving focus, when the row is not in place when the scrolling
   * ends: the user scrolled during a smooth scroll, the container does not
   * scroll (a smooth scroll that does not move for 500ms gives up), or the row
   * moved or was removed while the scroll ran.
   *
   * Rejects with a `DOMException` named `"AbortError"` when a newer call
   * replaces it, and when the table unmounts. Ignore that error:
   * `.catch((error) => { if (error.name !== "AbortError") throw error; })`.
   *
   * A disabled row is scrolled to, and the Promise resolves `true`, but focus
   * does not change.
   */
  scrollToRow: (
    key: string,
    options?: DataTableScrollToRowOptions
  ) => Promise<boolean>;
  /**
   * The element that scrolls: the same element as the `ref` of the component.
   * `null` before the table has mounted.
   */
  getScrollContainer: () => HTMLDivElement | null;
};

export type DataTableCustomSettings = {
  icon?: ReactNode;
  label: ReactNode;
  panel: ReactNode;
};

export type DataTableContextValue<T extends object = Record<string, unknown>> =
  {
    columns: DataTableColumnItem<T>[];
    rows: DataTableRowItem<T>[];
    visibleColumns?: string[];
    renderEmptyState?: RaTableBodyProps<T>["renderEmptyState"];
    search?: string;
    sortDescriptor?: SortDescriptor;
    selectedKeys?: Selection;
    defaultSelectedKeys?: Selection;
    expanded: Set<string>;
    allowsSorting?: boolean;
    selectionMode?: "none" | "single" | "multiple";
    disallowEmptySelection?: boolean;
    maxHeight?: string | number;
    isTruncated?: boolean;
    /**
     * @deprecated Nothing in DataTable reads this any more; the recipe gets its
     * density from the root. Use `size`. Will be removed in the next major
     * release.
     */
    density?: "default" | "condensed";
    /** Resolved size (the default applied), used for internal column widths */
    size: DataTableSize;
    /**
     * Whether the table has had `xl` as its size at any render (no `size`, or
     * `size="xl"`). Once set it stays set, so the layout settings panel keeps
     * offering `xl` after another size is chosen.
     */
    hasBeenXl: boolean;
    nestedKey?: string;
    onSortChange?: (descriptor: SortDescriptor) => void;
    onSelectionChange?: (keys: Selection) => void;
    isRowClickable: boolean;
    hasRenderNestedContent: boolean;
    onRowClickRef: React.RefObject<
      ((row: DataTableRowItem<T>) => void) | undefined
    >;
    renderNestedContent?: (
      row: DataTableRowItem<T>,
      options: DataTableNestedContentOptions
    ) => ReactNode;
    toggleExpand: (id: string, columnId?: string) => void;
    /**
     * Resolves a row's identity. Every key the table reports or accepts comes
     * from here, so internal state can never disagree with the key React Aria
     * uses for the collection. Stable across renders.
     */
    getRowKey: DataTableRowKeyResolver<T>;
    activeColumns: DataTableColumnItem<T>[];
    filteredRows: DataTableRowItem<T>[];
    sortedRows: DataTableRowItem<T>[];
    showExpandColumn: boolean;
    hasExpandableContent: boolean;
    /**
     * Whether the checkbox selection column exists: `selectionMode` is not
     * `"none"`. The header, the row cells and the nested row's `colSpan` all
     * read this value.
     */
    showSelectionColumn: boolean;
    showPinColumn: boolean;
    /**
     * The ids of the pinned rows on screen, in display order. A pinned row
     * that the search hides is not in it. `pinnedRows` holds every pinned id.
     */
    pinnedRowIds: string[];
    selectRowLabel: string;
    disabledKeys?: Selection;
    draggableKeys?: ReadonlySet<string>;
    stickyRows?: Set<string>;
    /** What `apiRef` needs from rows, header and cells. Stable across renders. */
    registry: DataTableRegistry;
    onRowActionRef: React.RefObject<
      ((row: DataTableRowItem<T>) => void) | undefined
    >;
    isResizable?: boolean;
    pinnedRows: Set<string>;
    togglePin: (id: string) => void;
    onColumnsChangeRef: React.RefObject<
      ((columns: DataTableColumnItem<T>[]) => void) | undefined
    >;
    onSettingsChangeRef: React.RefObject<
      | ((
          action:
            | (typeof UPDATE_ACTIONS)[keyof typeof UPDATE_ACTIONS]
            | string
            | undefined,
          value?: DataTableSize
        ) => void)
      | undefined
    >;
  };

export type TableSelectionContextValue = {
  selectedKeys?: Selection;
  defaultSelectedKeys?: Selection;
  onSelectionChange?: (keys: Selection) => void;
};

export type CustomSettingsContextValue = {
  customSettings?: DataTableCustomSettings;
};

type DataTableVariantProps = OmitInternalProps<
  DataTableRootSlotProps,
  "columns" | "rows"
>;

// ============================================================
// MAIN PROPS
// ============================================================

export type DataTableProps<T extends object = Record<string, unknown>> = Omit<
  DataTableVariantProps,
  "truncated"
> & {
  /**
   * React ref to be forwarded to the root element
   */
  ref?: React.Ref<HTMLDivElement>;
  /**
   * Receives the imperative handle: `scrollToRow(key, options)` and
   * `getScrollContainer()`. The handle is `null` until the table has mounted.
   * `ref` still points to the root element.
   */
  apiRef?: Ref<DataTableApi>;
  /**
   * Drag-and-drop hooks returned by `useDragAndDrop`.
   * When provided, enables row drag-and-drop reordering.
   */
  dragAndDropHooks?: RaDragAndDropHooks;
  /**
   * Row ids that can be dragged, as any iterable (`Set`, array, ...). Rows not
   * listed show a hidden, disabled drag button labelled "Row cannot be
   * reordered", cannot start a drag, and stay focusable, clickable and valid
   * drop targets.
   * `undefined` (default) makes every row draggable; an empty iterable makes
   * none draggable. Needs `dragAndDropHooks`. A disabled row is never
   * draggable; a listed disabled row shows its drag handle as disabled.
   *
   * Not supported together with `selectionMode` or expandable rows.
   * `onReorder` reports positions in the displayed order, which matters when
   * column sorting is on. Pass a stable value (for example from `useMemo`).
   */
  draggableKeys?: Iterable<Key>;
  /**
   * Row ids that stay visible at the top or bottom edge of the scroll area when
   * they are scrolled out of view. Several sticky rows stack in row order below
   * the header at the top, and at the bottom edge. A sticky row has a slight
   * background highlight.
   *
   * Needs `maxHeight`, as the sticky header does: without it no row is sticky,
   * and a warning is logged in development. Also in development, a warning is
   * logged when a stack is taller than half of the visible height. Ids that are
   * not top-level rows are ignored. Virtualized tables are not covered.
   *
   * Pass a new `Set` to change it (a `Set` changed in place is not noticed), and
   * keep it stable between renders (for example with `useMemo`). A background
   * set on a sticky row must be opaque, or rows scrolling under it show through.
   */
  stickyRows?: Set<string>;
  columns: DataTableColumnItem<T>[];
  unstyled?: boolean;
  rows: DataTableRowItem<T>[];
  visibleColumns?: string[];
  /** Content to render when the table has no rows. Defaults to a localized "No Data" message. */
  renderEmptyState?: RaTableBodyProps<T>["renderEmptyState"];
  isResizable?: boolean;
  allowsSorting?: boolean;
  search?: string;
  maxHeight?: string | number;
  sortDescriptor?: SortDescriptor;
  defaultSortDescriptor?: SortDescriptor;
  onSortChange?: (descriptor: SortDescriptor) => void;
  selectionMode?: "none" | "single" | "multiple";
  disallowEmptySelection?: boolean;
  selectedKeys?: Selection;
  defaultSelectedKeys?: Selection;
  onSelectionChange?: (keys: Selection) => void;
  /**
   * @deprecated Use `onRowAction` instead. Called in the same cases; ignored
   * when `onRowAction` is also passed.
   */
  onRowClick?: (row: DataTableRowItem<T>) => void;
  /** Renders a full-width nested content panel below a row when expanded. The function receives the row, so it can render different content per row. The options object provides a `close` callback for collapsing the panel from within. */
  renderNestedContent?: (
    row: DataTableRowItem<T>,
    options: DataTableNestedContentOptions
  ) => ReactNode;
  children?: ReactNode;
  /**
   * Vertical cell padding (`condensed` reduces it from 16px to 12px).
   *
   * @deprecated Use `size` instead. `size` sets the default text size and the
   * density (cell padding). Ignored when `size` is set. Will be removed in the
   * next major release.
   */
  density?: DataTableDensity;
  isTruncated?: boolean;
  footer?: ReactNode;
  /**
   * @deprecated Use `renderNestedContent` instead, and read the nested data from
   * the row it receives: `renderNestedContent={(row) => row.children}`. Still
   * works; will be removed in a future major version.
   */
  nestedKey?: string;
  /** Row ids that are disabled, or `"all"` to disable every row. Disabled rows cannot be selected or activated. A row can also be disabled by setting `isDisabled: true` in its data. */
  disabledKeys?: Selection;
  /**
   * Called when the user activates a row: by clicking it, or by pressing Enter
   * while the row or one of its cells has focus. Space selects the row and does
   * not activate it. Never called for disabled rows, or when the click or Enter
   * lands on a control inside a cell (a link, a button, a checkbox, a text
   * field). Clicks wait
   * about 300 ms so that double-clicking a word to select it does not activate
   * the row; Enter activates immediately.
   */
  onRowAction?: (row: DataTableRowItem<T>) => void;
  /** Controlled expansion state - map of row IDs to their expanded state */
  expandedRows?: Set<string>;
  /** Default expansion state for uncontrolled mode */
  defaultExpandedRows?: Set<string>;
  /** Callback fired when expansion state changes. Receives the new expanded set, the ID of the toggled row, and the column ID that triggered the expansion (if triggered by a cell click). */
  onExpandRowsChange?: (
    expanded: Set<string>,
    toggledRowId?: string,
    columnId?: string
  ) => void;
  /** Whether to show the pin column. Defaults to `true`. */
  allowsPinning?: boolean;
  /** Whether to show the expand chevron column. When `false`, rows with nested content are expanded by activating the row (click or Enter). If `onRowAction` is also provided, both the expand toggle and `onRowAction` fire. Defaults to `true`. */
  allowsExpandColumn?: boolean;
  pinnedRows?: Set<string>;
  defaultPinnedRows?: Set<string>;
  onPinToggle?: (rowId: string) => void;
  onColumnsChange?: (columns: DataTableColumnItem<T>[]) => void;
  /**
   * Called when the user changes a setting in the Layout settings tab of
   * `DataTable.Manager`. `changeSize` passes the chosen `DataTableSize` as
   * `value`; the other actions pass no value.
   */
  onSettingsChange?: (
    action:
      (typeof UPDATE_ACTIONS)[keyof typeof UPDATE_ACTIONS] | string | undefined,
    value?: DataTableSize
  ) => void;
  customSettings?: DataTableCustomSettings;
};

// Not generic over the row type — DataTableHeader receives columns from
// context which defaults to Record<string, unknown>; the row type isn't
// available at the header level without a larger threading change.
/** Render props passed to custom DataTable.Header children. */
export type DataTableColumnRenderProps = {
  columns: DataTableColumnItem[];
  allowsSorting: boolean;
};

/**Combined props for the TableHeader element (Chakra styles + Aria behavior). */
export type DataTableHeaderProps<T extends DataTableColumnItem> = Omit<
  RaTableHeaderProps<T>,
  "children"
> &
  Omit<DataTableHeaderSlotProps, "children"> & {
    ref?: Ref<HTMLTableSectionElement>;
    children?: (renderProps: DataTableColumnRenderProps) => ReactNode;
  };

/** Combined props for the Column element (Chakra styles + Aria behavior). */
export type DataTableColumnProps = RaColumnProps &
  Omit<DataTableColumnSlotProps, "width" | "minWidth" | "maxWidth"> & {
    ref?: Ref<HTMLTableCellElement>;
    column?: DataTableColumnItem;
    unstyled?: boolean;
    isInternalColumn?: boolean;
    tabIndex?: number;
  };
/** Type signature for the `DataTable.Column` sub-component. */
export type DataTableColumnComponent = FC<DataTableColumnProps>;

/** Per-row state computed by DataTable.Body and passed to custom render functions. */
export type DataTableRowRenderProps = {
  isExpanded: boolean;
  isPinned: boolean;
  isFirstPinned: boolean;
  isLastPinned: boolean;
  isSinglePinned: boolean;
  /**
   * `true` when `draggableKeys` is set and does not contain this row. The row
   * renders a visually hidden, disabled drag button and cannot start a drag.
   * A listed disabled row is `false`: its handle shows, disabled.
   * It is `false` for every row when `dragAndDropHooks` is not set, because
   * `draggableKeys` has no effect then.
   */
  isDragDisabled: boolean;
  /**
   * `true` when the row is sticky: its id is in `stickyRows` and the table has
   * `maxHeight`. It is `false` for every other row, also when `stickyRows` is
   * not set.
   */
  isSticky: boolean;
};

/**
 * Combined props for the TableBody element (Chakra styles + Aria behavior).
 *
 * **Reactivity constraint:** custom `children` render functions are only
 * re-invoked when row data, expansion, or pin state changes. They should
 * derive output purely from the `row` and `renderProps` arguments — closing
 * over external React state will produce stale renders. Route reactive values
 * through the `rows` array or row keys instead. If you need rows to
 * re-render in response to additional values, pass a `dependencies` array —
 * it is merged with the internal dependency tracking.
 */
export type DataTableBodyProps<T extends DataTableRowItem> = Omit<
  RaTableBodyProps<T>,
  "children"
> &
  Omit<DataTableBodySlotProps, "children"> & {
    ref?: Ref<HTMLTableSectionElement>;
    children?: (
      row: DataTableRowItem<T>,
      renderProps: DataTableRowRenderProps
    ) => ReactNode;
  };

/** Render props passed to custom DataTable.Row children for rendering cells. */
export type DataTableCellRenderProps<
  T extends object = Record<string, unknown>,
> = {
  columns: DataTableColumnItem<T>[];
  row: DataTableRowItem<T>;
  isDisabled: boolean;
};

/** Combined props for the Row element (Chakra styles + Aria behavior). */
export type DataTableRowProps<T extends DataTableRowItem> = Omit<
  RaRowProps<T>,
  "children"
> &
  Omit<DataTableRowSlotProps, "children"> & {
    ref?: Ref<HTMLTableRowElement>;
    row: T;
    children?: (renderProps: DataTableCellRenderProps<T>) => ReactNode;
  };

/** Combined props for the Cell element (Chakra styles + Aria behavior). */
export type DataTableCellProps = RaCellProps &
  DataTableCellSlotProps & {
    ref?: Ref<HTMLTableCellElement>;
    isDisabled?: boolean;
  };

/**
 * Type for column list items used in the DataTable.Manager component
 * with DraggableList for managing column visibility and order.
 */
export type ColumnManagerListItem = {
  id: string;
  label: React.ReactNode;
};
