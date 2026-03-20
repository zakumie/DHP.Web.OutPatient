import { useMemo } from 'react'
import SortingIndicator from "modules/table-sorting/SortingIndicator";
import { CRow, CCol, CListGroup, CFormCheck } from "@coreui/react-pro";
import { TSortOrder, TSortQuery } from "modules/table-sorting/useSortingByColumn";

export type TableColumn<T extends object, K extends keyof T = keyof T> = {
    key: K;
    label: string;
    sortable?: boolean;
    sortingMethod?: (data: T[], key: K, order: TSortOrder) => T[];
    order?: TSortOrder;
    render?: (value: T[K], item: T) => React.ReactNode;
    xs?: number;
};

type SectionTableProps<T extends { disabled?: boolean }> = {
    data: T[];
    columns: TableColumn<T>[];
    isSelectable?: boolean;
    isImporting?: boolean;
    sort: TSortQuery;
    onSort: (key: string, order?: TSortOrder) => void;
    onSelect: (item: T) => void;
    getRowId?: (item: T) => string | number;
    selectedItems?: T[];
    maxHeight?: number
};

export function SectionTable<T extends object>({
    data,
    columns,
    isSelectable = false,
    isImporting = false,
    sort,
    onSort,
    onSelect,
    getRowId,
    selectedItems = [],
    maxHeight
}: SectionTableProps<T>) {
    // return sorted data
    const sortedData = useMemo(() => {
        const column = columns.find(c => c.key === sort.key);

        if (!column || sort.order === 'none') return data;

        if (column.sortingMethod) {
            return column.sortingMethod(data, column.key, sort.order);
        }

        // default sorting
        return [...data].sort((a, b) => {
            const aVal = String(a[column.key] ?? '').toLowerCase();
            const bVal = String(b[column.key] ?? '').toLowerCase();

            if (sort.order === 'asc') return aVal.localeCompare(bVal);
            if (sort.order === 'desc') return bVal.localeCompare(aVal);
            return 0;
        });
    }, [data, sort, columns]);

    const isSelected = (item: T) => {
        const getIdentity = (obj: T): string | number => {
            if (getRowId) return getRowId(obj);
            return JSON.stringify(obj);
        };

        const itemId = getIdentity(item);
        return selectedItems.some(sel => getIdentity(sel) === itemId);
    };

    return (
        <CListGroup className="rounded-0 border border-top-0 overflow-hidden">
            {sortedData.length ? (
                <>
                    <CRow>
                        {isSelectable && (<CCol xs={1} style={{ backgroundColor: '#F1F3F9'}}><div className="ps-4 pt-2 pb-2"/></CCol>)}
                        {columns.map((col: TableColumn<T>, idx) => (
                            <CCol
                                key={`header-${col.key as string}-${idx}`}
                                style={{ backgroundColor: '#F1F3F9'}}
                                xs={col.xs ?? (isSelectable ? 11 : 12) / columns.length}
                                onClick={() => col.sortable && onSort(col.key as string, col.order)}
                            >
                                <div className='ps-0 pt-2 pb-2' style={{ color: "#000000", fontSize: "14px" }}>
                                    {col.label}
                                    {col.sortable && (
                                        <SortingIndicator displayKey={col.key as string} sort={sort} />
                                    )}
                                </div>
                            </CCol>
                        ))}
                    </CRow>
                    <div className='vertical-scroll-wrapper' style={{ maxHeight: maxHeight ? `${maxHeight}px` : '268px' }}> 
                        {sortedData.map((item, i) => {
                            const disabled = (item as { disabled?: boolean }).disabled;
                            return (
                                <CRow key={(getRowId ? getRowId(item) : i) as React.Key} className={`${ i !== sortedData.length - 1 ? "border-bottom" : ""}`}>
                                    {isSelectable && (
                                        <CCol xs={1}>
                                            <div className="ps-4 pt-2 pb-2">
                                                <CFormCheck
                                                    disabled={disabled || isImporting}
                                                    checked={isSelected(item)}
                                                    onChange={() => onSelect(item)}
                                                />
                                            </div>
                                        </CCol>
                                    )}
                                    {columns.map((col, ci) => {
                                        const value = item[col.key];
                                        const content = col.render ? col.render(value, item) : value

                                        return (
                                            <CCol key={`col-${i}-${ci}`}
                                                xs={col.xs ?? (isSelectable ? 11 : 12) / columns.length}
                                            >
                                                <div className={`ps-0 pt-2 pb-2 ${disabled ? "opacity-50" : ""}`}>
                                                    {content}
                                                </div>
                                            </CCol>
                                        );
                                    })}
                                </CRow>
                            )
                        })}
                    </div>
                </>
            ) : (
                <div className='py-2 px-4'>No data</div>
            )}
        </CListGroup>
    )
}

export default SectionTable
