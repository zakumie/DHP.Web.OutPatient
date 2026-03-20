export default interface PageResponse <T> {
    pageIndex: number,
    pageSize: number,
    totalPages: number,
    totalCount: number,
    items: T[]
}