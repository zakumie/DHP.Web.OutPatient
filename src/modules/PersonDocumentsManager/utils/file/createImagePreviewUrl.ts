/**
 * Creates a preview URL for image files using createObjectURL for better performance with large files
 */
export function createImagePreviewUrl(file: File): string {
    // Use createObjectURL for better performance - it doesn't load the entire file into memory
    return URL.createObjectURL(file);
}

/**
 * Revokes the object URL to free memory when it's no longer needed
 */
export function revokeImagePreviewUrl(url: string): void {
    if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
    }
}
