/**
 * Generates a unique temporary ID for a document
 */
export function generateTempId(index: number): string {
    return `temp-${Date.now()}-${Math.random().toString(36).substring(2, 11)}-${index}`;
}
