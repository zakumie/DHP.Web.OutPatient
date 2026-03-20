import { memo, useCallback, useState } from "react"
import SwapVertIcon from '@mui/icons-material/SwapVert';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';

/*
 * FILTERING MODULE
 */ 

/**
 * useFilterData is a custom hook that should be used in a component with filterable data to handle searching of data based on values in specified column properties.
 * @param keysToFilter The properties that will be used to filter the data on.
 * @returns An object that consists of the filters to filter the data on as well as a callback to handle the change of the value to filter on for a certain property in the data.
 */
export function useFilterData<K extends string,>(keysToFilter: K[]): {
    filterState: Record<K, string>,
    handleFilterStateChange: (key: K, newFilterValue: string) => void
};
export function useFilterData<T, K extends keyof T = keyof T>(keysToFilter: K[]): {
    filterState: Record<K, string>,
    handleFilterStateChange: (key: K, newFilterValue: string) => void
};
export function useFilterData<T, K extends string | keyof T>(keysToFilter: K[]) {

    const initialFilterState: Record<K, string> = keysToFilter.reduce((acc, curr) => {
        acc[curr] = "";
        return acc;
    }, {} as Record<K, string>)
    const [filterState, setFilterState] = useState<Record<K, string>>(initialFilterState)

    const handleFilterStateChange = useCallback((key: K, newFilterValue: string) => {
        setFilterState(filterState => ({
            ...filterState,
            [key]: newFilterValue
        }))
    }, [])

    return {
        filterState,
        handleFilterStateChange
    }

}

/*
 * SORTING MODULE
 */

type SortStatus = -1 | 0 | 1;

/**
 * 
 * @param keysToSort 
 * @returns 
 */
export const useSortData = <T extends string,>(keysToSort: Record<T, SortStatus>) => {

    const initialSortState: Record<T, SortStatus> = (Object.keys(keysToSort) as T[]).reduce((acc, curr) => {
        acc[curr] = keysToSort[curr];
        return acc;
    }, {} as Record<T, SortStatus>)
    const [sortState, setSortState] = useState<Record<T, SortStatus>>(initialSortState)

    const handleSortStateDirectionChange = useCallback((key: T, resetAll?: boolean) => {
        if (resetAll) {
            setSortState(sortState => (
                Object.fromEntries(
                    Object.entries(sortState).map(([sortStateKey]) => (
                        [sortStateKey, sortStateKey === key ? (sortState[key] + 2) % 3 - 1 : 0]
                    ))
                ) as Record<T, SortStatus>
            ))
        } else {
            setSortState(sortState => ({
                ...sortState,
                [key]: (sortState[key] + 2) % 3 - 1
            }))
        }
    }, [])

    const updateSortState = useCallback((newSortState: Record<T, SortStatus>) => {
        setSortState(newSortState);
    }, [])
    
    return {
        sortState,
        handleSortStateDirectionChange,
        updateSortState
    }

}

export const useSortState = <T,>(keysToSort: Partial<Record<keyof T, SortStatus>>) => {

    const initialSortState: Partial<Record<keyof T, SortStatus>> = (Object.keys(keysToSort) as (keyof T)[]).reduce((acc, curr) => {
        const keyValue = keysToSort[curr] as SortStatus | undefined
        if (keyValue) {
            acc[curr] = keyValue;
        }
        return acc;
    }, {} as Partial<Record<keyof T, SortStatus>>)
    const [sortState, setSortState] = useState<Partial<Record<keyof T, SortStatus>>>(initialSortState)

    const handleSortStateDirectionChange = useCallback((key: keyof T, resetAll?: boolean) => {
        if (resetAll) {
            setSortState(sortState => (
                Object.fromEntries(
                    Object.entries(sortState).map(([sortStateKey]) => {
                        const sortStateKeyValue = sortState[key] as SortStatus | undefined
                        return [sortStateKey, sortStateKey === key && sortStateKeyValue ? (sortStateKeyValue + 2) % 3 - 1 : 0]
                    })
                ) as Partial<Record<keyof T, SortStatus>>
            ))
        } else {
            setSortState(sortState => {
                const sortStateKeyValue = sortState[key] as SortStatus | undefined
                return {
                    ...sortState,
                    [key]: sortStateKeyValue ? (sortStateKeyValue + 2) % 3 - 1 : 0  
                }
            })
        }
    }, [])

    const updateSortState = useCallback((newSortState: Partial<Record<keyof T, SortStatus>>) => {
        setSortState(newSortState);
    }, [])
    
    return {
        sortState,
        handleSortStateDirectionChange,
        updateSortState
    }

}

export const SorterIcon = memo(function ({sorter}: {sorter: number}) {
    switch (sorter) {
        case -1:
            return <ArrowDownwardIcon data-testid="sorterdown" style={{ cursor: "pointer" }} />
        case 1:
            return <ArrowUpwardIcon data-testid="sorterup" style={{ cursor: "pointer" }} />
        default:
            return <SwapVertIcon data-testid="sorterneutral" style={{ cursor: "pointer" }} />
    }   
});

export const initializeSortStateObject = (keys: string[]) => (
    keys.reduce((obj, key) => {
        obj[key] = 0;
        return obj;
    }, {} as Record<string, 0>)
)

export const sortData = <T,>(data: T[], sortState: Partial<Record<keyof T, SortStatus>>) => {
    return [...data].sort((a, b) => {
        let result = 0
        for (const key in sortState) {
            const typedKey = key as keyof typeof sortState
            const valueA = a[typedKey]
            const valueB = b[typedKey]
            const sortValue = sortState[typedKey] as SortStatus | undefined
            if (sortValue !== undefined) {
                if (typeof valueA === "string" && typeof valueB === "string") {
                    result = result || ((valueA.localeCompare(valueB)) * sortValue)
                } else if (valueA instanceof Date && valueB instanceof Date) {
                    result = result || ((valueA.getTime() - valueB.getTime()) * sortValue)
                }
            }
        }
        return result
    })
}