import { useState, useCallback } from "react";

interface SetState<T> {
    <K extends keyof T>(key: K, value: T[K]): void;
    (state: Partial<T>): void;
    (updater: (prev: T) => T): void;
}

type Result<T> = readonly [T, SetState<T>] & {
    componentState: T;
    handleIndividualChange: (value: T[keyof T], property: keyof T) => void;
    handleMultipleChange: (object: Partial<T>) => void;
};

/**
 * useMultiState is a custom hook that should be used in a component with multiple pieces of state to handle storing and updating of such information.
 * @param initialState The state of the component that will be stored and interacted with.
 * @returns An object that consists of the component's current state, a callback to handle the change of one property within the state, and a callback to handle multiple changes to properties within the state.
 */
export const useMultiState = <T,>(initialState: T | (() => T)) => {

    const [componentState, setComponentState] = useState(initialState);

    /**
     * Changes the value of one property in the componentState.
     * @param {T[keyof T]} value The new value of the property.
     * @param {keyof T} property The property of the object to change.
     */
    const handleIndividualChange = useCallback((value: T[keyof T], property: keyof T) => {
        setComponentState(componentState => ({
            ...componentState,
            [property]: value
        }));
    }, []);

    /**
     * Changes the values of multiple properties in the componentState.
     * @param {Partial<T>} object An object consisting of keys that are properties of the componentState, and values that are the new values of the property.
     */
    const handleMultipleChange = useCallback((object: Partial<T>) => {
        setComponentState(componentState => ({
            ...componentState,
            ...object
        }));
    }, []);

    const setState = useCallback<SetState<T>>((keyOrStateOrUpdater: keyof T | Partial<T> | ((prev: T) => T), value?: T[keyof T]) => {
        if (typeof keyOrStateOrUpdater === 'function') {
            setComponentState(keyOrStateOrUpdater);
        } else if (typeof keyOrStateOrUpdater === 'object') {
            setComponentState(prev => ({
                ...prev,
                ...keyOrStateOrUpdater,
            }));
        } else {
            setComponentState(prev => ({
                ...prev,
                [keyOrStateOrUpdater]: value,
            }));
        }
    }, []);

    const res = ([componentState, setState] as const) as Result<T>;
    res.componentState = componentState;
    res.handleIndividualChange = handleIndividualChange;
    res.handleMultipleChange = handleMultipleChange;

    return res;

};
