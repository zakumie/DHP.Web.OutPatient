import React from 'react';
import { MuteIcon } from '../../icons/MuteIcon';
import { MuteOffIcon } from '../../icons/MuteOffIcon';
import { DialpadToggleIcon } from '../../icons/DialpadIcon';
import styles from './FloatingCallControl.module.scss';

interface CallControlsProps {
  isConnected: boolean;
  isMuted: boolean;
  isDisconnecting: boolean;
  isDialpadVisible: boolean;
  durationFormatted?: string;
  onToggleMute: () => void;
  onToggleDialpad: () => void;
  onHangUp: () => void;
}

export const CallControls: React.FC<CallControlsProps> = ({
  isConnected,
  isMuted,
  isDisconnecting,
  isDialpadVisible,
  durationFormatted,
  onToggleMute,
  onToggleDialpad,
  onHangUp,
}) => (
  <div className={styles.buttons}>
    {isConnected && (
      <>
        <button
          type="button"
          className={`${styles.button} ${styles.buttonMute} ${isMuted ? styles.buttonMuted : ''}`}
          onClick={onToggleMute}
          title={isMuted ? 'Unmute' : 'Mute'}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <MuteOffIcon /> : <MuteIcon />}
        </button>
        <button
          type="button"
          className={`${styles.button} ${styles.buttonDialpad} ${isDialpadVisible ? styles.active : ''}`}
          onClick={onToggleDialpad}
          title="Toggle dialpad"
          aria-label="Toggle dialpad"
        >
          <DialpadToggleIcon />
        </button>
      </>
    )}
    <div className={styles.divider} />
    {durationFormatted && <span className={styles.duration}>{durationFormatted}</span>}
    <button
      type="button"
      className={`${styles.button} ${styles.buttonHangup}`}
      onClick={onHangUp}
      disabled={isDisconnecting}
      title="End call"
      aria-label="End call"
    >
      End Call
    </button>
  </div>
);
