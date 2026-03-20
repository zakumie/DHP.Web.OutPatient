export const sortByStringNullable = (a: string | null, b: string | null, orderAdjustment: number): number => {
    let sortValue;
    if (a === null && b === null) {
        sortValue = 0;
    } else if (a === null) {
        sortValue = -1;
    } else if (b === null) {
        sortValue = 1;
    } else {
        sortValue = a.localeCompare(b);
    }
    return sortValue * orderAdjustment;
}