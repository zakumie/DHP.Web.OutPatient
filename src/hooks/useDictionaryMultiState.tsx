import { Component, useCallback, useState } from "react";

type ComponentStateType<T> = Record<string, T>

export const useDictionaryMultiState = <T,>(initialState: ComponentStateType<T>) => {

    const [componentState, setComponentState] = useState(initialState);

    const handleKeyValueIndividualChange = useCallback((key: keyof ComponentStateType<T>, property: keyof T, value: T[keyof T]) => {
        setComponentState(componentState => ({
            ...componentState,
            [key]: {
                ...componentState[key],
                [property]: value
            }
        }))
    }, [])

    const handleKeyValueMultipleChange = useCallback((key: keyof ComponentStateType<T>, object: Partial<T>) => {
        setComponentState(componentState => ({
            ...componentState,
            [key]: {
                ...componentState[key],
                ...object
            }
        }))
    }, []);

    const updateDictionary = useCallback((newObject: ComponentStateType<T>) => {
        setComponentState(newObject)
    }, [])

    return {
        componentState,
        handleKeyValueIndividualChange,
        handleKeyValueMultipleChange,
        updateDictionary
    }

}