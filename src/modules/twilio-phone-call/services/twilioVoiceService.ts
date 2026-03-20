import { Device, Call } from '@twilio/voice-sdk';
import { CallState, TwilioVoiceServiceEvent, TwilioVoiceServiceEventHandler } from '../types';

type EventHandlers = {
  stateChange: Set<(state: CallState) => void>;
  error: Set<(error: Error) => void>;
  tokenWillExpire: Set<() => void>;
};

/**
 * Service wrapping Twilio Voice SDK.
 * Handles low-level SDK operations and emits state changes.
 * Exported as a module singleton instance.
 */
class TwilioVoiceService {
  private device: Device | null = null;
  private activeCall: Call | null = null;
  private currentState: CallState = CallState.Idle;
  private eventHandlers: EventHandlers = {
    stateChange: new Set(),
    error: new Set(),
    tokenWillExpire: new Set(),
  };

  /**
   * Initialize Twilio Device with token.
   * Must be called before connecting.
   */
  async initialize(token: string): Promise<void> {
    try {
      // Destroy existing device if any
      if (this.device) {
        this.device.destroy();
      }

      this.device = new Device(token, {
        codecPreferences: [Call.Codec.Opus, Call.Codec.PCMU],
        allowIncomingWhileBusy: false,
      });

      // Register device event handlers
      this.device.on('registered', () => {
        // Device registered successfully
      });

      this.device.on('error', (error: Error) => {
        console.error('[TwilioVoiceService] Device error:', error);
        this.emitError(error);
        this.setState(CallState.Failed);
      });

      this.device.on('tokenWillExpire', () => {
        this.emitTokenWillExpire();
      });

      // Register the device
      await this.device.register();
    } catch (error) {
      console.error('[TwilioVoiceService] Failed to initialize:', error);
      this.emitError(error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }

  /**
   * Connect a call to the specified phone number.
   * @param phoneNumber The phone number to call (E.164 format)
   * @param params Additional parameters to pass to the TwiML application (e.g., incidentId)
   */
  async connect(phoneNumber: string, params?: Record<string, string>): Promise<void> {
    if (!this.device) {
      throw new Error('Device not initialized. Call initialize() first.');
    }

    if (this.activeCall) {
      throw new Error('A call is already active. End the current call first.');
    }

    try {
      this.setState(CallState.Connecting);

      const call = await this.device.connect({
        params: {
          callbackNumber: phoneNumber,
          ...params,
        },
      });

      this.activeCall = call;
      this.setupCallEventHandlers(call);
    } catch (error) {
      console.error('[TwilioVoiceService] Failed to connect:', error);
      this.setState(CallState.Failed);
      this.emitError(error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }

  /**
   * Disconnect the current call.
   */
  disconnect(): void {
    if (this.activeCall) {
      this.setState(CallState.Disconnecting);
      this.activeCall.disconnect();
    }
  }

  /**
   * Set mute state on the current call.
   */
  setMute(muted: boolean): void {
    if (this.activeCall) {
      this.activeCall.mute(muted);
    }
  }

  /**
   * Send DTMF tones (digits) to the active call.
   * @param digits String of digits to send (0-9, *, #)
   * @returns true if sent successfully, false otherwise
   */
  sendDigits(digits: string): boolean {
    if (!this.activeCall) {
      console.warn('[TwilioVoiceService] Cannot send digits: no active call');
      return false;
    }

    try {
      this.activeCall.sendDigits(digits);
      return true;
    } catch (error) {
      console.error('[TwilioVoiceService] Failed to send digits:', error);
      return false;
    }
  }

  /**
   * Get current call state.
   */
  getStatus(): CallState {
    return this.currentState;
  }

  /**
   * Register event listener.
   */
  on<T extends TwilioVoiceServiceEvent>(
    event: T,
    handler: TwilioVoiceServiceEventHandler<T>
  ): void {
    if (event === 'stateChange') {
      this.eventHandlers.stateChange.add(handler as (state: CallState) => void);
    } else if (event === 'error') {
      this.eventHandlers.error.add(handler as (error: Error) => void);
    } else if (event === 'tokenWillExpire') {
      this.eventHandlers.tokenWillExpire.add(handler as () => void);
    }
  }

  /**
   * Unregister event listener.
   */
  off<T extends TwilioVoiceServiceEvent>(
    event: T,
    handler: TwilioVoiceServiceEventHandler<T>
  ): void {
    if (event === 'stateChange') {
      this.eventHandlers.stateChange.delete(handler as (state: CallState) => void);
    } else if (event === 'error') {
      this.eventHandlers.error.delete(handler as (error: Error) => void);
    } else if (event === 'tokenWillExpire') {
      this.eventHandlers.tokenWillExpire.delete(handler as () => void);
    }
  }

  /**
   * Cleanup resources.
   */
  destroy(): void {
    if (this.activeCall) {
      this.activeCall.disconnect();
      this.activeCall = null;
    }

    if (this.device) {
      this.device.destroy();
      this.device = null;
    }

    this.eventHandlers.stateChange.clear();
    this.eventHandlers.error.clear();
    this.eventHandlers.tokenWillExpire.clear();
    this.currentState = CallState.Idle;
  }

  private setupCallEventHandlers(call: Call): void {
    call.on('ringing', () => {
      this.setState(CallState.Ringing);
    });

    call.on('accept', () => {
      this.setState(CallState.Connected);
    });

    call.on('disconnect', () => {
      this.setState(CallState.Disconnected);
      this.activeCall = null;

      // Reset to idle after brief disconnected state
      setTimeout(() => {
        if (this.currentState === CallState.Disconnected) {
          this.setState(CallState.Idle);
        }
      }, 100);
    });

    call.on('cancel', () => {
      this.setState(CallState.Disconnected);
      this.activeCall = null;

      setTimeout(() => {
        if (this.currentState === CallState.Disconnected) {
          this.setState(CallState.Idle);
        }
      }, 100);
    });

    call.on('reject', () => {
      this.setState(CallState.Failed);
      this.activeCall = null;
    });

    call.on('error', (error: Error) => {
      console.error('[TwilioVoiceService] Call error:', error);
      this.emitError(error);
      this.setState(CallState.Failed);
      this.activeCall = null;
    });
  }

  private setState(state: CallState): void {
    if (this.currentState !== state) {
      this.currentState = state;
      this.eventHandlers.stateChange.forEach((handler) => {
        try {
          handler(state);
        } catch (e) {
          console.error('[TwilioVoiceService] Error in stateChange handler:', e);
        }
      });
    }
  }

  private emitError(error: Error): void {
    this.eventHandlers.error.forEach((handler) => {
      try {
        handler(error);
      } catch (e) {
        console.error('[TwilioVoiceService] Error in error handler:', e);
      }
    });
  }

  private emitTokenWillExpire(): void {
    this.eventHandlers.tokenWillExpire.forEach((handler) => {
      try {
        handler();
      } catch (e) {
        console.error('[TwilioVoiceService] Error in tokenWillExpire handler:', e);
      }
    });
  }

  /**
   * Update device token (used when token is about to expire).
   */
  updateToken(token: string): void {
    if (this.device) {
      this.device.updateToken(token);
    }
  }
}

// Module singleton instance
export const twilioVoiceService = new TwilioVoiceService();
