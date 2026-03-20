import { IMAGE_EXTENSIONS_NATIVELY_BROWSER_SUPPORTED, IMAGE_MIME_TYPES_NATIVELY_BROWSER_SUPPORTED } from '../../constants';
import { getFileExtension } from './getFileExtension';

/**
 * Determines if a file should be displayed as an image preview in the browser
 * Only returns true for natively supported image formats
 */
export const isNativelySupportedImageFile = (file: File): boolean => {
    // Check MIME type first (most reliable)
    if (file.type) {
        return IMAGE_MIME_TYPES_NATIVELY_BROWSER_SUPPORTED.includes(file.type);
    }

    // Fallback to file extension check - only natively supported
    const extension = getFileExtension(file.name);
    return IMAGE_EXTENSIONS_NATIVELY_BROWSER_SUPPORTED.includes(extension as any);
};

/**
 * Determines if a URL should be displayed as an image preview in the browser
 * Only returns true for natively supported image formats
 */
export const isNativelySupportedImageUrl = (url: string): boolean => {
    const extension = getFileExtension(url);
    return IMAGE_EXTENSIONS_NATIVELY_BROWSER_SUPPORTED.includes(extension as any);
};
