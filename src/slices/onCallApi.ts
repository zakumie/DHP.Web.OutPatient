import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '../services/rtqQueryBaseQuery';
import { PagedFilterRequest, PagedList } from '../types/api';
import configData from '../services/endpoints.json';
import type { ScheduledProviderStatus } from '../types/onCall.types';

export interface OnCallIncidentsFilters {
    // Single-value filters (for backward compatibility)
    facilityId?: string;
    organizationId?: string;
    stateId?: string;
    regionId?: string;
    
    // Multi-value filters (preferred when multiple selections needed)
    stateIds?: string[];
    regionIds?: string[];
    facilityIds?: string[];
    
    facilityNameTerm?: string;
    patientNameTerm?: string;
    callbackPhoneNumberTerm?: string;
    incidentSummaryTerm?: string;
    scheduledProviderTerm?: string;
    scheduledProviderId?: string;
    startCallDateTime?: string;
    endCallDateTime?: string;
    startResponseDateTime?: string;
    endResponseDateTime?: string;
    callFromNumberTerm?: string;
}

export interface ScheduledProviderResponse {
    id: string;
    providerId: string;
    fullName: string;
    lastName: string;
    scheduledDateTime: string;
    responseDateTime?: string;
    isEscalation: boolean;
    escalationScopeRefId?: number;
    escalationScope?: string;
    escalationSourceEntityId?: string;
    escalationSourceEntityName?: string;
    statuses: ScheduledProviderStatus[];
}

export interface SignedOutPatientResponse {
    id: string;
    onCallInteractionId: string;
    noPatient: boolean;
    patientId?: string | null;
    admissionId?: string;
    encounterId?: string;
    firstName: string;
    lastName: string;
    roomNumber: string;
    organizationId?: string;
    organizationName: string;
    signOutSummary?: string | null;
    followupRequired: number;
    followupNotificationId?: string | null;
    encounterTypeId?: number | null;
    encounterTypeValue?: string | null;
    encounterVisitTypeRefId?: number | null;
    encounterSignedDate?: string | null;
    perSignout: boolean;
    createdBy: string;
}

export interface OnCallIncidentResponse {
    id: string;
    physicianOrgId: string;
    facilityId: string;
    facilityName: string;
    patientName: string;
    callbackPhoneNumber: string;
    callbackExtension?: string;
    callbackName?: string;
    callFromNumber: string;
    incidentSummary: string;
    providers: ScheduledProviderResponse[];
    escalated: boolean;
    callDateTime: string;
    responseDateTime?: string;
    acknowledgedDateTime?: string;
    patients: SignedOutPatientResponse[];
    perSignout: boolean;
}

export interface CreateTestIncidentRequest {
    facilityId: string;
    callFromNumber: string;
    patientName?: string;
    patientRoomNumber?: string;
    patientBedNumber?: string;
    incidentSummary?: string;
    callbackName?: string;
    callbackNumber?: string;
    callbackExtension?: string;
}

export interface CreateTestIncidentResponse {
    incidentId: string;
}

export interface OnCallFacilityOption {
    id: string;
    name: string;
}

export const onCallApi = createApi({
    reducerPath: 'onCallApi',
    baseQuery: axiosBaseQuery(),
    tagTypes: ['OnCallIncidents'],
    keepUnusedDataFor: 10, // Keep data for 10 seconds
    refetchOnMountOrArgChange: 10, // Refetch if data is older than 10 seconds
    endpoints: (builder) => ({
        getIncidents: builder.query<PagedList<OnCallIncidentResponse>, PagedFilterRequest<OnCallIncidentsFilters>>({
            query: (request) => {
                const validatedRequest = validatePaginationParams(request);
                const queryParams = buildQueryParams(validatedRequest);
                return {
                    url: `${configData.GET_ONCALL_INCIDENTS}${queryParams ? `?${queryParams}` : ''}`,
                    method: 'GET',
                };
            },
            providesTags: ['OnCallIncidents'],
        }),
        getMyUnrespondedCount: builder.query<{ count: number }, OnCallIncidentsFilters | undefined>({
            query: (filters) => {
                const queryParams = buildQueryParams({ filters } as PagedFilterRequest<OnCallIncidentsFilters>);
                return {
                    url: `${configData.GET_MY_ONCALL_UNRESPONDED_COUNT}${queryParams ? `?${queryParams}` : ''}`,
                    method: 'GET',
                };
            },
            providesTags: ['OnCallIncidents'],
        }),
        markAsSpam: builder.mutation<void, { incidentId: string }>({
            query: ({ incidentId }) => ({
                url: `${configData.GET_ONCALL_INCIDENTS}/${incidentId}/spam`,
                method: 'PATCH',
            }),
            invalidatesTags: ['OnCallIncidents'],
        }),
        cancelSpam: builder.mutation<void, { incidentId: string }>({
            query: ({ incidentId }) => ({
                url: `${configData.GET_ONCALL_INCIDENTS}/${incidentId}/spam`,
                method: 'DELETE',
            }),
            invalidatesTags: ['OnCallIncidents'],
        }),
        createTestIncident: builder.mutation<CreateTestIncidentResponse, CreateTestIncidentRequest>({
            query: (body) => ({
                url: `${configData.GET_ONCALL_INCIDENTS}/test`,
                method: 'POST',
                data: body,
            }),
            invalidatesTags: ['OnCallIncidents'],
        }),
        getTestIncidentFacilities: builder.query<OnCallFacilityOption[], void>({
            query: () => ({
                url: configData.GET_TEST_ONCALL_FACILITIES,
                method: 'GET',
            }),
        }),
    }),
});

// Helper functions moved from service
const validatePaginationParams = (request: PagedFilterRequest<OnCallIncidentsFilters>): PagedFilterRequest<OnCallIncidentsFilters> => {
    if (!request || typeof request !== 'object') {
        throw new Error('Invalid request structure');
    }

    return {
        ...request,
        page: {
            number: request.page?.number && request.page.number > 0 ? request.page.number : 1,
            size: request.page?.size && request.page.size > 0 ? request.page.size : 20,
        }
    };
};

const buildQueryParams = (request: PagedFilterRequest<OnCallIncidentsFilters>): string => {
    const params = new URLSearchParams();

    if (request.page) {
        params.append('Page.Number', request.page.number.toString());
        params.append('Page.Size', request.page.size.toString());
    }

    if (request.filters) {
        Object.entries(request.filters).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== '') {
                // Convert camelCase to PascalCase for ASP.NET Core model binding
                const paramKey = key.charAt(0).toUpperCase() + key.slice(1);
                
                // Handle array values (e.g., stateIds, regionIds, facilityIds)
                if (Array.isArray(value)) {
                    value.forEach((item) => {
                        if (item !== null && item !== undefined && item !== '') {
                            params.append(`Filters.${paramKey}`, item.toString());
                        }
                    });
                } else {
                    params.append(`Filters.${paramKey}`, value.toString());
                }
            }
        });
    }

    if (request.sort) {
        params.append('Sort.Field', request.sort.field);
        params.append('Sort.Direction', request.sort.direction.toString());
    }

    return params.toString();
};

export const {
    useGetIncidentsQuery,
    useLazyGetIncidentsQuery,
    useGetMyUnrespondedCountQuery,
    useMarkAsSpamMutation,
    useCancelSpamMutation,
    useCreateTestIncidentMutation,
    useGetTestIncidentFacilitiesQuery,
} = onCallApi;

export const { endpoints, reducerPath, reducer, middleware } = onCallApi;