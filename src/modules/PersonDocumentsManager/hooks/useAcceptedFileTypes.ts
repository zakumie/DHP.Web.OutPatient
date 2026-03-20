import { useMemo } from 'react';

export function useAcceptedFileTypes(selectedMainCategory: number | undefined): string | undefined {
    return useMemo(() => {
        return undefined; // Allow all file types
    }, [selectedMainCategory]);
}
