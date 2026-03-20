/**
 * Checks if the error is a validation error (400 status with errors object)
 */
export function isValidationError(error: any): boolean {
    return error.response?.status === 400 && error.response?.data?.errors;
}

/**
 * Extracts error messages from API error responses
 */
export function extractErrorMessages(error: any): string[] {
    const errorMessages: string[] = [];

    if (isValidationError(error)) {
        const errors = error.response.data.errors;
        
        // Extract error messages from the errors object
        for (const field in errors) {
            if (errors[field] && Array.isArray(errors[field])) {
                errorMessages.push(...errors[field]);
            }
        }
    }
    
    // Handle single error message format
    else if (error.response?.data?.message) {
        errorMessages.push(error.response.data.message);
    }
    
    // Handle additional info format (used by some services)
    else if (error.response?.data?.additionalInfo) {
        errorMessages.push(error.response.data.additionalInfo);
    }
    
    // Handle error with direct message
    else if (error.message) {
        errorMessages.push(error.message);
    }

    return errorMessages;
}

/**
 * Gets a formatted error message from API error responses
 */
export function getErrorMessage(error: any, defaultMessage: string = 'An error occurred', separator: string = '\n'): string {
    const errorMessages = extractErrorMessages(error);
    
    if (errorMessages.length > 0) {
        return errorMessages.join(separator);
    }
    
    return defaultMessage;
}

/**
 * Checks if the error is a server error (5xx status)
 */
export function isServerError(error: any): boolean {
    return error.response?.status >= 500;
}

/**
 * Checks if the error is a client error (4xx status)
 */
export function isClientError(error: any): boolean {
    return error.response?.status >= 400 && error.response?.status < 500;
}
