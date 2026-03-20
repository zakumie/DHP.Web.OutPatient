import { MouseEvent, useCallback, useState } from "react";

export const useOptionMenu = <T extends number | undefined>(defaultSelectedIndex: T, sessionStorageKey?: string) => {

    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handleClick = useCallback((event: MouseEvent<HTMLDivElement>) => setAnchorEl(event.currentTarget), []);
    const handleClose = useCallback(() => setAnchorEl(null), []);
    const handleSortItemClick = useCallback((_: MouseEvent<HTMLElement>, index: number) => {
        setSelectedIndex(prevSelectedIndex => {
            if (prevSelectedIndex === index) {
                if (defaultSelectedIndex === undefined) {
                    return undefined as T
                }
            }
            if (sessionStorageKey) {
                sessionStorage.setItem(sessionStorageKey, `${index}`)
            }
            return index as T
        })
        setAnchorEl(null);
    }, []);
    const [selectedIndex, setSelectedIndex] = useState<T>(defaultSelectedIndex)

    return [
        anchorEl,
        open,
        selectedIndex,
        handleClick,
        handleClose,
        handleSortItemClick
    ] as const;

}