import { combineReducers } from 'redux';
import authReducer from './authReducer';
import { referencesReducer } from './references';
import { personDocumentsReducer } from './personDocuments/personDocumentsReducer';
import { onCallApi } from '../slices/onCallApi';
import { pendingJobSlice } from 'slices/pendingJobSlice';
import { aariStreamSlice } from 'slices/aariStreamSlice';
import { twilioPhoneCallApi } from '../modules/twilio-phone-call/services/twilioPhoneCallApi';
import { twilioPhoneCallSlice } from '../modules/twilio-phone-call/store/twilioPhoneCallSlice';
import { onCallSignOutApi } from 'slices/onCallSignOutApi';


export type RootState = ReturnType<typeof rootReducer>

export const rootReducer = combineReducers({
  auth: authReducer,
  references: referencesReducer,
  personDocumentsState: personDocumentsReducer,
  
  [onCallApi.reducerPath]: onCallApi.reducer,
  [pendingJobSlice.name]: pendingJobSlice.reducer,
  [aariStreamSlice.name]: aariStreamSlice.reducer,
  [twilioPhoneCallApi.reducerPath]: twilioPhoneCallApi.reducer,
  [twilioPhoneCallSlice.name]: twilioPhoneCallSlice.reducer,
  [onCallSignOutApi.reducerPath]: onCallSignOutApi.reducer,
});
