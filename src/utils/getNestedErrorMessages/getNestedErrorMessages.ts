export function getNestedErrorMessages(error: Error): string {
    let message = error?.message;

    if (error?.cause && error?.cause instanceof Error) {
        message += `; ${getNestedErrorMessages(error.cause)}`;
    }

    return message;
}