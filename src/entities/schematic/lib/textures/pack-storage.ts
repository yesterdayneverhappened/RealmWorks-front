import type { StoredResourcePack } from "../../types/resource-pack";

const DB_NAME = "realmworks-resource-packs";
const STORE = "packs";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await openDatabase();

  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(STORE, mode);
      const request = action(transaction.objectStore(STORE));

      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export function loadResourcePacks(): Promise<StoredResourcePack[]> {
  return run("readonly", (store) => store.getAll() as IDBRequest<StoredResourcePack[]>);
}

export async function saveResourcePack(pack: StoredResourcePack): Promise<void> {
  await run("readwrite", (store) => store.put(pack));
}

export async function deleteResourcePack(id: string): Promise<void> {
  await run("readwrite", (store) => store.delete(id));
}
