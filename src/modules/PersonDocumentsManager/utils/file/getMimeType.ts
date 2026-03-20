import { EXTENSION_TO_MIME_TYPE } from "../../constants";

export function getMimeType(file: File): string {
    if (file.type && file.type !== 'application/octet-stream') {
        return file.type;
    }

    // Get file extension and normalize it
    const fileName = file.name.toLowerCase();
    const lastDotIndex = fileName.lastIndexOf('.');

    if (lastDotIndex === -1) {
        // No extension found, fall back to original type or octet-stream
        return file.type || 'application/octet-stream';
    }

    const extension = fileName.substring(lastDotIndex);

    // Look up the MIME type from our mapping
    const mimeType = EXTENSION_TO_MIME_TYPE[extension];

    // Return the mapped MIME type or fall back to original type or octet-stream
    return mimeType || file.type || 'application/octet-stream';
}