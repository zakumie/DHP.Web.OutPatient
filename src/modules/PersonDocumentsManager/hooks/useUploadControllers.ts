import { useCallback, useRef } from 'react';

/**
 * Hook to manage AbortControllers for file uploads
 * Maintains a clean separation between serializable state and non-serializable AbortControllers
 */
export function useUploadControllers() {
    // In-memory map that associates upload IDs with their AbortControllers
    const controllersRef = useRef<Map<string, AbortController>>(new Map());

    const createController = useCallback((uploadId: string): AbortController => {
        const controller = new AbortController();
        controllersRef.current.set(uploadId, controller);
        return controller;
    }, []);

    const getController = useCallback((uploadId: string): AbortController | undefined => {
        return controllersRef.current.get(uploadId);
    }, []);

    const removeController = useCallback((uploadId: string): void => {
        controllersRef.current.delete(uploadId);
    }, []);

    const abortUpload = useCallback((uploadId: string): void => {
        const controller = controllersRef.current.get(uploadId);
        if (controller) {
            controller.abort();
            controllersRef.current.delete(uploadId);
        }
    }, []);

    const abortAllUploads = useCallback((): void => {
        controllersRef.current.forEach((controller) => {
            controller.abort();
        });
        controllersRef.current.clear();
    }, []);

    return {
        createController,
        getController,
        removeController,
        abortUpload,
        abortAllUploads,
    };
}
