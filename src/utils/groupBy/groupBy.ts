export const groupBy = <T,>(data: T[], key: keyof T) => {
    const groupedData = data.reduce((acc, item) => {
        const groupKey = String(item[key])
        if (!acc[groupKey]) {
            acc[groupKey] = [];
        }
        acc[groupKey].push(item)
        return acc;
    }, {} as Record<string, T[]>);
    return groupedData;
}
