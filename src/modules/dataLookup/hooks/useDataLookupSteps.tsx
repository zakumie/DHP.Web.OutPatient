import { useState } from "react";
import { EDataLookupStepKey } from "../types/steps";

export const useDataLookupSteps = (steps: EDataLookupStepKey[]) => {
    const maxIndex = steps.length - 1;

    const [currentIndex, setCurrentIndex] = useState<number>(0);
    const [visited, setVisited] = useState<number[]>([0]);

    const goTo = (index: number) => {
        setCurrentIndex(index);
        setVisited(prev => {
            return prev.includes(index)
                ? prev
                : [...prev, index];
        })
    }

    const next = () => {
        if (currentIndex === maxIndex) return;

        setCurrentIndex(prev => prev + 1);
        setVisited(prev => {
            return prev.includes(currentIndex + 1)
                ? prev
                : [...prev, currentIndex + 1];
        })
    }

    const prev = () => {
        if (currentIndex === 0) return;

        setCurrentIndex(prev => prev - 1);
        setVisited(prev => {
            return prev.includes(currentIndex - 1)
                ? prev
                : [...prev, currentIndex - 1];
        })
    }

    const reset = () => {
        setCurrentIndex(0);
        setVisited([0]);
    }

    return {
        currentIndex,
        goTo,
        next,
        prev,
        reset,
        visited
    }
}