import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from 'services/rtqQueryBaseQuery';
import { buildQueryParams, validatePaginationParams } from './helpers';
import { PagedFilterRequest, PagedList } from 'types/api';
import configData from "services/endpoints.json";

export type OnCallPatientFilterRequest = {
    facilityId: string | null;
    incidentId: string | null;
    startDate: string | null;
    endDate: string | null;
}

export type OnCallPatientResponse = {
    id: string;
    onCallInteractionId: string;
    noPatient: boolean;
    patientId: string | null;
    admissionId: string | null;
    encounterId: string | null;
    firstName: string;
    lastName: string;
    roomNumber: string;
    organizationId: string | null;
    organizationName: string;
    createdBy: string;
    createdDate: Date;
    signOutSummary: string | null;
    followupRequired: number;
    followupNotificationId: string | null;
    encounterTypeId?: number | null;
    encounterTypeValue?: string | null;
    encounterVisitTypeRefId?: number | null;
    encounterSignedDate?: Date | null;
}

export type OnCallPatientCreateRequest = {
    incidentId: string;
    noPatient: boolean;
    patientId: string | null;
    admissionId: string | null;
}

export const onCallSignOutApi = createApi({
    reducerPath: 'onCallSignOutApi',
    baseQuery: axiosBaseQuery(),
    tagTypes: ['OnCallSignOuts'],
    keepUnusedDataFor: 10, // Keep data for 10 seconds
    refetchOnMountOrArgChange: 10, // Refetch if data is older than 10 seconds
    endpoints: (builder) => ({
        getSignOuts: builder.query<PagedList<OnCallPatientResponse>, PagedFilterRequest<OnCallPatientFilterRequest>>({
            query: (request) => {
                const validatedRequest = validatePaginationParams(request);
                const queryParams = buildQueryParams(validatedRequest);
                return {
                    url: `${configData.GET_ON_CALL_PATIENTS}?${queryParams}`,
                    method: 'GET',
                };
            },
            providesTags: ['OnCallSignOuts'],
        }),
        createSignOut: builder.mutation<boolean, OnCallPatientCreateRequest[]>({
            query: (request) => {
                return {
                    url: configData.CREATE_ON_CALL_PATIENT,
                    method: 'POST',
                    data: request,
                };
            },
            // invalidatesTags: ['OnCallSignOuts'],
        }),
    }),
});

export const {
    useGetSignOutsQuery,
    useLazyGetSignOutsQuery,
    useCreateSignOutMutation
} = onCallSignOutApi;

export const { endpoints, reducerPath, reducer, middleware } = onCallSignOutApi;