import { PendingDocument } from "../../types";

/**
 * Extracts tooltip text for a document based on file name or URL
 * Priority: file.name > photoUrl filename > fallback text
 */
export const getDocumentTooltipText = (document: PendingDocument): string => {
    // First priority: get filename from the file property
    if (document.file?.name) {
        return document.file.name;
    }
    
    // Second priority: extract filename from photoUrl
    if (document.photoUrl) {
        // Check if it's a captured image (data URL)
        if (document.photoUrl.startsWith('data:')) {
            return 'Captured image';
        } else {
            // Try to extract filename from URL
            try {
                const url = new URL(document.photoUrl);
                const pathname = url.pathname;
                const filename = pathname.split('/').pop();
                
                // If we found a filename with extension, use it
                if (filename && filename.includes('.')) {
                    return decodeURIComponent(filename);
                }
                
                // If no proper filename found, check if it's an image URL
                if (pathname.includes('image') || pathname.includes('photo') || pathname.includes('document')) {
                    return 'Document image';
                }
            } catch {
                // If URL parsing fails, try simple string extraction
                const urlParts = document.photoUrl.split('/');
                const lastPart = urlParts[urlParts.length - 1];
                if (lastPart && lastPart.includes('.')) {
                    return decodeURIComponent(lastPart);
                }
            }
            
            return 'Document image';
        }
    }
    
    // Fallback
    return 'Document';
};
