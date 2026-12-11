import type { StoredResourcePack } from "../../types/resource-pack";
import type { BlockState } from "../../types/schematic";
import { type AtlasRect, type BlockModel, BlockModelResolver } from "./block-models";

export interface TextureLibrary {
  canvas: HTMLCanvasElement;
  textureCount: number;
  model(state: BlockState): BlockModel;
}

const TEXTURE_PREFIX = "textures/";
const MAX_TILE = 64;
const MAX_ATLAS = 4096;

function orderPacks(packs: StoredResourcePack[]) {
  return [...packs].sort((left, right) => {
    if (left.kind !== right.kind) {
      return left.kind === "client" ? -1 : 1;
    }

    return left.addedAt - right.addedAt;
  });
}

async function decode(bytes: Uint8Array): Promise<ImageBitmap | null> {
  try {
    return await createImageBitmap(new Blob([bytes as BlobPart], { type: "image/png" }));
  } catch {
    return null;
  }
}

/** Later packs override earlier ones, like the resource pack list in game. */
export async function buildTextureLibrary(
  packs: StoredResourcePack[],
): Promise<TextureLibrary | null> {
  if (packs.length === 0) {
    return null;
  }

  const files = new Map<string, Uint8Array>();

  for (const pack of orderPacks(packs)) {
    for (const [path, bytes] of Object.entries(pack.files)) {
      files.set(path, bytes);
    }
  }

  const textureEntries = [...files].filter(
    ([path]) => path.startsWith(TEXTURE_PREFIX) && path.endsWith(".png"),
  );
  const decoded = await Promise.all(
    textureEntries.map(async ([path, bytes]) => ({
      id: path.slice(TEXTURE_PREFIX.length, -".png".length),
      image: await decode(bytes),
    })),
  );
  const images = decoded.filter(
    (entry): entry is { id: string; image: ImageBitmap } => entry.image !== null,
  );

  if (images.length === 0) {
    return null;
  }

  const slots = images.length + 1;
  const columns = Math.ceil(Math.sqrt(slots));
  const rows = Math.ceil(slots / columns);
  let tile = Math.min(
    MAX_TILE,
    Math.max(16, ...images.map(({ image }) => image.width)),
  );

  while (tile > 4 && columns * tile > MAX_ATLAS) {
    tile /= 2;
  }

  const canvas = document.createElement("canvas");
  canvas.width = columns * tile;
  canvas.height = rows * tile;

  const context = canvas.getContext("2d");

  if (!context) {
    return null;
  }

  context.imageSmoothingEnabled = false;

  const inset = 0.25;
  const rectAt = (slot: number): AtlasRect => {
    const x = (slot % columns) * tile;
    const y = Math.floor(slot / columns) * tile;

    return {
      u0: (x + inset) / canvas.width,
      u1: (x + tile - inset) / canvas.width,
      v0: 1 - (y + inset) / canvas.height,
      v1: 1 - (y + tile - inset) / canvas.height,
    };
  };

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, tile, tile);

  const rects = new Map<string, AtlasRect>();

  images.forEach(({ id, image }, index) => {
    const slot = index + 1;
    const frame = Math.min(image.width, image.height);

    context.drawImage(
      image,
      0,
      0,
      image.width,
      frame,
      (slot % columns) * tile,
      Math.floor(slot / columns) * tile,
      tile,
      tile,
    );
    image.close();
    rects.set(id, rectAt(slot));
  });

  const resolver = new BlockModelResolver(files, rects, rectAt(0));

  return {
    canvas,
    textureCount: images.length,
    model: (state) => resolver.model(state),
  };
}
