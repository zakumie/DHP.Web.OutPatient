export const ALL_CATEGORIES = 'All Categories';
export const NO_CATEGORY_SELECTED = 0;

export enum UploadStatus {
    Idle = 'idle',
    Uploading = 'uploading',
    Success = 'success',
    ClientError = 'client_error', // Validation errors (file size, format, etc.) - not retryable
    ServerError = 'server_error',  // Network errors, server errors - retryable
    Cancelled = 'cancelled'
}

export interface PendingDocument {
    id: string;
    personId: string;
    selectedMainCategory?: number; // For tracking main category selection in Edit All mode
    documentCategoryRefId: number;
    description: string;
    photoUrl: string;
    file?: File;
    // Upload state management
    uploadStatus: UploadStatus;
    uploadProgress: number; // 0-100
    uploadError?: string; // Error message if upload fails
}
