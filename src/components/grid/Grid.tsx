import { ReactNode, useState } from "react";
import { CSmartTable } from "@coreui/react-pro"
import { Column, Item, SorterValue, ColumnFilterValue, ColumnFilter, ScopedColumns } from "@coreui/react-pro/dist/components/smart-table/CSmartTableInterface"
import { t } from "i18next"
import configData from '../../config.json';
import { useExpandableTable, ExpandableConfig } from './useExpandableTable';
import styles from './Grid.module.scss';

interface GridTableInterface {
    columns?: (string | Column)[],
    loading?: boolean,
    items?: Item[],
    scopedColumns?: ScopedColumns,
    sortingColumn: string,
    sortingDirection: "asc" | "desc" | 0,
    allowFilter?: boolean | ColumnFilter,
    inputClassName?: string,
    headerClassName?: string,
    bodyClassName?: string,
    onSelectedItemsChange?: ((items: Item[]) => void),
    onSorterChange?: ((value: SorterValue) => void),
    onColumnFilterChange?: ((value: ColumnFilterValue) => void),
    onFilteredItemsChange?: ((items: any) => void),
    onItemsPerPageChange?: ((value: number) => void),
    onRowClick?: ((items: any) => void),
    clickableRows?: boolean,
    columnFilterValue?: ColumnFilterValue,
    responsive?: boolean,
    tableClassName?: string,
    columnSorter?: boolean | { external: boolean, resetable: boolean },
    itemsPerPage?: number
    pagination?: boolean
    striped?: boolean
    hover?: boolean
    selectable?: boolean
    onActivePageChange?: ((page: number) => void),
    activePage?: number,
    totalItems?: number,
    totalPages?: number,
    expandable?: ExpandableConfig,
    getRowKey?: (record: any) => string,
    noItemsLabel?: string | ReactNode;
}

function Grid(props: GridTableInterface) {
    const [currentPage, setCurrentPage] = useState(1);
    const {
        expandable,
        getRowKey = (record: any) => record.id || record.key,
        items = [],
        columns = [],
        scopedColumns,
        onRowClick,
        striped,
        ...restProps
    } = props;
    const isExpandable = Boolean(expandable);

    const {
        enhancedColumns,
        scopedColumns: enhancedScopedColumns,
        handleRowClick,
        enhancedItems,
    } = useExpandableTable({
        items,
        columns,
        expandable,
        getRowKey,
        scopedColumns,
        onRowClick,
        striped,
    });

    // Use enhancedItems if expandable, otherwise use original items
    const finalItems = expandable ? enhancedItems : items;

    return (
        <div className={`${props.inputClassName ?? ""} default-grid ${isExpandable ? styles.expandableGrid : ""}`}>
            <CSmartTable
                {...restProps}
                columns={enhancedColumns}
                loading={props.loading}
                columnFilter={props.allowFilter ?? true}
                columnSorter={props.columnSorter ?? true}
                items={finalItems}
                itemsPerPageLabel={t('global.grids.footer.itemsperpage')}
                itemsPerPageSelect={props.pagination ?? true}
                itemsPerPage={props.itemsPerPage ?? configData.GRID_DEFAULT_ITEMS_PER_PAGE}
                itemsPerPageOptions={[10, 20, 25, 50, 75, 100, 150, 500]}
                noItemsLabel={(props.loading) ? t('global.grids.loading') : props.noItemsLabel ?? t('global.grids.noitemslabel')}
                pagination={props.pagination ?? true}
                scopedColumns={enhancedScopedColumns}
                sorterValue={{
                    column: props.sortingColumn,
                    state: props.sortingDirection
                }}
                selectable={props.onSelectedItemsChange !== undefined}
                clickableRows={props.clickableRows ?? props.onSelectedItemsChange !== undefined}
                onSelectedItemsChange={props.onSelectedItemsChange}
                tableProps={{
                    striped: isExpandable ? false : props.striped ?? true,
                    hover: isExpandable ? false : props.hover ?? true,
                    responsive: props.responsive ?? true,
                    className: props.tableClassName
                }}
                onSorterChange={props.onSorterChange}
                tableHeadProps={{ className: `default-grid-header ${props.headerClassName ?? ""}` }}
                tableBodyProps={{ className: props.bodyClassName }}
                paginationProps={{
                    align: 'end',
                    activePage: currentPage,
                    pages: 10,
                    onActivePageChange: setCurrentPage
                }}
                onColumnFilterChange={props.onColumnFilterChange}
                columnFilterValue={props.columnFilterValue}
                onFilteredItemsChange={props.onFilteredItemsChange}
                onItemsPerPageChange={props.onItemsPerPageChange}
                onRowClick={handleRowClick}
            />
        </div>
    )

}

export default Grid;

export { useExpandableTable, type ExpandableConfig } from './useExpandableTable';

