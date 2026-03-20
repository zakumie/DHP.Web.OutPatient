import { useState, useEffect, useCallback } from "react";

export const useSecondsTimer = (initialValue:number) => {
    const [seconds, setSeconds] = useState<number>(initialValue);
    const [isPaused, setIsPaused] = useState(false);
    const [isActive, setIsActive] = useState(false);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;

        if (isActive && !isPaused) {
            interval = setInterval(() => {
                setSeconds(prev => prev + 1);
            }, 1000);
        } else if (!isActive) {
            setSeconds(0);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isActive, isPaused]);

    const startTimer = useCallback((value:number = 0) => {
        setSeconds(value);
        setIsActive(true);
        setIsPaused(false);
    },[])

    const pauseTimer = useCallback(() => {
        setIsPaused(true);
    },[])

    const resumeTimer = useCallback(() => {
        setIsPaused(false);
    },[])

    const resetTimer = useCallback(() => {
        setIsActive(false);
    },[])

    return {
        seconds,
        startTimer,
        pauseTimer,
        resumeTimer,
        resetTimer
    }
}