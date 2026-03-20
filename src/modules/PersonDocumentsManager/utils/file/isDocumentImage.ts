import { isNonNativelySupportedImageFile, isNonNativelySupportedImageUrl } from "./isNonNativelySupportedImage";
import { isSupportedImageFile, isSupportedImageUrl } from "./isSupportedImage";

/**
 * Determines if a document should be displayed as an image or as a DocumentIcon
 */
export const isDocumentImage = (documentUrl?: string | null, file?: File): boolean => {
    // Check if it's a non-natively supported image (should show DocumentIcon)
    if (file && isNonNativelySupportedImageFile(file)) {
        return false;
    }
    
    if (documentUrl && isNonNativelySupportedImageUrl(documentUrl)) {
        return false;
    }
    
    // Check if it's an image file
    if (file && isSupportedImageFile(file)) {
        return true;
    }
    
    // Check if the documentUrl suggests it's an image
    if (documentUrl && isSupportedImageUrl(documentUrl)) {
        return true;
    }
    
    return false;
};
