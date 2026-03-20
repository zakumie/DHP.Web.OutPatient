import { useEffect, useRef } from 'react';
import { CSpinner } from '@coreui/react-pro';
import styles from './AutoSaveIndicator.module.scss';

export type AutoSaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface AutoSaveIndicatorProps {
    status: AutoSaveStatus;
    showText?: boolean;
    onStatusReset?: () => void;
}

const SuccessIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M13.5 4.5L6 12L2.5 8.5" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const ErrorIcon = () => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 4L4 12M4 4L12 12" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

export const AutoSaveIndicator = ({
    status,
    showText = false,
    onStatusReset,
}: AutoSaveIndicatorProps) => {
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (status === 'saved' || status === 'error') {
            timerRef.current = setTimeout(() => {
                onStatusReset?.();
            }, 2000);
        }

        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [status, onStatusReset]);

    if (status === 'idle') {
        return null;
    }

    return (
        <div className={styles.autoSaveIndicator}>
            {status === 'saving' && (
                <>
                    <CSpinner color="primary" size="sm" variant="border" />
                    {showText && <span className={styles.savingText}>Saving...</span>}
                </>
            )}
            {status === 'saved' && (
                <>
                    <span className={styles.successIndicator}>
                        <SuccessIcon />
                    </span>
                    {showText && <span className={styles.savedText}>Saved</span>}
                </>
            )}
            {status === 'error' && (
                <>
                    <span className={styles.errorIndicator}>
                        <ErrorIcon />
                    </span>
                    {showText && <span className={styles.errorText}>Error</span>}
                </>
            )}
        </div>
    );
};
