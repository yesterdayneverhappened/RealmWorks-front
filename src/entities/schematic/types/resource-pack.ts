/** `client` is a Minecraft client jar, `pack` is a resource pack layered on top of it. */
export type ResourcePackKind = "client" | "pack";

export interface StoredResourcePack {
  id: string;
  name: string;
  kind: ResourcePackKind;
  addedAt: number;
  textureCount: number;
  /** Paths relative to `assets/minecraft/`, e.g. `textures/block/stone.png`. */
  files: Record<string, Uint8Array>;
}

export type ResourcePackSummary = Omit<StoredResourcePack, "files">;

export type ResourcePackError = "noTextures" | "tooLarge" | "invalid" | "storage";
