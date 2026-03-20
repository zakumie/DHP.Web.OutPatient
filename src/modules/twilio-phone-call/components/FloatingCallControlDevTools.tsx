import React, { useEffect, useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CallState, ControlPosition } from '../types';
import { useTwilioPhoneCallContext } from './TwilioPhoneCallProvider';
import {
  startCall,
  setCallState,
  setMuted,
  incrementDuration,
  setError,
  resetCall,
} from '../store/twilioPhoneCallSlice';
import { selectCallState, selectIsMuted } from '../store/twilioPhoneCallSelectors';
import styles from './FloatingCallControlDevTools.module.scss';

const CALL_STATES_ORDER: CallState[] = [
  CallState.Idle,
  CallState.Connecting,
  CallState.Ringing,
  CallState.Connected,
  CallState.Disconnecting,
  CallState.Failed,
];

const DEV_PHONE_NUMBER = '+15551234567';
const DEV_DISPLAY_NUMBER = '(555) 123-4567';

type DevToolsMode = 'emulation' | 'realCall';

interface FloatingCallControlDevToolsProps {
  position?: ControlPosition;
}

export const FloatingCallControlDevTools: React.FC<FloatingCallControlDevToolsProps> = ({
  position = 'bottom-right',
}) => {
  const dispatch = useDispatch();
  const currentState = useSelector(selectCallState);
  const isMuted = useSelector(selectIsMuted);

  // Mode and real call state
  const [mode, setMode] = useState<DevToolsMode>('emulation');
  const [realCallPhoneNumber, setRealCallPhoneNumber] = useState('');
  const [realCallIncidentId, setRealCallIncidentId] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  // Context for real calls
  const { makeCall, hangUp, callState: contextCallState, isCallActive, error: contextError } = useTwilioPhoneCallContext();

  // Display error from context or local error
  const displayError = mode === 'realCall' ? (contextError || localError) : null;

  // Auto-increment duration when connected
  useEffect(() => {
    if (currentState === CallState.Connected) {
      const timer = setInterval(() => {
        dispatch(incrementDuration());
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [currentState, dispatch]);

  const handleStartCall = useCallback(() => {
    dispatch(startCall({
      phoneNumber: DEV_PHONE_NUMBER,
      displayNumber: DEV_DISPLAY_NUMBER,
      metadata: { devMode: true },
    }));
  }, [dispatch]);

  const handleSetState = useCallback((state: CallState) => {
    if (state === CallState.Idle) {
      dispatch(resetCall());
    } else if (state === CallState.Connecting && currentState === CallState.Idle) {
      // Start a new call if going from Idle to Connecting
      handleStartCall();
    } else if (state === CallState.Failed) {
      dispatch(setError('Test error: Connection failed'));
    } else {
      dispatch(setCallState(state));
    }
  }, [dispatch, currentState, handleStartCall]);

  const handleNextState = useCallback(() => {
    const currentIndex = CALL_STATES_ORDER.indexOf(currentState);
    const nextIndex = (currentIndex + 1) % CALL_STATES_ORDER.length;
    handleSetState(CALL_STATES_ORDER[nextIndex]);
  }, [currentState, handleSetState]);

  const handlePrevState = useCallback(() => {
    const currentIndex = CALL_STATES_ORDER.indexOf(currentState);
    const prevIndex = (currentIndex - 1 + CALL_STATES_ORDER.length) % CALL_STATES_ORDER.length;
    handleSetState(CALL_STATES_ORDER[prevIndex]);
  }, [currentState, handleSetState]);

  const handleToggleMute = useCallback(() => {
    dispatch(setMuted(!isMuted));
  }, [dispatch, isMuted]);

  const handleReset = useCallback(() => {
    dispatch(resetCall());
  }, [dispatch]);

  const handleTriggerError = useCallback(() => {
    dispatch(setError('Test error: Something went wrong'));
  }, [dispatch]);

  // Clear local error when context error changes or mode changes
  useEffect(() => {
    setLocalError(null);
  }, [mode, contextError]);

  // Real call handlers
  const handleRealCall = useCallback(async () => {
    const trimmedNumber = realCallPhoneNumber.trim();
    const trimmedIncidentId = realCallIncidentId.trim();
    
    if (!trimmedNumber) {
      setLocalError('Please enter a phone number');
      return;
    }
    if (!trimmedIncidentId) {
      setLocalError('Please enter an incident ID (GUID)');
      return;
    }
    
    // Basic GUID format validation
    const guidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!guidRegex.test(trimmedIncidentId)) {
      setLocalError('Invalid incident ID format (expected GUID)');
      return;
    }
    
    setLocalError(null);
    try {
      await makeCall(trimmedNumber, { devMode: true, incidentId: trimmedIncidentId });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Call failed';
      console.error('DevTools: Real call failed', err);
      setLocalError(errorMessage);
    }
  }, [realCallPhoneNumber, realCallIncidentId, makeCall]);

  const handleRealHangUp = useCallback(() => {
    hangUp();
  }, [hangUp]);

  const handleModeToggle = useCallback(() => {
    setMode((prev) => (prev === 'emulation' ? 'realCall' : 'emulation'));
  }, []);

  const positionClassMap: Record<ControlPosition, string> = {
    'bottom-right': styles.bottomRight,
    'bottom-left': styles.bottomLeft,
    'top-right': styles.topRight,
    'top-left': styles.topLeft,
    'middle': styles.middle,
  };
  const positionClass = positionClassMap[position];

  return (
    <div className={`${styles.devTools} ${positionClass}`}>
      <div className={styles.header}>
        <span className={styles.badge}>DEV MODE</span>
        <button
          type="button"
          className={styles.modeToggle}
          onClick={handleModeToggle}
          title={mode === 'emulation' ? 'Switch to Real Call' : 'Switch to Emulation'}
        >
          <span className={`${styles.modeOption} ${mode === 'emulation' ? styles.modeActive : ''}`}>EMU</span>
          <span className={`${styles.modeOption} ${mode === 'realCall' ? styles.modeActive : ''}`}>REAL</span>
        </button>
      </div>

      {/* Current state display */}
      <div className={styles.stateDisplay}>
        <span className={styles.stateLabel}>State:</span>
        <span className={styles.state}>{mode === 'emulation' ? currentState : contextCallState}</span>
      </div>

      {mode === 'emulation' ? (
        /* Emulation Mode UI */
        <>
          <div className={styles.section}>
            <div className={styles.label}>State Navigation</div>
            <div className={styles.row}>
              <button
                type="button"
                className={styles.button}
                onClick={handlePrevState}
              >
                ◀ Prev
              </button>
              <button
                type="button"
                className={styles.button}
                onClick={handleNextState}
              >
                Next ▶
              </button>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.label}>Quick Actions</div>
            <div className={styles.grid}>
              <button
                type="button"
                className={`${styles.button} ${styles.buttonSmall}`}
                onClick={handleStartCall}
                disabled={currentState !== CallState.Idle}
              >
                Start Call
              </button>
              <button
                type="button"
                className={`${styles.button} ${styles.buttonSmall}`}
                onClick={() => handleSetState(CallState.Connected)}
                disabled={currentState === CallState.Idle}
              >
                Connect
              </button>
              <button
                type="button"
                className={`${styles.button} ${styles.buttonSmall}`}
                onClick={handleToggleMute}
                disabled={currentState !== CallState.Connected}
              >
                {isMuted ? 'Unmute' : 'Mute'}
              </button>
              <button
                type="button"
                className={`${styles.button} ${styles.buttonSmall}`}
                onClick={handleTriggerError}
              >
                Error
              </button>
            </div>
          </div>

          <div className={styles.section}>
            <button
              type="button"
              className={`${styles.button} ${styles.buttonReset}`}
              onClick={handleReset}
            >
              Reset to Idle
            </button>
          </div>
        </>
      ) : (
        /* Real Call Mode UI */
        <>
          <div className={styles.section}>
            <div className={styles.label}>Phone Number</div>
            <input
              type="tel"
              className={styles.phoneInput}
              placeholder="+1 555 123 4567"
              value={realCallPhoneNumber}
              onChange={(e) => setRealCallPhoneNumber(e.target.value)}
              disabled={isCallActive}
            />
          </div>

          <div className={styles.section}>
            <div className={styles.label}>Incident ID (GUID)</div>
            <input
              type="text"
              className={styles.phoneInput}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              value={realCallIncidentId}
              onChange={(e) => setRealCallIncidentId(e.target.value)}
              disabled={isCallActive}
            />
          </div>

          <div className={styles.section}>
            <div className={styles.row}>
              {!isCallActive ? (
                <button
                  type="button"
                  className={`${styles.button} ${styles.buttonCall}`}
                  onClick={handleRealCall}
                  disabled={!realCallPhoneNumber.trim()}
                >
                  📞 Call
                </button>
              ) : (
                <button
                  type="button"
                  className={`${styles.button} ${styles.buttonHangUp}`}
                  onClick={handleRealHangUp}
                >
                  ✕ Hang Up
                </button>
              )}
            </div>
          </div>

          {displayError && (
            <div className={styles.errorDisplay}>
              <span className={styles.errorIcon}>⚠</span>
              <span>{displayError}</span>
            </div>
          )}

          <div className={styles.realCallInfo}>
            <span className={styles.infoIcon}>ℹ</span>
            <span>Real calls use Twilio SDK</span>
          </div>
        </>
      )}
    </div>
  );
};
