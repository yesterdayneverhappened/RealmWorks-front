import type { StoredResourcePack } from "../../types/resource-pack";
import type { ExtractRequest, ExtractResponse } from "./extract-pack.worker";

const MAX_FILE_SIZE = 400 * 1024 * 1024;

export class ResourcePackExtractError extends Error {
  constructor(readonly code: "noTextures" | "tooLarge" | "invalid") {
    super(code);
  }
}

/** Unzipping runs in a worker so a large jar never blocks the page. */
function unzipInWorker(file: File): Promise<ExtractResponse> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL("./extract-pack.worker.ts", import.meta.url), {
      type: "module",
    });

    worker.onmessage = (event: MessageEvent<ExtractResponse>) => {
      worker.terminate();
      resolve(event.data);
    };
    worker.onerror = () => {
      worker.terminate();
      resolve({ ok: false });
    };

    const request: ExtractRequest = { file };
    worker.postMessage(request);
  });
}

/** Reads only block models, block states and block textures; nothing leaves the browser. */
export async function extractResourcePack(
  file: File,
  id: string = crypto.randomUUID(),
): Promise<StoredResourcePack> {
  if (file.size > MAX_FILE_SIZE) {
    throw new ResourcePackExtractError("tooLarge");
  }

  const result = await unzipInWorker(file);

  if (!result.ok) {
    throw new ResourcePackExtractError("invalid");
  }

  const textureCount = Object.keys(result.files).filter((path) =>
    path.startsWith("textures/"),
  ).length;

  if (textureCount === 0) {
    throw new ResourcePackExtractError("noTextures");
  }

  return {
    id,
    name: file.name.replace(/\.(jar|zip)$/i, ""),
    kind: result.isClient ? "client" : "pack",
    addedAt: Date.now(),
    textureCount,
    files: result.files,
  };
}
