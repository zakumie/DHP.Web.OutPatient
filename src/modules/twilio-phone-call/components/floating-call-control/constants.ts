import { CallState } from '../../types';
import styles from './FloatingCallControl.module.scss';

export const POSITION_CLASS_MAP: Record<string, string> = {
  'bottom-right': styles.bottomRight,
  'bottom-left': styles.bottomLeft,
  'top-right': styles.topRight,
  'top-left': styles.topLeft,
  'middle': styles.middle,
};

export const STATUS_CLASS_MAP: Record<CallState, string> = {
  [CallState.Connecting]: styles.statusConnecting,
  [CallState.Ringing]: styles.statusRinging,
  [CallState.Connected]: styles.statusConnected,
  [CallState.Disconnecting]: styles.statusDisconnecting,
  [CallState.Disconnected]: '',
  [CallState.Failed]: styles.statusFailed,
  [CallState.Idle]: '',
};

export const ERROR_AUTO_DISMISS_MS = 5000;
