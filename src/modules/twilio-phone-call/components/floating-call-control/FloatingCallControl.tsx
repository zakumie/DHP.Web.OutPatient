import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import CloseIcon from '@mui/icons-material/Close';
import { CallState, ControlPosition } from '../../types';
import {
  selectCallInfo,
  selectIsCallActive,
  selectError,
  selectIsDialpadVisible,
} from '../../store/twilioPhoneCallSelectors';
import { setError, toggleDialpad, setDialpadVisible } from '../../store/twilioPhoneCallSlice';
import { twilioVoiceService } from '../../services/twilioVoiceService';
import { playDTMFTone } from '../../utils/playDTMFTone';
import { useAnimatedVisibility } from '../../hooks/useAnimatedVisibility';
import { useDraggable } from '../../hooks/useDraggable';
import { FloatingCallControlHeader } from './FloatingCallControlHeader';
import { CallControls } from './CallControls';
import { Dialpad } from './Dialpad';
import { getStatusText } from './getStatusText';
import {
  POSITION_CLASS_MAP,
  ERROR_AUTO_DISMISS_MS,
} from './constants';
import styles from './FloatingCallControl.module.scss';

interface FloatingCallControlProps {
  onHangUp: () => void;
  onToggleMute: () => void;
  position?: ControlPosition;
  animationOrigin?: { x: number; y: number };
}

export const FloatingCallControl: React.FC<FloatingCallControlProps> = ({
  onHangUp,
  onToggleMute,
  position = 'bottom-right',
  animationOrigin,
}) => {
  const dispatch = useDispatch();
  const isCallActive = useSelector(selectIsCallActive);
  const errorFromStore = useSelector(selectError);
  const isDialpadVisible = useSelector(selectIsDialpadVisible);
  const { displayNumber, callState, durationFormatted, isMuted, error } =
    useSelector(selectCallInfo);

  const [showError, setShowError] = useState(false);
  const [isDialpadAnimating, setIsDialpadAnimating] = useState(false);

  const { isDragging, dragPosition, dragRef, onMouseDown, resetPosition } = useDraggable({
    handleSelector: `.${styles.header}`,
  });

  const shouldBeVisible = isCallActive || (showError && !!errorFromStore && !isCallActive);

  const {
    shouldRender,
    isOpening,
    isClosing,
    isVisible: isFullyVisible,
    onAnimationEnd,
    animationStyle,
    setOnCloseComplete,
  } = useAnimatedVisibility({
    isVisible: shouldBeVisible,
    position,
    animationOrigin,
    dragPosition,
    elementRef: dragRef,
  });

  useEffect(() => {
    setOnCloseComplete(() => resetPosition);
  }, [setOnCloseComplete, resetPosition]);

  useEffect(() => {
    if (errorFromStore) {
      setShowError(true);
      const timer = setTimeout(() => {
        setShowError(false);
        dispatch(setError(null));
      }, ERROR_AUTO_DISMISS_MS);
      return () => clearTimeout(timer);
    }
  }, [errorFromStore, dispatch]);

  // Close dialpad when call ends
  useEffect(() => {
    if (!isCallActive && isDialpadVisible) {
      dispatch(setDialpadVisible(false));
    }
  }, [isCallActive, isDialpadVisible, dispatch]);

  const handleDismissError = () => {
    setShowError(false);
    dispatch(setError(null));
  };

  const handleToggleDialpad = () => {
    if (isDialpadVisible) {
      // Closing: keep corners flat until animation ends
      setIsDialpadAnimating(true);
    }
    dispatch(toggleDialpad());
  };

  const handleDialpadTransitionEnd = () => {
    // Animation complete, now safe to round corners
    setIsDialpadAnimating(false);
  };

  const handleDialpadDigitPress = (digit: string) => {
    try {
      // Play audio feedback
      playDTMFTone(digit);
      
      // Send digit to Twilio
      const success = twilioVoiceService.sendDigits(digit);
      
      if (!success) {
        console.warn('[FloatingCallControl] Failed to send digit:', digit);
      }
    } catch (error) {
      console.error('[FloatingCallControl] Error handling digit press:', error);
    }
  };

  const getPanelStyle = (): React.CSSProperties => {
    if (dragPosition) {
      return {
        ...animationStyle,
        left: dragPosition.x,
        top: dragPosition.y,
        right: 'auto',
        bottom: 'auto',
      };
    }
    return animationStyle;
  };

  const getAnimationClass = (): string => {
    if (isDragging) return '';
    if (isClosing) return styles.closing;
    if (dragPosition) return '';
    if (isFullyVisible) return styles.visible;
    if (isOpening) return styles.opening;
    return styles.hidden;
  };

  const buildPanelClassName = (isErrorPanel = false): string => {
    const positionClass = dragPosition ? '' : (POSITION_CLASS_MAP[position] ?? styles.bottomRight);
    return [
      styles.floatingCallControl,
      positionClass,
      isErrorPanel ? styles.errorPanel : '',
      isDragging ? styles.dragging : '',
      dragPosition ? styles.dragged : '',
      getAnimationClass(),
    ]
      .filter(Boolean)
      .join(' ');
  };

  if (!shouldRender) {
    return null;
  }

  if (showError && errorFromStore && !isCallActive) {
    return (
      <div
        ref={dragRef}
        className={buildPanelClassName(true)}
        style={getPanelStyle()}
        onMouseDown={onMouseDown}
        onAnimationEnd={onAnimationEnd}
      >
        <FloatingCallControlHeader title="Call Error" />
        <div className={styles.content}>
          <div className={styles.info}>
            <span className={`${styles.status} ${styles.statusFailed}`}>{errorFromStore}</span>
          </div>
          <div className={styles.buttons}>
            <button
              type="button"
              className={`${styles.button} ${styles.buttonDismiss}`}
              onClick={handleDismissError}
              title="Dismiss"
              aria-label="Dismiss error"
            >
              <CloseIcon />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isCallActive && !isClosing) {
    return null;
  }

  const isConnecting = callState === CallState.Connecting || callState === CallState.Ringing;
  const isConnected = callState === CallState.Connected;
  const statusText = !isConnected ? getStatusText(callState, durationFormatted, error) : '';

  return (
    <div
      ref={dragRef}
      className={buildPanelClassName()}
      style={getPanelStyle()}
      onMouseDown={onMouseDown}
      onAnimationEnd={onAnimationEnd}
    >
      <FloatingCallControlHeader
        title="Audio Call"
        statusText={statusText}
        showPulse={isConnecting}
      />

      <div className={`${styles.content} ${isDialpadVisible || isDialpadAnimating ? styles.dialpadOpen : ''}`}>
        <div className={styles.mainRow}>
          <span className={styles.number}>{displayNumber}</span>

          <div className={styles.controls}>
            <CallControls
              isConnected={isConnected}
              isMuted={isMuted}
              isDisconnecting={callState === CallState.Disconnecting}
              isDialpadVisible={isDialpadVisible}
              durationFormatted={durationFormatted}
              onToggleMute={onToggleMute}
              onToggleDialpad={handleToggleDialpad}
              onHangUp={onHangUp}
            />
          </div>
        </div>
      </div>

      {isConnected && (
        <Dialpad
          onDigitPress={handleDialpadDigitPress}
          disabled={false}
          isVisible={isDialpadVisible}
          onTransitionEnd={handleDialpadTransitionEnd}
        />
      )}
    </div>
  );
};
