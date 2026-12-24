import { useCallback, useSyncExternalStore } from "react";

export interface InventoryItem {
  block: string;
  count: number;
}

const STORAGE_KEY = "realmworks:block-inventory";
const MAX_COUNT = 1_000_000;

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedItems: InventoryItem[] = [];
let memoryItems: InventoryItem[] | null = null;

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

function parse(raw: string | null): InventoryItem[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");

    if (!Array.isArray(value)) return [];

    return value.filter(
      (item): item is InventoryItem =>
        typeof item?.block === "string" &&
        item.block.length > 0 &&
        Number.isInteger(item.count) &&
        item.count > 0,
    );
  } catch {
    return [];
  }
}

/** Snapshots must keep their identity between reads, so parsing is cached by the raw string. */
const getSnapshot = () => {
  if (memoryItems) return memoryItems;

  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    // Unavailable storage behaves like an empty inventory.
  }

  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedItems = parse(raw);
  }
  return cachedItems;
};

const write = (items: InventoryItem[]) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    memoryItems = null;
  } catch {
    memoryItems = items;
  }
  for (const listener of listeners) listener();
};

/** `items` is `null` until hydrated, so the server render never guesses what is stored. */
export function useBlockInventory() {
  const items = useSyncExternalStore<InventoryItem[] | null>(
    subscribe,
    getSnapshot,
    () => null,
  );

  const add = useCallback((block: string, count: number) => {
    const current = getSnapshot();
    const existing = current.find((item) => item.block === block);

    write(
      existing
        ? current.map((item) =>
            item.block === block
              ? { block, count: Math.min(item.count + count, MAX_COUNT) }
              : item,
          )
        : [...current, { block, count: Math.min(count, MAX_COUNT) }],
    );
  }, []);

  const remove = useCallback((block: string) => {
    write(getSnapshot().filter((item) => item.block !== block));
  }, []);

  const clear = useCallback(() => write([]), []);

  return { items, add, remove, clear };
}
