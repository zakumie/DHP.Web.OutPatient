import { PendingDocument, UploadStatus } from '../../types';

/**
 * Creates a PendingDocument object with the specified parameters
 */
export function createPendingDocument(
    tempId: string,
    file: File,
    documentCategoryRefId: number,
    selectedMainCategory: number,
    patientId: string,
    photoUrl: string = ''
): PendingDocument {
    return {
        id: tempId,
        personId: patientId,
        selectedMainCategory,
        documentCategoryRefId,
        description: '',
        photoUrl,
        file,
        uploadStatus: UploadStatus.Idle,
        uploadProgress: 0,
    };
}
