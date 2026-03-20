import { useState, useCallback } from 'react';

export function useEditable(isEditableDefault = false) {
    const [isEditable, setIsEditable] = useState(isEditableDefault);

    const handleOpen = useCallback(() => {
        setIsEditable(true);
    }, []);

    const handleClose = useCallback(() => {
        setIsEditable(false);
    }, []);

    return {
        isEditable,
        handleOpen,
        handleClose,
    };
}