import { useCallback, useState } from 'react';
import PersonDocumentService, {
    PersonDocument,
    PersonDocumentFormData
} from '../../../services/PersonDocumentService';
import { User } from "../../../services/AdministrationService";
import { useSelector } from "react-redux";
import { userSelector } from "../../../selectors/userSelectors";
import { getMimeType } from '../utils/file/getMimeType';

interface UseUpdateDocumentReturn {
    updateDocument: (
        patientId: string, 
        updatedDocument: PersonDocument, 
        newFile?: File,
        onUploadProgress?: (progress: number) => void,
        abortSignal?: AbortSignal
    ) => Promise<void>;
    isLoading: boolean;
}

export function useUpdateDocument(): UseUpdateDocumentReturn {
    const user: User = useSelector(userSelector);
    const [isLoading, setIsLoading] = useState(false);
    const personDocumentService = new PersonDocumentService();

    const updateDocument = useCallback(async (
        patientId: string, 
        updatedDocument: PersonDocument, 
        newFile?: File,
        onUploadProgress?: (progress: number) => void,
        abortSignal?: AbortSignal
    ) => {
        setIsLoading(true);

        try {
            const formData: PersonDocumentFormData = new FormData() as PersonDocumentFormData;
            formData.append("id", updatedDocument.id);
            formData.append("personId", patientId);
            formData.append("documentCategoryRefId", updatedDocument.documentCategoryRefId);
            formData.append("providerOrgId", user.orgid);
            formData.append("description", updatedDocument.description || "");
            
            if (newFile) {
                const mimeType = getMimeType(newFile);
                const fileWithCorrectType = new File([newFile], newFile.name, { type: mimeType });
                formData.append("File", fileWithCorrectType);
            }
            
            const response = await personDocumentService.updateDocument(
                formData,
                onUploadProgress,
                abortSignal
            );
            if (!response) {
                throw new Error('Update failed');
            }
        } catch (error) {
            console.error('Error updating document:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    }, [user.orgid, personDocumentService]);

    return {
        updateDocument,
        isLoading,
    };
}
