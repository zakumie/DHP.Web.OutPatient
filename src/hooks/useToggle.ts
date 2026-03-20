import { useState, useCallback } from 'react';

export const useToggle = (boolValueStorageKey?: string, defaultValue = false) => {

    const [value, setValue] = useState(boolValueStorageKey ? sessionStorage.getItem(boolValueStorageKey) === "true" : defaultValue)

    const handleOpen = useCallback(() => {
        setValue(true);
        if (boolValueStorageKey) {
            sessionStorage.setItem(boolValueStorageKey, "true");
        }
    }, [boolValueStorageKey])

    const handleClose = useCallback(() => {
        setValue(false);
        if (boolValueStorageKey) {
            sessionStorage.setItem(boolValueStorageKey, "false");
        }
    }, [boolValueStorageKey])

    const flipValue = useCallback(() => {
        setValue(prevValue => {
            if (boolValueStorageKey) {
                sessionStorage.setItem(boolValueStorageKey, `${!prevValue}`)
            }
            return !prevValue
        })
    }, [boolValueStorageKey])

    return { value, handleOpen, handleClose, flipValue }

}
