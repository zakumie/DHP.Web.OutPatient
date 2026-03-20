/**
 * Twilio Phone Call API - RTK Query implementation
 * 
 * Provides token fetching for Twilio Voice SDK
 */

import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '../../../services/rtqQueryBaseQuery';
import configData from '../../../services/endpoints.json';
import type { TwilioTokenResponse } from '../types';

export const twilioPhoneCallApi = createApi({
  reducerPath: 'twilioPhoneCallApi',
  baseQuery: axiosBaseQuery(),
  endpoints: (builder) => ({
    getVoiceToken: builder.mutation<TwilioTokenResponse, void>({
      query: () => ({
        url: configData.GET_ONCALL_VOICE_TOKEN,
        method: 'POST',
      }),
    }),
  }),
});

export const { useGetVoiceTokenMutation } = twilioPhoneCallApi;
export const { endpoints, reducerPath, reducer, middleware } = twilioPhoneCallApi;
