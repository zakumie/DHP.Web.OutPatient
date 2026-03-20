import React from 'react';
import CIcon from '@coreui/icons-react';
import { cilChevronRight, cilChevronBottom } from '@coreui/icons';

interface ExpandIconProps<T> {
  expanded: boolean;
  record: T;
  columnWidth?: string | number;
  onToggle: (record: T, e: React.MouseEvent) => void;
}

/**
 * Default expand/collapse toggle button rendered inside the expand column cell.
 */
export function ExpandIcon<T>({ expanded, record, columnWidth, onToggle }: ExpandIconProps<T>) {
  return (
    <td style={{ textAlign: 'center', width: columnWidth }}>
      <button
        className="btn btn-sm btn-ghost-primary p-0"
        onClick={(e) => onToggle(record, e)}
        style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
        aria-expanded={expanded}
        aria-label={expanded ? 'Collapse row' : 'Expand row'}
      >
        <CIcon icon={expanded ? cilChevronBottom : cilChevronRight} size="sm" />
      </button>
    </td>
  );
}
