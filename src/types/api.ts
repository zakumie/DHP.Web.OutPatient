// API request and response types for pagination, filtering, and sorting

export interface Pagination {
    number: number;
    size: number;
}

export enum SortDirection {
    Asc = 'asc',
    Desc = 'desc',
}

export interface Sorting {
    field: string;
    direction: SortDirection;
}

export interface PagedFilterRequest<TFilter = any> {
    page: Pagination;
    filters?: TFilter;
    sort?: Sorting;
}

export interface PaginationInfo {
    totalCount: number;
    pageNumber: number;
    pageSize: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
    // Note: Server calculates HasPreviousPage as PageNumber > 0 and HasNextPage as PageNumber < TotalPages - 1. This suggests 0-based indexing
}

export interface PagedList<T> extends PaginationInfo {
    items: T[];
}
