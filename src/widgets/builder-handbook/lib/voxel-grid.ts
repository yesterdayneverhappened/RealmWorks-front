import { isAirName, normalizeBlockName } from "@/entities/schematic/lib/block-state";
import type { BlockState, SchematicModel } from "@/entities/schematic/types/schematic";

/** Dense grid of role indexes; `0` is empty and `role + 1` is stored otherwise. */
export class VoxelGrid {
  readonly cells: Uint8Array;

  constructor(
    readonly width: number,
    readonly height: number,
    readonly length: number,
  ) {
    this.cells = new Uint8Array(width * height * length);
  }

  private index(x: number, y: number, z: number) {
    return (y * this.length + z) * this.width + x;
  }

  private inside(x: number, y: number, z: number) {
    return (
      x >= 0 &&
      y >= 0 &&
      z >= 0 &&
      x < this.width &&
      y < this.height &&
      z < this.length
    );
  }

  set(x: number, y: number, z: number, role: number) {
    if (this.inside(x, y, z)) {
      this.cells[this.index(x, y, z)] = role + 1;
    }
  }

  clear(x: number, y: number, z: number) {
    if (this.inside(x, y, z)) {
      this.cells[this.index(x, y, z)] = 0;
    }
  }

  /** Writes one role along the whole depth, for shapes drawn in the front plane. */
  extrude(x: number, y: number, role: number, from = 0, to = this.length) {
    for (let z = from; z < to; z += 1) {
      this.set(x, y, z, role);
    }
  }
}

const AIR: BlockState = { name: "minecraft:air", properties: {} };

/** Crops the grid to its occupied bounds and maps every role to a block. */
export function gridToModel(
  grid: VoxelGrid,
  blocks: readonly string[],
): SchematicModel {
  const { width, height, length, cells } = grid;
  let minX = width;
  let minY = height;
  let minZ = length;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;

  for (let y = 0; y < height; y += 1) {
    for (let z = 0; z < length; z += 1) {
      for (let x = 0; x < width; x += 1) {
        if (cells[(y * length + z) * width + x] !== 0) {
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          minZ = Math.min(minZ, z);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
          maxZ = Math.max(maxZ, z);
        }
      }
    }
  }

  if (maxX < 0) {
    minX = minY = minZ = maxX = maxY = maxZ = 0;
  }

  const palette: BlockState[] = [
    AIR,
    ...blocks.map((block) => ({
      name: normalizeBlockName(block) || AIR.name,
      properties: {},
    })),
  ];
  const air = Uint8Array.from(palette, (state) => (isAirName(state.name) ? 1 : 0));
  const outWidth = maxX - minX + 1;
  const outHeight = maxY - minY + 1;
  const outLength = maxZ - minZ + 1;
  const out = new Uint32Array(outWidth * outHeight * outLength);
  const counts = new Uint32Array(palette.length);
  let totalBlocks = 0;

  for (let y = 0; y < outHeight; y += 1) {
    for (let z = 0; z < outLength; z += 1) {
      for (let x = 0; x < outWidth; x += 1) {
        const value =
          cells[((y + minY) * length + (z + minZ)) * width + (x + minX)];

        out[(y * outLength + z) * outWidth + x] = value;

        if (!air[value]) {
          counts[value] += 1;
          totalBlocks += 1;
        }
      }
    }
  }

  return {
    format: "sponge",
    width: outWidth,
    height: outHeight,
    length: outLength,
    palette,
    blocks: out,
    counts,
    air,
    totalBlocks,
  };
}
