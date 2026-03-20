import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, RootState } from './reducers';
import { onCallApi } from './slices/onCallApi';
import { twilioPhoneCallApi } from './modules/twilio-phone-call/services/twilioPhoneCallApi';
import { setupListeners } from '@reduxjs/toolkit/query'
import type { ThunkDispatch } from 'redux-thunk';
import type { AnyAction } from 'redux';
import { onCallSignOutApi } from 'slices/onCallSignOutApi';

const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
            immutableCheck: false,
        }).concat(
            onCallApi.middleware,
            twilioPhoneCallApi.middleware,
            onCallSignOutApi.middleware
        ),
    devTools: process.env.NODE_ENV !== 'production',
})

setupListeners(store.dispatch);

// Use permissive types to maintain backward compatibility with existing thunks
// There's a version mismatch - RTK 2.8.2 uses Redux 5.x internally, but the project has Redux 4.x
// We need to update current redux@5 react-redux@9 packages to fully leverage the improved type safety in the future
export type AppDispatch = ThunkDispatch<RootState, typeof onCallApi, AnyAction> & typeof store.dispatch;
export type NoteState = RootState;
export type NotesDispatch = AppDispatch;
export default store;