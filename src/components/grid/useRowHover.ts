import { useRef, useCallback } from 'react';

const HOVER_CLASS = 'hovered-row';

/**
 * Zero-rerender row hover via direct DOM manipulation.
 * Elements sharing the same `data-row-key` attribute are highlighted together,
 * which enables unified hover for parent rows and their expanded content.
 */
export function useRowHover() {
  const hoveredKeyRef = useRef<string | null>(null);

  const onHoverEnter = useCallback((rowKey: string) => {
    if (hoveredKeyRef.current === rowKey) return;

    // Clear previous hover
    if (hoveredKeyRef.current) {
      document.querySelectorAll(`[data-row-key="${CSS.escape(hoveredKeyRef.current)}"]`)
        .forEach(el => el.classList.remove(HOVER_CLASS));
    }

    hoveredKeyRef.current = rowKey;
    document.querySelectorAll(`[data-row-key="${CSS.escape(rowKey)}"]`)
      .forEach(el => el.classList.add(HOVER_CLASS));
  }, []);

  const onHoverLeave = useCallback(() => {
    if (hoveredKeyRef.current) {
      document.querySelectorAll(`[data-row-key="${CSS.escape(hoveredKeyRef.current)}"]`)
        .forEach(el => el.classList.remove(HOVER_CLASS));
      hoveredKeyRef.current = null;
    }
  }, []);

  return { onHoverEnter, onHoverLeave } as const;
}
