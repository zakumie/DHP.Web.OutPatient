import { useCallback, useMemo, ReactNode } from 'react';
import { Column, Item } from '@coreui/react-pro/dist/components/smart-table/CSmartTableInterface';
import { useRowHover } from './useRowHover';
import { useExpansionState } from './useExpansionState';
import { ExpandIcon } from './ExpandIcon';

// ─── Public types ──────────────────────────────────────────────────────────────

export interface ExpandableConfig<T = any> {
  /** Expanded row render function */
  expandedRowRender?: (record: T, index: number, indent: number, expanded: boolean) => ReactNode;
  /** Whether row can be expanded */
  isRowExpandable?: (record: T) => boolean;
  /** Expand row by clicking row @default false */
  expandRowByClick?: boolean;
  /** Custom expand icon */
  expandIcon?: (props: {
    expanded: boolean;
    onExpand: (record: T, e: React.MouseEvent) => void;
    record: T;
  }) => ReactNode;
  /** Controlled expanded row keys */
  expandedRowKeys?: string[];
  /** Default expanded row keys */
  defaultExpandedRowKeys?: string[];
  /** Callback when expand state changes */
  onExpandedRowsChange?: (expandedKeys: string[]) => void;
  /** Default expand all rows */
  defaultExpandAllRows?: boolean;
  /** Fixed the expand icon column @default 'left' */
  fixed?: boolean | 'left' | 'right';
  /** Indent size for nested rows */
  indentSize?: number;
  /** Show expand column @default true */
  showExpandColumn?: boolean;
  /** Column width for expand icon @default '40px' */
  columnWidth?: string | number;
  /** Column title for expand icon */
  columnTitle?: ReactNode;
}

export interface UseExpandableTableProps<T = any> {
  items: T[];
  columns: (string | Column)[];
  expandable?: ExpandableConfig<T>;
  getRowKey?: (record: T) => string;
  scopedColumns?: any;
  onRowClick?: (item: T, index: number, columnName: string, event: any) => void;
  striped?: boolean;
}

export interface UseExpandableTableReturn<T = any> {
  enhancedColumns: (string | Column)[];
  scopedColumns: any;
  handleRowClick: (item: T, index: number, columnName: string, event: any) => void;
  expandedRowKeys: Set<string>;
  toggleRowExpansion: (record: T, event?: React.MouseEvent) => void;
  isRowExpanded: (record: T) => boolean;
  isRowExpandable: (record: T) => boolean;
  enhancedItems: T[];
}

// ─── Config defaults ───────────────────────────────────────────────────────────

const EXPANDABLE_DEFAULTS: Partial<ExpandableConfig> = {
  expandRowByClick: false,
  showExpandColumn: true,
  fixed: 'left' as const,
  columnWidth: '40px',
};

function withDefaults<T>(cfg: ExpandableConfig<T>): ExpandableConfig<T> & typeof EXPANDABLE_DEFAULTS {
  return { ...EXPANDABLE_DEFAULTS, ...cfg };
}

// ─── Main hook ─────────────────────────────────────────────────────────────────

export function useExpandableTable<T extends Item = Item>({
  items,
  columns,
  expandable,
  getRowKey = (record: any) => record.id || record.key,
  scopedColumns: existingScopedColumns,
  onRowClick: existingOnRowClick,
  striped = true,
}: UseExpandableTableProps<T>): UseExpandableTableReturn<T> {
  const config = expandable ? withDefaults(expandable) : undefined;

  // ── Sub-hooks ────────────────────────────────────────────────────────────────
  const { onHoverEnter, onHoverLeave } = useRowHover();

  // Expansion state is always called (hooks can't be conditional),
  // but the result is only used when `expandable` is provided.
  const {
    expandedKeys,
    toggle: toggleRowExpansion,
    isExpanded: isRowExpanded,
    isExpandable: isRowExpandable,
  } = useExpansionState({
    items,
    expandable: expandable ?? ({} as ExpandableConfig<T>),
    getRowKey,
  });

  // ── Striping helper ──────────────────────────────────────────────────────────
  const stripeClassAt = useCallback(
    (index: number) => (striped && index % 2 === 0 ? 'striped-row' : ''),
    [striped],
  );

  // ── Enhanced items (striping + hover + data attrs) ───────────────────────────
  const enhancedItems = useMemo(() => {
    if (!items || !config) return items;

    return items.map((item, visualIdx) => {
      const rowKey = getRowKey(item);
      const expanded = isRowExpanded(item);
      const stripeClass = stripeClassAt(visualIdx);

      return {
        ...item,
        _stripeClass: stripeClass,
        _props: {
          ...item._props,
          'data-row-key': rowKey,
          className: [item._props?.className, expanded && 'expanded-parent-row', stripeClass]
            .filter(Boolean)
            .join(' '),
          style: {
            ...item._props?.style,
            borderBottom: expanded ? 'none' : undefined,
          },
          onMouseEnter: () => onHoverEnter(rowKey),
          onMouseLeave: onHoverLeave,
        },
      };
    });
  }, [items, config, isRowExpanded, stripeClassAt, getRowKey, onHoverEnter, onHoverLeave]);

  // ── Enhanced columns (prepend/append expand column) ──────────────────────────
  const enhancedColumns = useMemo(() => {
    if (!config || config.showExpandColumn === false) return columns;

    const expandColumn: Column = {
      key: '_expand',
      label: (config.columnTitle as string) || '',
      filter: false,
      sorter: false,
      _style: { width: config.columnWidth, textAlign: 'center' },
    };

    return config.fixed === 'right'
      ? [...columns, expandColumn]
      : [expandColumn, ...columns];
  }, [columns, config]);

  // ── Scoped columns (expand cell + details slot) ──────────────────────────────
  const scopedColumns = useMemo(() => {
    const scoped: any = { ...existingScopedColumns };
    if (!config) return scoped;

    // Expand button cell
    if (config.showExpandColumn !== false) {
      scoped._expand = (item: T) => {
        if (!isRowExpandable(item)) {
          return <td style={{ width: config.columnWidth }} />;
        }

        const expanded = isRowExpanded(item);

        if (config.expandIcon) {
          return (
            <td style={{ textAlign: 'center', width: config.columnWidth }}>
              {config.expandIcon({
                expanded,
                onExpand: (record, e) => toggleRowExpansion(record, e),
                record: item,
              })}
            </td>
          );
        }

        return (
          <ExpandIcon
            expanded={expanded}
            record={item}
            columnWidth={config.columnWidth}
            onToggle={toggleRowExpansion}
          />
        );
      };
    }

    // Expanded content area
    if (config.expandedRowRender) {
      scoped.details = (item: T, index: number) => {
        if (!isRowExpanded(item) || !isRowExpandable(item)) return null;

        const rowKey = getRowKey(item);
        const content = config.expandedRowRender!(item, index, config.indentSize || 0, true);
        const stripeClass = (item as any)._stripeClass || '';

        return (
          <div
            className={`expanded-content ${stripeClass}`}
            data-row-key={rowKey}
            onMouseEnter={() => onHoverEnter(rowKey)}
            onMouseLeave={onHoverLeave}
          >
            {content}
          </div>
        );
      };
    }

    return scoped;
  }, [config, isRowExpandable, isRowExpanded, toggleRowExpansion, existingScopedColumns, getRowKey, onHoverEnter, onHoverLeave]);

  // ── Row click (expand-by-click + passthrough) ────────────────────────────────
  const handleRowClick = useCallback(
    (item: T, index: number, columnName: string, event: any) => {
      if (config?.expandRowByClick && columnName !== '_expand' && isRowExpandable(item)) {
        toggleRowExpansion(item);
      }
      existingOnRowClick?.(item, index, columnName, event);
    },
    [config, isRowExpandable, toggleRowExpansion, existingOnRowClick],
  );

  return {
    enhancedColumns,
    scopedColumns,
    handleRowClick,
    expandedRowKeys: expandedKeys,
    toggleRowExpansion,
    isRowExpanded,
    isRowExpandable,
    enhancedItems,
  };
}
