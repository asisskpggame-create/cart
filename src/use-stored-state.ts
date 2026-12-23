import { useEffect, useState } from 'react';

/** useState that survives a refresh; falls back to memory if storage is blocked */
export function useStoredState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return initial;
      const saved: unknown = JSON.parse(raw);
      // Stored data of another shape would crash the caller
      const sameShape =
        saved !== null &&
        typeof saved === typeof initial &&
        Array.isArray(saved) === Array.isArray(initial);
      return sameShape ? (saved as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // private mode or full storage
    }
  }, [key, value]);
  return [value, setValue] as const;
}
