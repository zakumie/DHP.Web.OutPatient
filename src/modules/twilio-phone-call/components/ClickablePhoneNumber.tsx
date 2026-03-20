import React, { useCallback } from 'react';
import type { ClickablePhoneNumberProps } from '../types';
import { formatPhoneNumber, toDisplayFormat } from '../utils/phoneFormatter';
import { useTwilioPhoneCallContext } from './TwilioPhoneCallProvider';
import PhoneIcon from '@mui/icons-material/Phone';
import { SecondaryButton } from 'components/buttons/SecondaryButton';
import styles from './ClickablePhoneNumber.module.scss';

export const ClickablePhoneNumber: React.FC<ClickablePhoneNumberProps> = ({
  phoneNumber,
  extension,
  metadata,
  displayFormat = 'national',
  variant = 'default',
  disabled = false,
  className,
  children,
  showIcon,
}) => {
  const { makeCall, isCallActive } = useTwilioPhoneCallContext();

  // Format the phone number for display
  const formatted = formatPhoneNumber(phoneNumber);
  const displayText = toDisplayFormat(phoneNumber, displayFormat);
  // Add extension to display text if present
  const displayTextWithExtension = extension ? `${displayText} ext. ${extension}` : displayText;

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (disabled || isCallActive || !formatted) {
        return;
      }

      makeCall(phoneNumber, metadata);
    },
    [disabled, isCallActive, formatted, makeCall, phoneNumber, metadata]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!disabled && !isCallActive && formatted) {
          makeCall(phoneNumber, metadata);
        }
      }
    },
    [disabled, isCallActive, formatted, makeCall, phoneNumber, metadata]
  );

  const isDisabled = disabled || isCallActive || !formatted;
  const shouldShowIcon = showIcon ?? (variant !== 'link');

  if (variant === 'secondary-button') {
    return (
      <SecondaryButton
        disabled={isDisabled}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        title={isCallActive ? 'Call in progress' : `Call ${displayTextWithExtension}`}
        aria-label={`Call ${displayTextWithExtension}`}
        className={className}
      >
        <div className="d-flex align-items-center" style={{ gap: "4px" }}>
          {shouldShowIcon && <PhoneIcon sx={{ width: "14px", height: "14px" }} />}
          <span style={{ fontWeight: "bold" }}>{children ?? displayTextWithExtension}</span>
        </div>
      </SecondaryButton>
    );
  }

  // Build class names based on variant
  const getClassNames = () => {
    const baseClasses = [
      styles.clickablePhoneNumber,
      styles[variant] || '',
      isDisabled ? styles.disabled : '',
      className ?? ''
    ];
    return baseClasses.filter(Boolean).join(' ');
  };

  return (
    <button
      type="button"
      className={getClassNames()}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={isDisabled}
      title={isCallActive ? 'Call in progress' : `Call ${displayTextWithExtension}`}
      aria-label={`Call ${displayTextWithExtension}`}
    >
      {shouldShowIcon && <PhoneIcon className={styles.icon} sx={{ width: "14px", height: "14px" }} />}
      <span className={styles.text}>
        {children ?? displayTextWithExtension}
      </span>
    </button>
  );
};
