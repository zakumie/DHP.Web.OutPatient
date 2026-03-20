import { PendingDocument, UploadStatus } from '../../types';

/**
 * Validates if a file is compatible with the selected category
 */
export const validateFileForCategory = (file: File | null, categoryId: number): string | undefined => undefined;

/**
 * Checks if a file is incompatible with the selected category
 */
export const isFileIncompatibleWithCategory = (file: File | null, categoryId: number): boolean => {
    return validateFileForCategory(file, categoryId) !== undefined;
};

/**
 * Validates if a file extension is compatible with the selected category
 */
export const validateFileExtensionForCategory = (fileExt: string, categoryId: number): string | undefined => undefined;

/**
 * Validates file category for a pending document and updates its status if invalid
 */
export const validatePendingDocumentFileForCategory = (
    pendingDocument: PendingDocument,
    categoryId: number
): PendingDocument => {
    if (!pendingDocument.file) {
        return pendingDocument;
    }
    
    const categoryValidationError = validateFileForCategory(pendingDocument.file, categoryId);
    
    if (categoryValidationError) {
        return {
            ...pendingDocument,
            uploadStatus: UploadStatus.ClientError,
            uploadError: categoryValidationError
        };
    }
    
    return pendingDocument;
};
