import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "realmworks:viewer-controls-hint";
const HIDDEN = "hidden";

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

const readOpen = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== HIDDEN;
  } catch {
    return true;
  }
};

const writeOpen = (open: boolean) => {
  try {
    if (open) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, HIDDEN);
  } catch {
    // Storage can be unavailable (private mode); the choice then lasts for this page only.
  }
  for (const listener of listeners) listener();
};

let fallbackOpen: boolean | null = null;

const getSnapshot = () => fallbackOpen ?? readOpen();

/** `null` until hydrated, so the server render never guesses the stored choice. */
export const useControlsHint = () => {
  const open = useSyncExternalStore<boolean | null>(
    subscribe,
    getSnapshot,
    () => null,
  );

  const setOpen = useCallback((next: boolean) => {
    fallbackOpen = next;
    writeOpen(next);
    fallbackOpen = readOpen() === next ? null : next;
  }, []);

  return [open, setOpen] as const;
};
