export interface BlockState {
  /** Namespaced id, e.g. `minecraft:oak_stairs`. */
  name: string;
  properties: Record<string, string>;
}

export type SchematicFormat = "litematic" | "sponge" | "legacy";

export interface SchematicModel {
  format: SchematicFormat;
  width: number;
  height: number;
  length: number;
  palette: BlockState[];
  /** Palette index per cell, addressed as `(y * length + z) * width + x`. */
  blocks: Uint32Array;
  /** Non-air block count per palette index. */
  counts: Uint32Array;
  /** Palette indexes that are air and never rendered. */
  air: Uint8Array;
  totalBlocks: number;
}

export interface SchematicFile {
  model: SchematicModel;
  /** Original file bytes, kept for downloads and exports. */
  bytes: ArrayBuffer;
  /** Original file extension without the dot. */
  extension: string;
}
