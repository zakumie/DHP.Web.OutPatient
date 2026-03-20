import { TSortOrder } from './useSortingByColumn';

export function sortByDate<T>(items: T[], key: keyof T, sortOrder: TSortOrder): T[] {
    return [...items].sort((a, b) => {
        if (!a[key] && !b[key]) return 0;
        if (!a[key]) return sortOrder === 'asc' ? -1 : 1;
        if (!b[key]) return sortOrder === 'asc' ? 1 : -1;

        const dateA = new Date(a[key] as unknown as string);
        const dateB = new Date(b[key] as unknown as string);

        if (sortOrder === 'asc') {
            return dateA.getTime() - dateB.getTime();
        } else if (sortOrder === 'desc') {
            return dateB.getTime() - dateA.getTime();
        } else {
            return 0;
        }
    });
}

export function sortByString<T>(items: T[], key: keyof T, sortOrder: TSortOrder): T[] {
    return [...items].sort((a, b) => {
        const stringA = a[key] ? (a[key] as unknown as string)?.trim().toLowerCase() : '';
        const stringB = b[key] ? (b[key] as unknown as string)?.trim().toLowerCase() : '';

        if (stringA === '' && stringB !== '') return sortOrder === 'asc' ? -1 : 1;
        if (stringA !== '' && stringB === '') return sortOrder === 'asc' ? 1 : -1;

        if (!stringA || !stringB) return 0;

        if (sortOrder === 'asc') {
            if (stringA < stringB) return -1;
            if (stringA > stringB) return 1;
            return 0;
        } else if (sortOrder === 'desc') {
            if (stringA > stringB) return -1;
            if (stringA < stringB) return 1;
            return 0;
        } else {
            return 0;
        }
    });
}

function isValidDateLike(value: unknown | string): boolean {
    if (!value) return false;

    if (value instanceof Date && !isNaN(value.getTime())) return true;

    if (typeof value === 'string') {
        const parsed = Date.parse(value);
        return !isNaN(parsed);
    }

    return false;
}

export function sortByDateOrString<T>(items: T[], key: keyof T, sortOrder: TSortOrder): T[] {
    return [...items].sort((a, b) => {
        const rawA = a[key] as unknown as string;
        const rawB = b[key] as unknown as string;

        const hasDateA = isValidDateLike(rawA);
        const hasDateB = isValidDateLike(rawB);

        const strA = (rawA ?? '').toString().trim().toLowerCase();
        const strB = (rawB ?? '').toString().trim().toLowerCase();

        // both are date strings
        if (hasDateA && hasDateB) {
            const dateA = new Date(rawA);
            const dateB = new Date(rawB);

            if (sortOrder === 'asc') {
                return dateA.getTime() - dateB.getTime();
            } else if (sortOrder === 'desc') {
                return dateB.getTime() - dateA.getTime();
            } else {
                return 0;
            }
        }

        // both are non-date strings
        if (!hasDateA && !hasDateB) {
            if (sortOrder === 'asc') {
                return strA.localeCompare(strB);
            } else if (sortOrder === 'desc') {
                return strB.localeCompare(strA);
            } else {
                return 0;
            }
        }

        // DESC → dates first
        if (sortOrder === 'desc') {
            if (hasDateA && !hasDateB) return -1;
            if (!hasDateA && hasDateB) return 1;
        }

        // ASC → non-dates first
        if (sortOrder === 'asc') {
            if (!hasDateA && hasDateB) return -1;
            if (hasDateA && !hasDateB) return 1;
        }

        return 0;
    });
}

export function sortByArrayString<T>(items: T[], key: keyof T, sortOrder: TSortOrder): T[] {
    return [...items].sort((a, b) => {
        const arrayA = (a[key] as unknown as string[])?.map(s => s.trim().toLowerCase());
        const arrayB = (b[key] as unknown as string[])?.map(s => s.trim().toLowerCase());

        if (!arrayA?.length || !arrayB?.length) return 0;

        const stringA = arrayA[0];
        const stringB = arrayB[0];

        if (sortOrder === 'asc') {
            return stringA.localeCompare(stringB);
        } else if (sortOrder === 'desc') {
            return stringB.localeCompare(stringA);
        } else {
            return 0;
        }
    });
}

export function sortParentByString<T>(items: T[], key: keyof T, sortOrder: TSortOrder): T[] {
    return [...items].sort((a, b) => {
        const stringA = (a[key] as unknown as string)?.trim().toLowerCase();
        const stringB = (b[key] as unknown as string)?.trim().toLowerCase();
        const parentIdA = (a as any).parentid;
        const parentIdB = (b as any).parentid;
        const idA = (a as any).id;
        const idB = (b as any).id;

        if (!stringA || !stringB) return 0;

        // Handle parent-child relationships
        if (parentIdA === idB || parentIdB === idA) {
            return parentIdA === idB ? 1 : -1;
        }

        // Sort by string values
        const comparison = stringA.localeCompare(stringB);
        if (sortOrder === 'asc') {
            return comparison;
        } else if (sortOrder === 'desc') {
            return -comparison;
        } else {
            return 0;
        }
    });
}

export function sortParentByInt<T>(items: T[], key: keyof T, sortOrder: TSortOrder): T[] {
    return [...items].sort((a, b) => {
        const intA = a[key] as unknown as number;
        const intB = b[key] as unknown as number;
        const parentIdA = (a as any).parentid;
        const parentIdB = (b as any).parentid;
        const idA = (a as any).id;
        const idB = (b as any).id;

        if (intA == null || intB == null) return 0;

        // Handle parent-child relationships
        if (parentIdA === idB || parentIdB === idA) {
            return parentIdA === idB ? 1 : -1;
        }
        
        // Sort by integer values
        const comparison = intA - intB;
        if (sortOrder === 'asc') {
            return comparison;
        } else if (sortOrder === 'desc') {
            return -comparison;
        } else {
            return 0;
        }
    });
}

export function sortStrings(items: string[], sortOrder: TSortOrder): string[] {
    return [...items].sort((a, b) => {
        const stringA = (a as unknown as string)?.trim().toLowerCase();
        const stringB = (b as unknown as string)?.trim().toLowerCase();

        if (!stringA || !stringB) return 0;

        if (sortOrder === 'asc') {
            if (stringA < stringB) return -1;
            if (stringA > stringB) return 1;
            return 0;
        } else if (sortOrder === 'desc') {
            if (stringA > stringB) return -1;
            if (stringA < stringB) return 1;
            return 0;
        } else {
            return 0;
        }
    });
}
