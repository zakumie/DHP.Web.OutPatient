export enum CallState {
  Idle = 'idle',               // No active call
  Connecting = 'connecting',   // Initiating connection
  Ringing = 'ringing',         // Waiting for recipient
  Connected = 'connected',     // Call in progress
  Disconnecting = 'disconnecting', // Ending call
  Disconnected = 'disconnected',   // Call ended (brief state before idle)
  Failed = 'failed',           // Call failed
}

export type ControlPosition = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'middle';

export type ClickablePhoneNumberVariant = 'default' | 'link' | 'secondary-button';

export interface ClickablePhoneNumberProps {
  phoneNumber: string;
  extension?: string;
  displayFormat?: PhoneDisplayFormat;
  metadata?: Record<string, unknown>;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
  variant?: ClickablePhoneNumberVariant;
  showIcon?: boolean;
}

export type PhoneDisplayFormat = 'national' | 'international' | 'e164';

export interface FormattedPhoneNumber {
  /** E.164 format (e.g., +14155551234) */
  e164: string;
  /** National format (e.g., (415) 555-1234) */
  national: string;
  /** International format (e.g., +1 415-555-1234) */
  international: string;
}

export interface TwilioPhoneCallState {
  callState: CallState;
  phoneNumber: string | null;
  displayNumber: string | null;
  durationSeconds: number;
  isMuted: boolean;
  isDialpadVisible: boolean;
  /** Optional metadata from initiating component */
  metadata: Record<string, unknown> | null;
  error: string | null;
  token: string | null;
}

export interface UseTwilioPhoneCallReturn {
  callState: CallState;
  phoneNumber: string | null;
  displayNumber: string | null;
  durationFormatted: string;
  isMuted: boolean;
  isCallActive: boolean;
  error: string | null;
  makeCall: (phoneNumber: string, metadata?: Record<string, unknown>) => Promise<void>;
  hangUp: () => void;
  toggleMute: () => void;
}

export interface TwilioTokenResponse {
  token?: string;
  accessToken?: string;
  identity?: string;
  expiresIn?: number;
}

export type TwilioVoiceServiceEvent = 'stateChange' | 'error' | 'tokenWillExpire';

export type TwilioVoiceServiceEventHandler<T extends TwilioVoiceServiceEvent> =
  T extends 'stateChange' ? (state: CallState) => void :
  T extends 'error' ? (error: Error) => void :
  T extends 'tokenWillExpire' ? () => void :
  never;
