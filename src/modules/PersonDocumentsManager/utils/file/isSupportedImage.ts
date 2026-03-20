import { SUPPORTED_IMAGE_EXTENSIONS, SUPPORTED_IMAGE_MIME_TYPES } from "../../constants";
import { getFileExtension } from "./getFileExtension";

/**
 * Determines if a file is a supported image format (including non-natively supported formats)
 */
export const isSupportedImageFile = (file: File): boolean => {
    // Check MIME type first (most reliable)
    if (file.type) {
        return SUPPORTED_IMAGE_MIME_TYPES.includes(file.type);
    }

    // Fallback to file extension check - check all supported extensions
    const extension = getFileExtension(file.name);
    return SUPPORTED_IMAGE_EXTENSIONS.includes(extension as any);
};

/**
 * Determines if a file is an image based on its URL or filename
 * Check if URL extension matches supported image extensions
 */
export const isSupportedImageUrl = (url: string): boolean => {
    const extension = getFileExtension(url);
    return SUPPORTED_IMAGE_EXTENSIONS.includes(extension as any);
};

/**
 * Determines if a file is a PDF URL or filename
 * Check if URL extension matches supported image extensions
 */
export const isPDFFile = (fileName: string): boolean => {
    const extension = fileName.split('.').pop()?.toLowerCase() || '';
    return extension === 'pdf';
};
