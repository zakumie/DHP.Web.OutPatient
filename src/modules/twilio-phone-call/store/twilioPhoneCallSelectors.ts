import { createSelector } from '@reduxjs/toolkit';
import { CallState, TwilioPhoneCallState } from '../types';
import { formatDuration } from '../utils/durationFormatter';

// Assuming store structure: { twilioPhoneCall: TwilioPhoneCallState, ...otherSlices }
type RootStateWithTwilioPhoneCall = {
  twilioPhoneCall: TwilioPhoneCallState;
};

// Base selector
export const selectTwilioPhoneCallState = (state: RootStateWithTwilioPhoneCall): TwilioPhoneCallState =>
  state.twilioPhoneCall;

// Individual field selectors
export const selectCallState = createSelector(
  selectTwilioPhoneCallState,
  (twilioPhoneCall) => twilioPhoneCall.callState
);

export const selectPhoneNumber = createSelector(
  selectTwilioPhoneCallState,
  (twilioPhoneCall) => twilioPhoneCall.phoneNumber
);

export const selectDisplayNumber = createSelector(
  selectTwilioPhoneCallState,
  (twilioPhoneCall) => twilioPhoneCall.displayNumber
);

export const selectDurationSeconds = createSelector(
  selectTwilioPhoneCallState,
  (twilioPhoneCall) => twilioPhoneCall.durationSeconds
);

export const selectIsMuted = createSelector(
  selectTwilioPhoneCallState,
  (twilioPhoneCall) => twilioPhoneCall.isMuted
);

export const selectIsDialpadVisible = createSelector(
  selectTwilioPhoneCallState,
  (twilioPhoneCall) => twilioPhoneCall.isDialpadVisible
);

export const selectMetadata = createSelector(
  selectTwilioPhoneCallState,
  (twilioPhoneCall) => twilioPhoneCall.metadata
);

export const selectError = createSelector(
  selectTwilioPhoneCallState,
  (twilioPhoneCall) => twilioPhoneCall.error
);

export const selectToken = createSelector(
  selectTwilioPhoneCallState,
  (twilioPhoneCall) => twilioPhoneCall.token
);

// Derived selectors
export const selectIsCallActive = createSelector(
  selectCallState,
  (callState) =>
    callState === CallState.Connecting ||
    callState === CallState.Ringing ||
    callState === CallState.Connected
);

export const selectIsCallInProgress = createSelector(
  selectCallState,
  (callState) => callState === CallState.Connected
);

export const selectIsConnecting = createSelector(
  selectCallState,
  (callState) => callState === CallState.Connecting || callState === CallState.Ringing
);

export const selectHasError = createSelector(
  selectCallState,
  selectError,
  (callState, error) => callState === CallState.Failed || error !== null
);

export const selectDurationFormatted = createSelector(
  selectDurationSeconds,
  (durationSeconds) => formatDuration(durationSeconds)
);

export const selectCallInfo = createSelector(
  selectDisplayNumber,
  selectCallState,
  selectDurationFormatted,
  selectIsMuted,
  selectError,
  (displayNumber, callState, durationFormatted, isMuted, error) => ({
    displayNumber,
    callState,
    durationFormatted,
    isMuted,
    error,
  })
);
