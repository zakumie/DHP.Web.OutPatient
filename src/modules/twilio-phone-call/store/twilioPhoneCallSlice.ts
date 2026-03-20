import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CallState, TwilioPhoneCallState } from '../types';

export const initialState: TwilioPhoneCallState = {
  callState: CallState.Idle,
  phoneNumber: null,
  displayNumber: null,
  durationSeconds: 0,
  isMuted: false,
  isDialpadVisible: false,
  metadata: null,
  error: null,
  token: null,
};

export const twilioPhoneCallSlice = createSlice({
  name: 'twilioPhoneCall',
  initialState,
  reducers: {
    startCall: (
      state,
      action: PayloadAction<{
        phoneNumber: string;
        displayNumber: string;
        metadata?: Record<string, unknown>;
      }>
    ) => {
      state.callState = CallState.Connecting;
      state.phoneNumber = action.payload.phoneNumber;
      state.displayNumber = action.payload.displayNumber;
      state.metadata = action.payload.metadata ?? null;
      state.durationSeconds = 0;
      state.isMuted = false;
      state.error = null;
    },

    setCallState: (state, action: PayloadAction<CallState>) => {
      state.callState = action.payload;
      
      // Clear error when transitioning to a non-failed state
      if (action.payload !== CallState.Failed) {
        state.error = null;
      }

      // Reset call data when returning to idle
      if (action.payload === CallState.Idle) {
        state.phoneNumber = null;
        state.displayNumber = null;
        state.durationSeconds = 0;
        state.isMuted = false;
        state.metadata = null;
      }
    },

    setMuted: (state, action: PayloadAction<boolean>) => {
      state.isMuted = action.payload;
    },

    toggleDialpad: (state) => {
      state.isDialpadVisible = !state.isDialpadVisible;
    },

    setDialpadVisible: (state, action: PayloadAction<boolean>) => {
      state.isDialpadVisible = action.payload;
    },

    incrementDuration: (state) => {
      if (state.callState === CallState.Connected) {
        state.durationSeconds += 1;
      }
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      if (action.payload) {
        state.callState = CallState.Failed;
      }
    },

    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
    },

    resetCall: (state) => {
      state.callState = CallState.Idle;
      state.phoneNumber = null;
      state.displayNumber = null;
      state.durationSeconds = 0;
      state.isMuted = false;
      state.isDialpadVisible = false;
      state.metadata = null;
      // Preserve error - it will be cleared by FloatingCallControl after display
    },
  },
});

export const {
  startCall,
  setCallState,
  setMuted,
  toggleDialpad,
  setDialpadVisible,
  incrementDuration,
  setError,
  setToken,
  resetCall,
} = twilioPhoneCallSlice.actions;

export const twilioPhoneCallReducer = twilioPhoneCallSlice.reducer;
