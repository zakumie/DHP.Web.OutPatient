export const filterGroups = <T,>(groups: Record<string, T[]>, filterFn: (value: T) => boolean) => {
    const result = Object.entries(groups).reduce((acc, [key, arr]) => {
        const filtered = arr.filter(filterFn);
        if (filtered.length > 0) {
            acc[key] = filtered;
        }
        return acc;
    }, {} as Record<string, T[]>);
    return result;
}