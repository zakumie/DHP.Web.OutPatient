import { useCallback, useState } from "react";
import { Pagination, PaginationInfo } from "types/api";

export const useAPIPagination = (defaultSize: number = 20) => {

    const [pagination, setPagination] = useState<Pagination>({
        number: 1,
        size: defaultSize,
    });

    const [paginationInfo, setPaginationInfo] = useState<PaginationInfo>({
        pageNumber: 1,
        pageSize: defaultSize,
        totalCount: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false
    })

    const handlePageChange = useCallback((newPage: number) => {
        if (typeof newPage !== 'number' || newPage < 1) {
            // HandlePageChange: Early return due to invalid page number
            return;
        }
        setPagination(prev => ({ ...prev, number: newPage }));
    }, []);
    
    const handlePageSizeChange = useCallback((newPageSize: number) => {
        if (typeof newPageSize !== 'number' || newPageSize < 1 || newPageSize === pagination.size) {
            return;
        }
        // When page size changes, always reset to page 1
        setPagination({ number: 1, size: newPageSize });
    }, [pagination.size]);

    return {
        pagination,
        paginationInfo,
        setPaginationInfo,
        handlePageChange,
        handlePageSizeChange
    }

}
