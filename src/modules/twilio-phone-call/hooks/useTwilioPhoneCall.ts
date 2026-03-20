import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../../../store';
import { CallState, UseTwilioPhoneCallReturn } from '../types';
import {
  selectCallState,
  selectDisplayNumber,
  selectDurationFormatted,
  selectError,
  selectIsCallActive,
  selectIsMuted,
  selectPhoneNumber,
  selectToken,
} from '../store/twilioPhoneCallSelectors';
import {
  incrementDuration,
  resetCall,
  setCallState,
  setError,
  setMuted,
  setToken,
  startCall,
} from '../store/twilioPhoneCallSlice';
import { twilioVoiceService } from '../services/twilioVoiceService';
import { useGetVoiceTokenMutation } from '../services/twilioPhoneCallApi';
import { formatPhoneNumber } from '../utils/phoneFormatter';

// Module-level timer (singleton - only one call at a time)
let durationIntervalId: NodeJS.Timeout | null = null;

export function useTwilioPhoneCall(): UseTwilioPhoneCallReturn {
  const dispatch = useDispatch<AppDispatch>();
  const [getVoiceToken] = useGetVoiceTokenMutation();

  // Selectors
  const callState = useSelector(selectCallState);
  const phoneNumber = useSelector(selectPhoneNumber);
  const displayNumber = useSelector(selectDisplayNumber);
  const durationFormatted = useSelector(selectDurationFormatted);
  const isMuted = useSelector(selectIsMuted);
  const error = useSelector(selectError);
  const isCallActive = useSelector(selectIsCallActive);
  const token = useSelector(selectToken);

  // Fetch token from API using RTK Query
  const fetchToken = useCallback(async (): Promise<string | null> => {
    // Reuse cached token if available
    if (token) {
      return token;
    }

    try {
      const data = await getVoiceToken().unwrap();
      const newToken = data.token ?? data.accessToken ?? (data as unknown as string);
      
      dispatch(setToken(newToken));
      return newToken;
    } catch (err: unknown) {
      const message = 'Failed to connect to the Twilio token service';
      console.error('Failed to fetch token', err);
      dispatch(setError(message));
      return null;
    }
  }, [getVoiceToken, dispatch, token]);

  // Initialize Twilio device with token
  const initializeDevice = useCallback(async (): Promise<boolean> => {
    const twilioToken = await fetchToken();
    if (!twilioToken) {
      return false;
    }

    try {
      await twilioVoiceService.initialize(twilioToken);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to initialize Twilio device';
      dispatch(setError(message));
      return false;
    }
  }, [fetchToken, dispatch]);

  // Start duration timer
  const startDurationTimer = useCallback(() => {
    if (durationIntervalId) {
      clearInterval(durationIntervalId);
    }
    durationIntervalId = setInterval(() => {
      dispatch(incrementDuration());
    }, 1000);
  }, [dispatch]);

  // Stop duration timer
  const stopDurationTimer = useCallback(() => {
    if (durationIntervalId) {
      clearInterval(durationIntervalId);
      durationIntervalId = null;
    }
  }, []);

  // Make a call
  const makeCall = useCallback(
    async (phoneNumber: string, metadata?: Record<string, unknown>) => {
      const formatted = formatPhoneNumber(phoneNumber);
      if (!formatted) {
        dispatch(setError('Invalid phone number'));
        return;
      }

      // Use the E.164 directly from formatted result
      const e164Number = formatted.e164;

      // Update state to connecting
      dispatch(
        startCall({
          phoneNumber: e164Number,
          displayNumber: formatted.national,
          metadata,
        })
      );

      // Initialize device if needed
      const initialized = await initializeDevice();
      if (!initialized) {
        // Reset call state on initialization failure
        dispatch(resetCall());
        return;
      }

      // Make the call with additional params from metadata
      try {
        // Build params for TwiML application
        const twilioParams: Record<string, string> = {};
        
        // Pass incidentId if provided in metadata (required by OnCallCallback/request)
        if (metadata?.incidentId) {
          twilioParams.incidentId = String(metadata.incidentId);
        }
        
        await twilioVoiceService.connect(e164Number, twilioParams);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to connect call';
        dispatch(setError(message));
      }
    },
    [dispatch, initializeDevice]
  );

  // Hang up the call
  const hangUp = useCallback(() => {
    twilioVoiceService.disconnect();
    stopDurationTimer();
    dispatch(resetCall());
  }, [dispatch, stopDurationTimer]);

  // Toggle mute
  const toggleMute = useCallback(() => {
    const newMuteState = !isMuted;
    twilioVoiceService.setMute(newMuteState);
    dispatch(setMuted(newMuteState));
  }, [dispatch, isMuted]);

  // Subscribe to Twilio service events
  useEffect(() => {
    const handleStateChange = (state: string) => {
      switch (state) {
        case 'ringing':
          dispatch(setCallState(CallState.Ringing));
          break;
        case 'connected':
          dispatch(setCallState(CallState.Connected));
          startDurationTimer();
          break;
        case 'disconnected':
        case 'disconnecting':
          stopDurationTimer();
          dispatch(setCallState(CallState.Disconnecting));
          // Small delay before resetting to idle to allow UI transition
          setTimeout(() => {
            dispatch(resetCall());
          }, 500);
          break;
        default:
          break;
      }
    };

    const handleError = (error: Error) => {
      stopDurationTimer();
      dispatch(setError(error.message));
    };

    // Handle token expiring - fetch new token and update device
    const handleTokenWillExpire = async () => {
      try {
        const data = await getVoiceToken().unwrap();
        const newToken = data.token ?? data.accessToken ?? (data as unknown as string);
        
        dispatch(setToken(newToken));
        twilioVoiceService.updateToken(newToken);
      } catch (err) {
        console.error('[useTwilioPhoneCall] Failed to refresh token:', err);
        // Don't set error state - the call can continue until token actually expires
      }
    };

    twilioVoiceService.on('stateChange', handleStateChange);
    twilioVoiceService.on('error', handleError);
    twilioVoiceService.on('tokenWillExpire', handleTokenWillExpire);

    return () => {
      twilioVoiceService.off('stateChange', handleStateChange);
      twilioVoiceService.off('error', handleError);
      twilioVoiceService.off('tokenWillExpire', handleTokenWillExpire);
    };
  }, [dispatch, startDurationTimer, stopDurationTimer, getVoiceToken]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopDurationTimer();
    };
  }, [stopDurationTimer]);

  return {
    callState,
    phoneNumber,
    displayNumber,
    durationFormatted,
    isMuted,
    error,
    isCallActive,
    makeCall,
    hangUp,
    toggleMute,
  };
}
