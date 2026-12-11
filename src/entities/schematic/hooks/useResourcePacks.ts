"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  extractResourcePack,
  ResourcePackExtractError,
} from "../lib/textures/extract-pack";
import {
  deleteResourcePack,
  loadResourcePacks,
  saveResourcePack,
} from "../lib/textures/pack-storage";
import {
  buildTextureLibrary,
  type TextureLibrary,
} from "../lib/textures/texture-library";
import type {
  ResourcePackError,
  ResourcePackSummary,
  StoredResourcePack,
} from "../types/resource-pack";

export interface PendingResourcePack {
  id: string;
  name: string;
}

export interface ResourcePacksState {
  status: "idle" | "loading" | "ready" | "error";
  packs: ResourcePackSummary[];
  /** Files picked by the user that are still being unpacked. */
  pending: PendingResourcePack[];
  library: TextureLibrary | null;
  busy: boolean;
  error: ResourcePackError | null;
}

const SERVER_STATE: ResourcePacksState = {
  status: "idle",
  packs: [],
  pending: [],
  library: null,
  busy: false,
  error: null,
};

let state = SERVER_STATE;
let stored: StoredResourcePack[] = [];
const listeners = new Set<() => void>();

function update(partial: Partial<ResourcePacksState>) {
  state = { ...state, ...partial };

  for (const listener of listeners) {
    listener();
  }
}

function summaries(packs: StoredResourcePack[]): ResourcePackSummary[] {
  return packs
    .map(({ files: _files, ...summary }) => summary)
    .sort((left, right) =>
      left.kind === right.kind
        ? left.addedAt - right.addedAt
        : left.kind === "client"
          ? -1
          : 1,
    );
}

async function rebuild() {
  update({ library: await buildTextureLibrary(stored), packs: summaries(stored) });
}

async function initialize() {
  if (state.status !== "idle") {
    return;
  }

  update({ status: "loading" });

  try {
    stored = await loadResourcePacks();
    await rebuild();
    update({ status: "ready" });
  } catch {
    update({ status: "error", error: "storage" });
  }
}

function nextPaint() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
  });
}

export async function addResourcePack(file: File) {
  const id = crypto.randomUUID();
  const name = file.name.replace(/\.(jar|zip)$/i, "");

  update({
    busy: true,
    error: null,
    pending: [...state.pending, { id, name }],
  });

  try {
    await nextPaint();
    const pack = await extractResourcePack(file, id);
    await saveResourcePack(pack);
    stored = [...stored, pack];
    await rebuild();
  } catch (error) {
    update({
      error: error instanceof ResourcePackExtractError ? error.code : "storage",
    });
  } finally {
    const pending = state.pending.filter((entry) => entry.id !== id);
    update({ pending, busy: pending.length > 0 });
  }
}

export async function removeResourcePack(id: string) {
  update({ busy: true, error: null });

  try {
    await deleteResourcePack(id);
    stored = stored.filter((pack) => pack.id !== id);
    await rebuild();
  } catch {
    update({ error: "storage" });
  } finally {
    update({ busy: state.pending.length > 0 });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Packs live in IndexedDB and are shared by every viewer on the page. */
export function useResourcePacks(): ResourcePacksState {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  );

  useEffect(() => {
    void initialize();
  }, []);

  return snapshot;
}
