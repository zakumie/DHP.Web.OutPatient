import { PendingDocument, UploadStatus } from '../../types';
import configData from '../../../../config.json';

const FILE_SIZE_ERROR_MESSAGE = 'File "{fileName}" is too large. Maximum size allowed is {maxSize}MB.';

/**
 * Validates file size and returns error message if file is too large
 */
export function validateFileSize(file: File, maxSizeInMB?: number): string | undefined {
    const maxSize = maxSizeInMB || configData.MAX_SIZE_DOCUMENT_ATTACHMENT;
    const maxSizeInBytes = maxSize * 1024 * 1024;
    
    if (file.size > maxSizeInBytes) {
        return FILE_SIZE_ERROR_MESSAGE
            .replace('{fileName}', file.name)
            .replace('{maxSize}', maxSize.toString());
    }
    
    return undefined;
}

/**
 * Validates file size for a pending document and updates its status if invalid
 */
export function validatePendingDocumentFileSize(
    pendingDocument: PendingDocument,
    maxSizeInMB?: number
): PendingDocument {
    if (!pendingDocument.file) {
        return pendingDocument;
    }
    
    const fileSizeError = validateFileSize(pendingDocument.file, maxSizeInMB);
    
    if (fileSizeError) {
        return {
            ...pendingDocument,
            uploadStatus: UploadStatus.ClientError,
            uploadError: fileSizeError
        };
    }
    
    return pendingDocument;
}
