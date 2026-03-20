import React, { createContext, useContext, useMemo } from 'react';
import type { UseTwilioPhoneCallReturn, ControlPosition } from '../types';
import { useTwilioPhoneCall } from '../hooks/useTwilioPhoneCall';
import { FloatingCallControl } from './floating-call-control/FloatingCallControl';
import { FloatingCallControlDevTools } from './FloatingCallControlDevTools';

export interface TwilioPhoneCallContextValue
  extends Pick<
    UseTwilioPhoneCallReturn,
    | 'makeCall'
    | 'hangUp'
    | 'toggleMute'
    | 'callState'
    | 'isCallActive'
    | 'error'
  > {}

export const TwilioPhoneCallContext = createContext<TwilioPhoneCallContextValue | null>(null);

export function useTwilioPhoneCallContext(): TwilioPhoneCallContextValue {
  const context = useContext(TwilioPhoneCallContext);
  if (!context) {
    throw new Error(
      'useTwilioPhoneCallContext must be used within a TwilioPhoneCallProvider'
    );
  }
  return context;
}

interface TwilioPhoneCallProviderProps {
  children: React.ReactNode;
  controlPosition?: ControlPosition;
  devMode?: boolean;
}

export function TwilioPhoneCallProvider({
  children,
  controlPosition = 'bottom-left',
  devMode = false,
}: TwilioPhoneCallProviderProps): React.ReactElement {
  const {
    callState,
    error,
    isCallActive,
    makeCall,
    hangUp,
    toggleMute,
  } = useTwilioPhoneCall();

  const contextValue = useMemo<TwilioPhoneCallContextValue>(
    () => ({
      makeCall,
      hangUp,
      toggleMute,
      callState,
      isCallActive,
      error,
    }),
    [makeCall, hangUp, toggleMute, callState, isCallActive, error]
  );

  return (
    <TwilioPhoneCallContext.Provider value={contextValue}>
      {children}
      <FloatingCallControl
        onHangUp={hangUp}
        onToggleMute={toggleMute}
        position={controlPosition}
      />
      {devMode && <FloatingCallControlDevTools position={controlPosition} />}
    </TwilioPhoneCallContext.Provider>
  );
}
