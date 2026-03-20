import React from 'react';
import styles from './FloatingCallControl.module.scss';

interface StatusIndicatorProps {
  statusText: string;
  showPulse: boolean;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ statusText, showPulse }) => {
  if (!statusText) return null;
  return (
    <div className={styles.statusIndicator}>
      <span className={styles.statusText}>{statusText}</span>
      {showPulse && <div className={styles.pulse} />}
    </div>
  );
};
