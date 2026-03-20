import { PagedFilterRequest } from "types/api";

export const camelToPascalCase = (str: string): string => {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Helper functions moved from service
export const validatePaginationParams = <T>(request: PagedFilterRequest<T>, defaultSize: number = 20): PagedFilterRequest<T> => {
    if (!request || typeof request !== 'object') {
        throw new Error('Invalid request structure');
    }

    return {
        ...request,
        page: {
            number: request.page?.number && request.page.number > 0 ? request.page.number : 1,
            size: request.page?.size && request.page.size > 0 ? request.page.size : defaultSize,
        }
    };
};

export const buildQueryParams = <T>(request: PagedFilterRequest<T>): string => {
    const params = new URLSearchParams();
    if (request.page) {
        Object.entries(request.page).forEach(([key, value]) => {
            const paramKey = camelToPascalCase(key);
            params.append(`Page.${paramKey}`, value.toString());
        });
    }
    if (request.filters) {
        Object.entries(request.filters).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== '') {
                // Convert camelCase to PascalCase for ASP.NET Core model binding
                const paramKey = camelToPascalCase(key);
                params.append(`Filters.${paramKey}`, value.toString());
            }
        });
    }
    if (request.sort) {
        Object.entries(request.sort).forEach(([key, value]) => {
            const paramKey = camelToPascalCase(key);
            params.append(`Sort.${paramKey}`, value.toString());
        });
    }
    return params.toString();
};