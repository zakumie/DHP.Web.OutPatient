import { useState, useCallback } from 'react';
import { Item } from '@coreui/react-pro/dist/components/smart-table/CSmartTableInterface';
import { ExpandableConfig } from './useExpandableTable';

export interface UseExpansionStateProps<T = any> {
  items: T[];
  expandable: ExpandableConfig<T>;
  getRowKey: (record: T) => string;
}

export function useExpansionState<T extends Item = Item>({
  items,
  expandable,
  getRowKey,
}: UseExpansionStateProps<T>) {
  const [internalKeys, setInternalKeys] = useState<Set<string>>(() => {
    if (expandable.expandedRowKeys) {
      return new Set(expandable.expandedRowKeys);
    }
    if (expandable.defaultExpandedRowKeys) {
      return new Set(expandable.defaultExpandedRowKeys);
    }
    if (expandable.defaultExpandAllRows && items) {
      return new Set(items.map(getRowKey));
    }
    return new Set();
  });

  const isControlled = expandable.expandedRowKeys !== undefined;
  const expandedKeys = isControlled
    ? new Set(expandable.expandedRowKeys || [])
    : internalKeys;

  const toggle = useCallback(
    (record: T, event?: React.MouseEvent) => {
      event?.stopPropagation();
      const rowKey = getRowKey(record);

      const updateKeys = (prev: Set<string>) => {
        const next = new Set(prev);
        next.has(rowKey) ? next.delete(rowKey) : next.add(rowKey);
        expandable.onExpandedRowsChange?.(Array.from(next));
        return next;
      };

      if (isControlled) {
        updateKeys(expandedKeys);
      } else {
        setInternalKeys(updateKeys);
      }
    },
    [expandedKeys, expandable, getRowKey, isControlled],
  );

  const isExpanded = useCallback(
    (record: T) => expandedKeys.has(getRowKey(record)),
    [expandedKeys, getRowKey],
  );

  const isExpandable = useCallback(
    (record: T) => {
      if (expandable.isRowExpandable) {
        return expandable.isRowExpandable(record);
      }
      return !!expandable.expandedRowRender;
    },
    [expandable],
  );

  return { expandedKeys, toggle, isExpanded, isExpandable } as const;
}
