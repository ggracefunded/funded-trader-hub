import { useCallback, useEffect, useRef, useState } from "react";

export const STORAGE_PREFIX = "ggfunded.";

/**
 * State that is remembered in this browser. It starts from `initial` so the server and the first
 * browser render match, then loads the saved value. `revive` lets a caller merge old saved data
 * with new defaults.
 */
export function usePersistentState<T>(key: string, initial: T, revive?: (saved: unknown) => T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const reviveRef = useRef(revive);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
      if (raw !== null) {
        const parsed: unknown = JSON.parse(raw);
        setValue(reviveRef.current ? reviveRef.current(parsed) : (parsed as T));
      }
    } catch {
      // Unreadable saved data: keep the defaults.
    }
    setReady(true);
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch {
      // Storage full or blocked: the value still works for this visit.
    }
  }, [key, ready, value]);

  const reset = useCallback(() => setValue(initial), [initial]);
  return [value, setValue, ready, reset] as const;
}

/** Forget everything this site saved in the browser. */
export function clearSavedData() {
  const keys: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith(STORAGE_PREFIX)) keys.push(k);
  }
  keys.forEach((k) => window.localStorage.removeItem(k));
}
