import { getFileExtension } from './getFileExtension';

/**
 * Checks if a file is a PDF document based on its URL or MIME type
 */
export const isPDFDocument = (documentUrl?: string | null, mimeType?: string | null): boolean => {
    if (mimeType && mimeType.toLowerCase() === 'application/pdf') {
        return true;
    }
    
    if (documentUrl) {
        const extension = getFileExtension(documentUrl);
        return extension === 'pdf';
    }
    
    return false;
};
