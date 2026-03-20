import React from 'react';
import { StatusIndicator } from './ConnectingIndicator';
import styles from './FloatingCallControl.module.scss';

interface FloatingCallControlHeaderProps {
  title: string;
  statusText?: string;
  showPulse?: boolean;
}

export const FloatingCallControlHeader: React.FC<FloatingCallControlHeaderProps> = ({
  title,
  statusText = '',
  showPulse = false,
}) => (
  <div className={styles.header}>
    <h3 className={styles.title}>{title}</h3>
    <StatusIndicator statusText={statusText} showPulse={showPulse} />
  </div>
);
