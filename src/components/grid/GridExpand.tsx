import { DataGrid, GridRenderCellParams, GridColumnVisibilityModel, GridSortModel, GridSortDirection, GridRowSelectionModel, GridRowIdGetter, GridPaginationModel, GridCallbackDetails } from '@mui/x-data-grid';
import { Box, CircularProgress, IconButton } from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { useMultiState } from 'hooks/useMultiState';
import { useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

export interface GridExpandProps {
    columns?: any,
    rows?: GridExpandInfo[] | any,
    columnVisibilities?: GridColumnVisibilityModel
    children?: any,
    loading?: boolean,
    sortModelDefault?: GridSortModel | null,
    checkboxSelection?: boolean,
    selectionTreatment?: boolean,
    hideFooter?: boolean,
    hideFooterPagination?: boolean,
    hideFooterSelectedRowCount?: boolean,
    className?: string,
    style?: React.CSSProperties | undefined,
    normalGrid?: boolean,
    pageSizeOptions?: ReadonlyArray<number | {
        value: number;
        label: string;
    }>,
    pageSize?: number,
    onPaginationModelChange?: (model: GridPaginationModel, details: GridCallbackDetails) => void,
    onRowClick?: (params: any) => void,
    onRowSelectionModelChange?: (selectedItems: any) => void,
    getRowId?: GridRowIdGetter
}

const GridExpand = ({ columns, rows, columnVisibilities, className, style,
    checkboxSelection, loading, sortModelDefault, selectionTreatment,
    pageSizeOptions = [10, 20, 50, 100, 250, 500], pageSize = 100, onPaginationModelChange,
    hideFooter, hideFooterPagination, hideFooterSelectedRowCount, normalGrid,
    onRowSelectionModelChange, onRowClick, getRowId }: GridExpandProps) => {

    const { t } = useTranslation()

    const initialState = {
        items: [] as any | null,
        expandItems: [] as any | null,
        sortModel: sortModelDefault as GridSortModel,
        selectedItems: [] as any,
        selectionModel: [] as GridRowSelectionModel
    };

    const { componentState, handleIndividualChange, handleMultipleChange } = useMultiState(initialState);

    function renderExpandingCell(params: GridRenderCellParams<any>) {
        if (params.row.parentId != null || params.row.children == null || params.row.children.length === 0) return null;
        return (
            <IconButton size='small'
                key={params.row.id}
                aria-label="expand"
                style={{ color: 'rgb(65 80 95 / 60%)', transform: 'scale(0.8)' }}
                onClick={() => expandCellClick(params, !params.row.expand)}
            >
                {params.row.expand ? <ExpandMore /> : <NavigateNextIcon />}
            </IconButton>
        );
    }

    function customNoRowsOverlay() {
        return (
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%'
            }}>
                {t('global.grids.noitemslabel')}
            </Box>
        );
    }

    function customLoadingOverlay() {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                <CircularProgress size={25} />
            </Box>
        );
    }

    function customFooterRowCount() {
        return (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', fontSize: '12px', height: '35px' }}>
                <div>{componentState.selectedItems.length} rows selected</div>
                <div>Total parent rows: {(componentState.items as GridExpandInfo[]).filter((m: GridExpandInfo) => m.parentId == null).length} </div>
            </div>
        );
    }

    const expandCellClick = useCallback((cell: GridRenderCellParams<any>, isexpand: boolean) => {
        let expandItems = [...(componentState.expandItems ?? [])];
        const childrenItems = rows?.filter((m: GridExpandInfo) => m.parentId === cell.row.id);

        if (isexpand) {
            expandItems.push({ ...cell.row, expand: isexpand });
            if (childrenItems && childrenItems.length > 0) {
                childrenItems.forEach((child: GridExpandInfo) => {
                    if (!expandItems.some(m => m.id === child.id)) {
                        expandItems.push({ ...child, expand: false, display: true });
                    }
                });
            }
        } else {
            const idsToRemove = expandItems.filter(m => m.parentId === cell.row.id || m.id === cell.row.id).map((c => c.id));
            expandItems = expandItems.filter(m => !idsToRemove.includes(m.id));
        }

        let items = (componentState.items ?? []).map((m: GridExpandInfo) =>
            m.id === cell.row.id ? { ...m, expand: isexpand } : m
        );

        handleMultipleChange({
            expandItems: expandItems,
            items: items
        })

    }, [componentState.expandItems, componentState.items, handleMultipleChange, rows]);

    const detectValueType = (value: any): "date" | "number" | "string" | "unknown" => {
        if (value instanceof Date && !isNaN(value.getTime())) return "date";
        if (typeof value === 'number') return "number";
        return "string";
    };

    const handleSortModelChange = (model: GridSortModel) => {
        handleIndividualChange(model, "sortModel");

        if (model.length === 0) return;

        const { field, sort } = model[0];

        let sorted = componentState.items ?? [];

        const sortType = detectValueType(sorted[0][field as keyof any]);
        switch (sortType) {
            case "date":
                sorted = sortTreeByDate<any>(componentState.items ?? [], field, sort ?? "asc");
                break;
            case "number":
                sorted = sortTreeByNumber<any>(componentState.items ?? [], field, sort ?? "asc");
                break;
            default:
                sorted = sortTreeByString<any>(componentState.items ?? [], field, sort ?? "asc");
                break;
        }

        handleIndividualChange(sorted, "items");
    };

    const handleRowSelectionModelChange = useCallback((selectedRows: any) => {
        const selectedIDs = new Set(selectedRows);
        let selectedData = componentState.items?.filter((row: any) => selectedIDs.has(row.id));

        const newSelectedRows = selectedRows.filter((id: any) =>
            !(componentState.selectionModel ?? []).includes(id)
        );

        if (selectionTreatment) {
            newSelectedRows.forEach((id: any) => {
                const row = componentState.items?.find((item: any) => item.id === id);
                if (row?.children && row.children.length > 0) {
                    row.children.forEach((child: any) => {
                        if (!selectedData.some((selected: any) => selected.id === child.id) && !row.expand) {
                            selectedData.push(child);
                            selectedRows.push(child.id);
                        }
                    });
                }
            });

            selectedData = selectedData.filter((row: any) => {
                const parentRow = componentState.items?.find((item: any) => item.id === row.parentId);
                const isParentExpanded = parentRow?.expand ?? false;
                const isSelected = selectedRows.includes(parentRow?.id);

                if (parentRow !== undefined && !isParentExpanded && !isSelected) {
                    selectedRows = selectedRows.filter((id: any) => id !== row.id);
                    return false;
                }
                return true;
            });
        }
        else {
            newSelectedRows.forEach((id: any) => {
                const row = componentState.items?.find((item: any) => item.id === id);
                if (!row) return;

                if (row && row.parentId !== null) {
                    if (!selectedRows.includes(row.parentId)) {
                        selectedRows.push(row.parentId);
                        const parentRow = componentState.items?.find((item: any) => item.id === row.parentId);
                        if (parentRow && !selectedData.some((selected: any) => selected.id === parentRow.id)) {
                            selectedData.push(parentRow);
                        }
                    }
                }
                else {
                    if (row?.children && row.children.length > 0) {
                        row.children.forEach((child: any) => {
                            if (!selectedData.some((selected: any) => selected.id === child.id)) {
                                selectedData.push(child);
                                selectedRows.push(child.id);
                            }
                        });
                    }

                }
            });

            const uncheckedRows = (componentState.selectionModel ?? []).filter((id: any) => !selectedRows.includes(id));
            uncheckedRows.forEach((id: any) => {
                const row = componentState.items?.find((item: any) => item.id === id);
                if (row && row.parentId === null && row.children && row.children.length > 0) {
                    row.children.forEach((child: any) => {
                        selectedRows = selectedRows.filter((selectedId: any) => selectedId !== child.id);
                        selectedData = selectedData.filter((selected: any) => selected.id !== child.id);
                    });
                }
            });

        }

        handleMultipleChange({
            selectionModel: selectedRows,
            selectedItems: selectedData
        });

        onRowSelectionModelChange && onRowSelectionModelChange(selectedData);
    }, [componentState.items, componentState.selectionModel, handleMultipleChange, onRowSelectionModelChange, selectionTreatment]);

    const renderItems = useMemo(() => {
        let items = componentState.items;

        if (normalGrid === true) {
            return items;
        }

        if (componentState.expandItems && Array.isArray(componentState.expandItems)) {
            items?.map((row: GridExpandInfo) => {
                const isExpanded = componentState.expandItems?.some((item: GridExpandInfo) => item.id === row.id);
                row.display = (isExpanded && row.parentId !== null) || row.parentId === null;
                return row;
            });
        }

        return (items ?? []).filter((m: GridExpandInfo) => m.display === true || m.parentId === null);
    }, [componentState.expandItems, componentState.items, normalGrid]);

    useEffect(() => {
        handleMultipleChange({
            items: [...rows],
            expandItems: []
        });
    }, [handleMultipleChange, rows]);

    return (
        <div>
            <DataGrid
                className={className}
                style={style}
                columns={columns.map((col: any) => ({
                    ...col,
                    renderCell: (col.field === 'expand' && !normalGrid) ? renderExpandingCell : col.renderCell,
                }))}
                sx={{
                    '& .MuiDataGrid-columnHeaders': {
                        backgroundColor: '#f3f4f6',
                        height: '48px',
                    },
                    '& .MuiDataGrid-columnHeaderTitle': {
                        fontWeight: '600 !important',
                        fontSize: '12px',
                        color: '#333'
                    },
                    '& .MuiDataGrid-cell': {
                        fontSize: '12px',
                        fontWeight: '400'
                    },
                    '& .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': {
                        outline: 'none',
                    },
                    '& .MuiDataGrid-columnSeparator': {
                        display: 'none',
                    },
                    '& .MuiDataGrid-cellCheckbox .MuiCheckbox-root, & .MuiDataGrid-columnHeaderCheckbox .MuiCheckbox-root': {
                        transform: 'scale(0.7)'
                    },
                    '& .MuiCheckbox-root': {
                        color: 'rgb(120 120 120 / 45%)'
                    },
                    '& .Mui-checked': {
                        color: "rgb(20 110 220)",
                    },
                    '& .MuiDataGrid-withBorderColor': {
                        borderColor: 'rgb(228 228 228 / 50%)'
                    },
                    '& .MuiDataGrid-sortIcon, & .MuiDataGrid-filterIcon, & .MuiTablePagination-actions': {
                        transform: 'scale(0.8)'
                    },
                    '& .MuiDataGrid-overlayWrapper': {
                        height: '70px'
                    },
                    '& .MuiTablePagination-toolbar p': {
                        marginBottom: '0px',
                        fontSize: '12px'
                    },
                    '& .MuiTablePagination-select, & .MuiMenuItem-root-MuiTablePagination-menuItem': {
                        fontSize: '12px'
                    },
                    '& .MuiDataGrid-footerContainer': {
                        height: '35px',
                        minHeight: '35px',
                        fontSize: '12px',
                        backgroundColor: '#f5f5f5',
                    }
                }}
                columnVisibilityModel={columnVisibilities}
                columnHeaderHeight={30}
                rowHeight={30}
                onRowClick={onRowClick}
                loading={loading}
                onPaginationModelChange={onPaginationModelChange}
                pageSizeOptions={pageSizeOptions}
                {...(normalGrid && {
                    initialState: {
                        pagination: { paginationModel: { pageSize } }
                    }
                })}
                {...(!normalGrid && {
                    onSortModelChange: handleSortModelChange,
                    sortModel: componentState.sortModel,
                    rowSelectionModel: componentState.selectionModel,
                    keepNonExistentRowsSelected: true
                })}
                onRowSelectionModelChange={handleRowSelectionModelChange}
                checkboxSelection={checkboxSelection}
                disableRowSelectionOnClick={checkboxSelection}
                // getRowClassName={(params) =>
                //     params.indexRelativeToCurrentPage % 2 === 0 ? 'even-row' : 'light-row'
                // }
                getRowId={getRowId}
                hideFooter={hideFooter}
                hideFooterPagination={normalGrid ? hideFooterPagination : true}
                hideFooterSelectedRowCount={hideFooterSelectedRowCount}
                slots={{
                    noRowsOverlay: customNoRowsOverlay,
                    noResultsOverlay: customNoRowsOverlay,
                    loadingOverlay: customLoadingOverlay,
                    ...(!normalGrid && { footer: customFooterRowCount })
                }}
                slotProps={{
                    pagination: {
                        labelRowsPerPage: "Items per page"
                    },
                }}
                rows={loading ? [] : renderItems} />
        </div>
    );
};

export default GridExpand;

export interface GridExpandInfo {
    id: string | number,
    parentId: string | number | null,
    expand: boolean,
    display: boolean,
    children?: any;
}

export function sortTreeByNumber<T extends { id: any; parentId: any; children?: T[] }>(items: T[], key: string, sortDirection: GridSortDirection): T[] {
    const treeRoots: any = [];
    let sorted: any[] = [];

    items.forEach(item => {
        if (item.parentId === null) {
            treeRoots.push(item);
        }
    });

    treeRoots.sort((a: any, b: any) => {
        return sortDirection === 'asc' ? a[key] - b[key] : b[key] - a[key];
    });

    treeRoots.forEach((root: { children: any[]; }) => {
        sorted.push(...flattenWithSortNumber(root, key.toString(), sortDirection));
    });

    return sorted;
}

export function sortTreeByString<T extends { id: any; parentId: any; children?: T[] }>(items: T[], key: string, sortDirection: GridSortDirection): T[] {
    const treeRoots: any = [];
    let sorted: any[] = [];

    items.forEach(item => {
        if (item.parentId === null) {
            treeRoots.push(item);
        }
    });

    treeRoots.sort((a: any, b: any) => {
        const aValue = a[key]?.toString().toLowerCase() ?? '';
        const bValue = b[key]?.toString().toLowerCase() ?? '';
        return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
    });

    treeRoots.forEach((root: { children: any[]; }) => {
        sorted.push(...flattenWithSortString(root, key.toString(), sortDirection));
    });

    return sorted;
}

export function sortTreeByDate<T extends { id: any; parentId: any; children?: T[] }>(items: T[], key: string, sortDirection: GridSortDirection): T[] {
    const treeRoots: any = [];
    let sorted: any[] = [];

    items.forEach(item => {
        if (item.parentId === null) {
            treeRoots.push(item);
        }
    });

    treeRoots.sort((a: any, b: any) => {
        const aValue = new Date(a[key]);
        const bValue = new Date(b[key]);
        return sortDirection === 'asc' ? aValue.getTime() - bValue.getTime() : bValue.getTime() - aValue.getTime();
    });

    treeRoots.forEach((root: { children: any[]; }) => {
        sorted.push(...flattenWithSortDate(root, key.toString(), sortDirection));
    });

    return sorted;
}

function flattenWithSortString(node: { children: any[]; }, key: string, sortDirection: GridSortDirection): any[] {
    const result = [node];

    if (!node.children || node.children.length === 0) {
        return result;
    }

    node.children.sort((a, b) => {
        const aValue = a[key]?.toString().toLowerCase() ?? '';
        const bValue = b[key]?.toString().toLowerCase() ?? '';
        return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
    });

    node.children.forEach(child => {
        result.push(...flattenWithSortString(child, key, sortDirection));
    });

    return result;
}

function flattenWithSortNumber(node: { children: any[]; }, key: string, sortDirection: GridSortDirection): any[] {
    const result = [node];

    if (!node.children || node.children.length === 0) {
        return result;
    }

    node.children.sort((a, b) => {
        return sortDirection === 'asc' ? a[key] - b[key] : b[key] - a[key];
    });

    node.children.forEach(child => {
        result.push(...flattenWithSortNumber(child, key, sortDirection));
    });

    return result;
}

function flattenWithSortDate(node: { children: any[]; }, key: string, sortDirection: GridSortDirection): any[] {
    const result = [node];

    if (!node.children || node.children.length === 0) {
        return result;
    }

    node.children.sort((a, b) => {
        const aValue = new Date(a[key]);
        const bValue = new Date(b[key]);
        return sortDirection === 'asc' ? aValue.getTime() - bValue.getTime() : bValue.getTime() - aValue.getTime();
    });

    node.children.forEach(child => {
        result.push(...flattenWithSortDate(child, key, sortDirection));
    });

    return result;
}
