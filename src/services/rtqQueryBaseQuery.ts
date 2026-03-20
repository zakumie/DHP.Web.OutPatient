import { BaseQueryFn, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { AxiosRequestConfig, AxiosError } from 'axios';
import CommonApi from './CommonApi';

// Custom base query using axios that mimics CommonApi behavior
export const axiosBaseQuery = (
    { baseUrl }: { baseUrl: string } = { baseUrl: '' }
): BaseQueryFn<
    {
        url: string;
        method?: AxiosRequestConfig['method'];
        data?: AxiosRequestConfig['data'];
        params?: AxiosRequestConfig['params'];
        headers?: AxiosRequestConfig['headers'];
    },
    unknown,
    FetchBaseQueryError
> =>
    async ({ url, method = 'GET', data, params, headers }) => {
        try {
            const axiosInstance = CommonApi.createClient({ includeContentType: true });

            const config: AxiosRequestConfig = {
                url: baseUrl + url,
                method,
                data,
                params,
                headers: {
                    ...CommonApi.getAuthHeaders(true),
                    ...headers,
                },
            };

            const result = await axiosInstance(config);
            return { data: result.data };
        } catch (axiosError) {
            const err = axiosError as AxiosError;
            
            // Handle network errors specifically
            if (err.code === 'ERR_NETWORK' || !err.response) {
                console.error('Network error detected:', err);
                return {
                    error: {
                        status: 'FETCH_ERROR',
                        error: err.message || 'Network error - Please check your internet connection',
                    } as FetchBaseQueryError,
                };
            }
            
            // Handle other errors
            return {
                error: {
                    status: err.response?.status || 500,
                    data: err.response?.data || { message: err.message || 'An error occurred' },
                } as FetchBaseQueryError,
            };
        }
    };
