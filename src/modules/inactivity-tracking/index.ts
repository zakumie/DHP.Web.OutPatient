import { useEffect, useRef } from "react";
import { idleLogout } from "helpers/LoginHelper";

export function useInactivityTracking() {
  const timeoutRef = useRef<number>();
  useEffect(() => {
    const unsubscribe = idleLogout(() => {
      return timeoutRef.current;
    }, (timeoutId) => {
      timeoutRef.current = timeoutId;
    });

    return () => {
      unsubscribe();
    };
  }, []);
}
