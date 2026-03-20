import { useState, useEffect, useCallback, useMemo } from 'react';

interface UseAnimatedVisibilityOptions {
  /** Whether the element should be visible */
  isVisible: boolean;
  /** Position for transform-origin when not dragged */
  position?: string;
  /** Custom animation origin point */
  animationOrigin?: { x: number; y: number };
  /** Current drag position (null if not dragged) */
  dragPosition?: { x: number; y: number } | null;
  /** Ref to the animated element */
  elementRef?: React.RefObject<HTMLElement>;
  /** Animation names to detect for close animation end */
  closeAnimationNames?: string[];
}

interface UseAnimatedVisibilityReturn {
  /** Whether the element should be rendered in DOM */
  shouldRender: boolean;
  /** Whether the element is in opening state */
  isOpening: boolean;
  /** Whether the element is in closing state */
  isClosing: boolean;
  /** Whether the element is fully visible (opening animation completed) */
  isVisible: boolean;
  /** Handler for animation end event */
  onAnimationEnd: (e: React.AnimationEvent) => void;
  /** Style object with transform-origin */
  animationStyle: React.CSSProperties;
  /** Callback to reset state after close (e.g., reset drag position) */
  onCloseComplete: (() => void) | null;
  /** Set the onCloseComplete callback */
  setOnCloseComplete: (callback: (() => void) | null) => void;
}

const DEFAULT_CLOSE_ANIMATION_NAMES = ['scaleOut', 'fadeOut'];
const DEFAULT_OPEN_ANIMATION_NAMES = ['expandIn'];

const POSITION_ORIGIN_MAP: Record<string, string> = {
  'bottom-right': 'bottom right',
  'bottom-left': 'bottom left',
  'top-right': 'top right',
  'top-left': 'top left',
  'middle': 'center center',
};

/**
 * Hook to manage animated mount/unmount transitions
 * Handles the lifecycle: hidden -> opening -> visible -> closing -> unmounted
 */
export function useAnimatedVisibility({
  isVisible,
  position = 'bottom-right',
  animationOrigin,
  dragPosition,
  elementRef,
  closeAnimationNames = DEFAULT_CLOSE_ANIMATION_NAMES,
}: UseAnimatedVisibilityOptions): UseAnimatedVisibilityReturn {
  const [shouldRender, setShouldRender] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isFullyVisible, setIsFullyVisible] = useState(false);
  const [onCloseComplete, setOnCloseComplete] = useState<(() => void) | null>(null);

  // Handle mount/unmount transitions
  useEffect(() => {
    if (isVisible && !shouldRender) {
      // Opening: mount immediately, then trigger animation
      setShouldRender(true);
      setIsFullyVisible(false);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsOpening(true);
          setIsClosing(false);
        });
      });
    } else if (!isVisible && shouldRender && !isClosing) {
      // Closing: start exit animation
      setIsClosing(true);
      setIsOpening(false);
      setIsFullyVisible(false);
    }
  }, [isVisible, shouldRender, isClosing]);

  // Handle animation end for mounting/unmounting
  const onAnimationEnd = useCallback(
    (e: React.AnimationEvent) => {
      // Check for close animation
      const isCloseAnimation = closeAnimationNames.some((name) =>
        e.animationName.includes(name)
      );

      if (isCloseAnimation) {
        setShouldRender(false);
        setIsClosing(false);
        setIsOpening(false);
        setIsFullyVisible(false);
        onCloseComplete?.();
        return;
      }

      // Check for open animation
      const isOpenAnimation = DEFAULT_OPEN_ANIMATION_NAMES.some((name) =>
        e.animationName.includes(name)
      );

      if (isOpenAnimation && isOpening) {
        // Opening animation completed - transition to fully visible state
        setIsOpening(false);
        setIsFullyVisible(true);
      }
    },
    [closeAnimationNames, onCloseComplete, isOpening]
  );

  // Calculate transform origin based on drag position, animation origin, or default position
  const animationStyle = useMemo((): React.CSSProperties => {
    // When dragged, use center so the animation happens in place
    if (dragPosition) {
      return { transformOrigin: 'center center' };
    }

    // Use custom animation origin if provided
    if (animationOrigin && elementRef?.current) {
      const rect = elementRef.current.getBoundingClientRect();
      const originX = animationOrigin.x - rect.left;
      const originY = animationOrigin.y - rect.top;
      return { transformOrigin: `${originX}px ${originY}px` };
    }

    // Fall back to position-based origin
    if (animationOrigin) {
      return { transformOrigin: POSITION_ORIGIN_MAP[position] || 'bottom right' };
    }

    return {};
  }, [animationOrigin, position, dragPosition, elementRef]);

  return {
    shouldRender,
    isOpening,
    isClosing,
    isVisible: isFullyVisible,
    onAnimationEnd,
    animationStyle,
    onCloseComplete,
    setOnCloseComplete,
  };
}
