import { useState, useCallback, useRef, useEffect } from 'react';

interface Position {
  x: number;
  y: number;
}

interface UseDraggableOptions {
  /** CSS selector or class name for the drag handle area */
  handleSelector: string;
  /** Whether dragging is enabled */
  enabled?: boolean;
  /** Callback when drag ends */
  onDragEnd?: (position: Position) => void;
}

interface UseDraggableReturn {
  /** Whether currently dragging */
  isDragging: boolean;
  /** Current drag position (null if never dragged) */
  dragPosition: Position | null;
  /** Ref to attach to the draggable element */
  dragRef: React.RefObject<HTMLDivElement>;
  /** Mouse down handler to attach to the draggable element */
  onMouseDown: (e: React.MouseEvent) => void;
  /** Reset drag position to initial state */
  resetPosition: () => void;
}

/**
 * Hook to make an element draggable within the viewport
 */
export function useDraggable({
  handleSelector,
  enabled = true,
  onDragEnd,
}: UseDraggableOptions): UseDraggableReturn {
  const [isDragging, setIsDragging] = useState(false);
  const [dragPosition, setDragPosition] = useState<Position | null>(null);
  const dragOffset = useRef<Position>({ x: 0, y: 0 });
  const dragRef = useRef<HTMLDivElement>(null);

  const resetPosition = useCallback(() => {
    setDragPosition(null);
  }, []);

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!enabled) return;

      // Only start drag from the handle area
      const target = e.target as HTMLElement;
      if (!target.closest(handleSelector)) {
        return;
      }

      e.preventDefault();
      setIsDragging(true);

      const element = dragRef.current;
      if (element) {
        const rect = element.getBoundingClientRect();
        dragOffset.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        };
      }
    },
    [enabled, handleSelector]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;

      const element = dragRef.current;
      if (!element) return;

      const newX = e.clientX - dragOffset.current.x;
      const newY = e.clientY - dragOffset.current.y;

      // Keep element within viewport bounds
      const rect = element.getBoundingClientRect();
      const maxX = window.innerWidth - rect.width;
      const maxY = window.innerHeight - rect.height;

      setDragPosition({
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY)),
      });
    },
    [isDragging]
  );

  const handleMouseUp = useCallback(() => {
    if (isDragging) {
      setIsDragging(false);
      if (dragPosition && onDragEnd) {
        onDragEnd(dragPosition);
      }
    }
  }, [isDragging, dragPosition, onDragEnd]);

  // Add/remove global mouse event listeners for dragging
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  return {
    isDragging,
    dragPosition,
    dragRef,
    onMouseDown,
    resetPosition,
  };
}
