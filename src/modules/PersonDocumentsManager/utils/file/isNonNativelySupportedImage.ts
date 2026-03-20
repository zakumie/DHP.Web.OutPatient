import { IMAGE_EXTENSIONS_NOT_NATIVELY_BROWSER_SUPPORTED, IMAGE_MIME_TYPES_NOT_NATIVELY_BROWSER_SUPPORTED } from '../../constants';
import { getFileExtension } from './getFileExtension';

/**
 * Determines if a file is an image that's not natively supported by browsers
 */
export const isNonNativelySupportedImageFile = (file: File): boolean => {
    // Check MIME type first
    if (file.type) {
        return IMAGE_MIME_TYPES_NOT_NATIVELY_BROWSER_SUPPORTED.includes(file.type);
    }

    // Fallback to file extension check
    const extension = getFileExtension(file.name);
    return IMAGE_EXTENSIONS_NOT_NATIVELY_BROWSER_SUPPORTED.includes(extension as any);
};

/**
 * Determines if a URL/filename represents a non-natively supported image
 */
export const isNonNativelySupportedImageUrl = (url: string): boolean => {
    const extension = getFileExtension(url);
    return IMAGE_EXTENSIONS_NOT_NATIVELY_BROWSER_SUPPORTED.includes(extension as any);
};
