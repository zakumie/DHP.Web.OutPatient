import React from 'react';
import styles from './FloatingCallControl.module.scss';

interface DialpadProps {
  onDigitPress: (digit: string) => void;
  disabled?: boolean;
  isVisible: boolean;
  onTransitionEnd?: () => void;
}

const DIALPAD_BUTTONS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['*', '0', '#'],
];

export const Dialpad: React.FC<DialpadProps> = ({
  onDigitPress,
  disabled = false,
  isVisible,
  onTransitionEnd,
}) => {
  const handleButtonClick = (digit: string) => {
    if (!disabled) {
      onDigitPress(digit);
    }
  };

  const handleTransitionEnd = (e: React.TransitionEvent) => {
    // Only trigger for grid-template-rows transition on the wrapper itself
    if (e.propertyName === 'grid-template-rows' && onTransitionEnd) {
      onTransitionEnd();
    }
  };

  const wrapperClassName = `${styles.dialpadWrapper} ${isVisible ? styles.dialpadOpen : ''}`;

  return (
    <div className={wrapperClassName} onTransitionEnd={handleTransitionEnd}>
      <div className={styles.dialpadContainer}>
        <div className={styles.dialpadInner}>
          <div className={styles.dialpadGrid}>
            {DIALPAD_BUTTONS.flat().map((digit) => (
              <button
                key={digit}
                type="button"
                className={styles.dialpadButton}
                onClick={() => handleButtonClick(digit)}
                disabled={disabled}
                aria-label={`Dial ${digit}`}
              >
                {digit}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
