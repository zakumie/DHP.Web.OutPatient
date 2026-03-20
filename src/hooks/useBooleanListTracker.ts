import { useCallback, useEffect, useState } from "react"

export const useBooleanListTracker = <T>(values: T[]) => {
    
    const [booleanListTracker, setBooleanListTracker] = useState<boolean[]>([])

    useEffect(() => {
        const newInitValues = values.map(_ => false)
        setBooleanListTracker(newInitValues)
    }, [values])

    const toggleBooleanState = useCallback((index: number) => {
        setBooleanListTracker(prevBooleanListTracker => {
            if (index < 0 || index >= prevBooleanListTracker.length) {
                return prevBooleanListTracker
            }
            const newBooleanListTracker = [...prevBooleanListTracker]
            newBooleanListTracker[index] = !newBooleanListTracker[index]
            return newBooleanListTracker
        })
    }, [])

    return [booleanListTracker, toggleBooleanState] as const;

}