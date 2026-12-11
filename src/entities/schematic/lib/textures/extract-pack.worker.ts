import { unzipSync } from "fflate";

export interface ExtractRequest {
  file: File;
}

export type ExtractResponse =
  | { ok: true; isClient: boolean; files: Record<string, Uint8Array> }
  | { ok: false };

const ASSETS = "assets/minecraft/";
const KEEP =
  /^(blockstates\/[^/]+\.json|models\/block\/.+\.json|textures\/block\/[^/]+\.png)$/;

function relativePath(entry: string) {
  const start = entry.indexOf(ASSETS);
  return start === -1 ? null : entry.slice(start + ASSETS.length);
}

self.onmessage = async (event: MessageEvent<ExtractRequest>) => {
  try {
    let isClient = false;
    const entries = unzipSync(new Uint8Array(await event.data.file.arrayBuffer()), {
      filter: ({ name }) => {
        if (name.startsWith("net/minecraft/") || name === "version.json") {
          isClient = true;
        }

        const relative = relativePath(name);
        return relative !== null && KEEP.test(relative);
      },
    });

    const files: Record<string, Uint8Array> = {};

    for (const [name, bytes] of Object.entries(entries)) {
      const relative = relativePath(name);

      if (relative) {
        files[relative] = bytes;
      }
    }

    const response: ExtractResponse = { ok: true, isClient, files };
    const buffers = new Set(
      Object.values(files).map((bytes) => bytes.buffer as ArrayBuffer),
    );
    self.postMessage(response, { transfer: [...buffers] });
  } catch {
    const response: ExtractResponse = { ok: false };
    self.postMessage(response);
  }
};
