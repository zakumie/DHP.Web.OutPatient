/**
 * Gets the file extension from a file name or URL
 */
export const getFileExtension = (fileNameOrUrl: string): string => {
    const fileName = fileNameOrUrl.split('/').pop() || '';
    
    return fileName.split('.').pop()?.toLowerCase() || '';
};
