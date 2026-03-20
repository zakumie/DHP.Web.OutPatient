import { useCallback, useState } from 'react';
import PersonDocumentService, {
    PersonDocumentFormData,
    PersonDocument
} from '../../../services/PersonDocumentService';
import { PendingDocument, UploadStatus } from '../types';
import { User } from "../../../services/AdministrationService";
import { useSelector } from "react-redux";
import { userSelector } from "../../../selectors/userSelectors";
import { useUploadControllers } from './useUploadControllers';
import { getErrorMessage } from '../../../utils/errorUtils';
import { getMimeType } from '../utils/file/getMimeType';

interface SaveDocumentsResult {
    savedDocuments: PersonDocument[];
    failedDocuments: PendingDocument[];
}

interface UseSaveDocumentsReturn {
    saveDocuments: (
        patientId: string, 
        pendingDocuments: PendingDocument[],
        onDocumentUpdate: (docId: string, updates: Partial<PendingDocument>) => void
    ) => Promise<SaveDocumentsResult>;
    isLoading: boolean;
    cancelUpload: (docId: string) => void;
    cancelAllUploads: () => void;
}

export function useSaveDocuments(): UseSaveDocumentsReturn {
    const user: User = useSelector(userSelector);
    const [isLoading, setIsLoading] = useState(false);
    const personDocumentService = new PersonDocumentService();
    const { createController, abortUpload, abortAllUploads } = useUploadControllers();

    const cancelUpload = useCallback((docId: string) => {
        abortUpload(docId);
    }, [abortUpload]);

    const cancelAllUploads = useCallback(() => {
        abortAllUploads();
    }, [abortAllUploads]);

    const saveDocuments = useCallback(async (
        patientId: string, 
        pendingDocuments: PendingDocument[],
        onDocumentUpdate: (docId: string, updates: Partial<PendingDocument>) => void
    ): Promise<SaveDocumentsResult> => {
        setIsLoading(true);
        const savedDocuments: PersonDocument[] = [];
        const failedDocuments: PendingDocument[] = [];

        try {
            // Process documents sequentially to maintain order and better error handling
            for (const doc of pendingDocuments) {
                if (doc.file && doc.uploadStatus !== UploadStatus.Success) {
                    // Update document status to uploading
                    onDocumentUpdate(doc.id, { 
                        uploadStatus: UploadStatus.Uploading, 
                        uploadProgress: 0,
                        uploadError: undefined 
                    });

                    const controller = createController(doc.id);
                    
                    try {
                        const formData: PersonDocumentFormData = new FormData() as PersonDocumentFormData;
                        const mimeType = getMimeType(doc.file);
                        const fileWithCorrectType = new File([doc.file], doc.file.name, { type: mimeType });
                        formData.append("File", fileWithCorrectType);
                        formData.append("personId", patientId);
                        formData.append("documentCategoryRefId", doc.documentCategoryRefId);
                        formData.append("providerOrgId", user.orgid);
                        formData.append("description", doc.description);

                        const savedDocument = await personDocumentService.createDocument(
                            formData,
                            (progress) => {
                                onDocumentUpdate(doc.id, { uploadProgress: progress });
                            },
                            controller.signal
                        );

                        // Update document status to success
                        onDocumentUpdate(doc.id, { 
                            uploadStatus: UploadStatus.Success, 
                            uploadProgress: 100 
                        });

                        savedDocuments.push(savedDocument);
                    } catch (error: any) {
                        // Check if the error is due to cancellation
                        if (error.name === 'AbortError' || error.name === 'CanceledError') {
                            onDocumentUpdate(doc.id, { 
                                uploadStatus: UploadStatus.Cancelled,
                                uploadError: 'Upload cancelled'
                            });
                        } else {
                            console.error('Error uploading file:', error);

                            const errorMessage = getErrorMessage(error, 'Failed to upload file', ', ');
                            
                            onDocumentUpdate(doc.id, { 
                                uploadStatus: UploadStatus.ServerError,
                                uploadError: errorMessage
                            });
                            // Add to failed documents
                            failedDocuments.push({
                                ...doc,
                                uploadStatus: UploadStatus.ServerError,
                                uploadError: errorMessage
                            });
                        }
                    }
                }
            }
            return { savedDocuments, failedDocuments };
        } catch (error) {
            console.error('Error saving documents:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, [user.orgid, personDocumentService, createController]);

    return {
        saveDocuments,
        isLoading,
        cancelUpload,
        cancelAllUploads,
    };
}
