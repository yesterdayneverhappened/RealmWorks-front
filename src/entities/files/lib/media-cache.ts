const STORAGE_KEY = "realmworks.media";

interface MediaRecord {
  failed?: true;
  width?: number;
  height?: number;
}

const memory = new Map<string, MediaRecord>();
let loaded = false;

function load() {
  if (loaded || typeof window === "undefined") {
    return;
  }

  loaded = true;

  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return;
    }

    const parsed = JSON.parse(raw) as Record<string, MediaRecord>;

    for (const [path, value] of Object.entries(parsed)) {
      memory.set(path, value);
    }
  } catch {
    // Ignore a broken or private session store.
  }
}

function persist() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(Object.fromEntries(memory)),
    );
  } catch {
    // The page still keeps the result in memory.
  }
}

export function mediaPath(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }

  try {
    return new URL(url).pathname;
  } catch {
    return url.split("?")[0] || url;
  }
}

export function readMedia(path: string): MediaRecord | undefined {
  load();

  return memory.get(path);
}

export function writeMedia(path: string, value: MediaRecord) {
  load();

  if (value.failed && memory.get(path)?.width) {
    return;
  }

  const next: MediaRecord = { ...memory.get(path), ...value };

  if (value.failed) {
    delete next.width;
    delete next.height;
  }

  if (value.width) {
    delete next.failed;
  }

  memory.set(path, next);
  persist();
}
