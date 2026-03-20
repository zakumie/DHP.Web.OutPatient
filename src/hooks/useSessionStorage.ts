import { useCallback, useState } from "react";

const defaultFormatter = <T,>(val: T) => {
    if(val === null || val === undefined) return '';
    else if(typeof val === 'string') return val;
    else if(val instanceof Date && !isNaN((val as Date).getTime())) return val.toISOString();
    
    return JSON.stringify(val);
}
    

export function useSessionStorage<T>(
  key: string,
  defaultValue: T,
  formatter?: (val: T) => string
): [T, (val: T) => T];

export function useSessionStorage<T>(
  key: string,
  getter: (s: string | null) => T,
  formatter?: (val: T) => string
): [T, (val: T) => T];

export function useSessionStorage<T>(
  key: string,
  second: ((s: string | null) => T) | T,
  formatter: (val: T) => string = defaultFormatter,
): [T, (val: T) => T] {
  const isGetter = typeof second === 'function';

  const getItem = () => {
    const raw = sessionStorage.getItem(key);

    if(isGetter) {
        return (second as (s: string|null) => T)(raw);
    }

    if(raw !== null) {
        try {
            return JSON.parse(raw);
        } catch {
            return second as T;
        }
    }

    return second as T;
  };

  const [value, setValue] = useState<T>(getItem);

  const setItem = useCallback((val: T) => {
    try {
        sessionStorage.setItem(key, formatter(val));
    } catch (err) {
        console.error(`Error setting session storage for key "${key}":`, err);
    }

    setValue(val);
    return val;
  }, [key, formatter]);

  return [value, setItem];
}
