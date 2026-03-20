import { useCallback, useState } from "react";
import { AutoSaveStatus } from "./AutoSaveIndicator";

export const useAutoSaveStatus = () => {
    const [autoSaveStatus, setAutoSaveStatus] = useState<AutoSaveStatus>('idle');

    const autoSaveStatusReset = useCallback(() => {
        setAutoSaveStatus('idle');
    }, []);

    return {
        autoSaveStatus,
        setAutoSaveStatus,
        autoSaveStatusReset
    };
};
