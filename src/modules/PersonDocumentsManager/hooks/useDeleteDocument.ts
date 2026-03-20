import { useCallback, useState } from 'react';
import PersonDocumentService from '../../../services/PersonDocumentService';
import { useErrorAlert } from '../../../hooks/useAlert';

interface UseDeleteDocumentReturn {
    deleteDocument: (docId: string) => Promise<void>;
    isDeleting: boolean;
}

export function useDeleteDocument(onSuccess?: () => void): UseDeleteDocumentReturn {
    const [isDeleting, setIsDeleting] = useState(false);
    const showErrorAlert = useErrorAlert();
    const personDocumentService = new PersonDocumentService();

    const deleteDocument = useCallback(async (docId: string) => {
        setIsDeleting(true);

        try {
            const response = await personDocumentService.deleteDocument(docId);
            if (response !== null) {
                onSuccess?.();
            }
        } catch (error) {
            console.error('Error deleting document:', error);
            showErrorAlert('Failed to delete document. Please try again.');
            throw error;
        } finally {
            setIsDeleting(false);
        }
    }, [onSuccess, showErrorAlert]);

    return {
        deleteDocument,
        isDeleting
    };
}
