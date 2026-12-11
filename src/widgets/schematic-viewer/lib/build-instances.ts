import { Color } from "three";
import { blockColor, isTransparentBlock } from "@/entities/schematic/lib/block-colors";
import { type Box, blockShape } from "@/entities/schematic/lib/block-shape";
import { isAirName } from "@/entities/schematic/lib/block-state";
import type { BlockState, SchematicModel } from "@/entities/schematic/types/schematic";

export interface ViewOptions {
  minY: number;
  maxY: number;
  hidden: ReadonlySet<number>;
  overrides: ReadonlyMap<number, string>;
  highlight: ReadonlySet<number> | null;
}

export interface InstanceBatch {
  count: number;
  matrices: Float32Array;
  colors: Float32Array;
  /** Palette index for every instance, used for picking. */
  owners: Int32Array;
}

interface PaletteInfo {
  skip: boolean;
  occluder: boolean;
  transparent: boolean;
  boxes: Box[];
  rgb: [number, number, number];
}

const DIM_TARGET: [number, number, number] = [0.72, 0.7, 0.78];
const DIM_AMOUNT = 0.78;

export function effectiveState(
  model: SchematicModel,
  index: number,
  overrides: ReadonlyMap<number, string>,
): BlockState {
  const original = model.palette[index];
  const replacement = overrides.get(index);

  return replacement
    ? { name: replacement, properties: original.properties }
    : original;
}

function describePalette(model: SchematicModel, view: ViewOptions): PaletteInfo[] {
  const color = new Color();

  return model.palette.map((_, index) => {
    const state = effectiveState(model, index, view.overrides);
    const skip =
      model.air[index] === 1 || isAirName(state.name) || view.hidden.has(index);
    const shape = blockShape(state);
    const transparent = isTransparentBlock(state.name);

    color.set(blockColor(state.name));

    let rgb: [number, number, number] = [color.r, color.g, color.b];

    if (view.highlight !== null && !view.highlight.has(index)) {
      rgb = rgb.map(
        (channel, channelIndex) =>
          channel + (DIM_TARGET[channelIndex] - channel) * DIM_AMOUNT,
      ) as [number, number, number];
    }

    return {
      skip,
      occluder: !skip && shape.full && !transparent,
      transparent,
      boxes: shape.boxes,
      rgb,
    };
  });
}

function jitter(x: number, y: number, z: number) {
  let hash = (x * 73856093) ^ (y * 19349663) ^ (z * 83492791);
  hash = (hash ^ (hash >>> 13)) * 1274126177;
  return 0.94 + ((hash >>> 0) % 1000) / 1000 * 0.1;
}

function createBatch(count: number): InstanceBatch {
  return {
    count: 0,
    matrices: new Float32Array(count * 16),
    colors: new Float32Array(count * 3),
    owners: new Int32Array(count),
  };
}

export function buildInstances(
  model: SchematicModel,
  view: ViewOptions,
): { opaque: InstanceBatch; transparent: InstanceBatch } {
  const { width, height, length, blocks } = model;
  const info = describePalette(model, view);
  const minY = Math.max(0, view.minY);
  const maxY = Math.min(height - 1, view.maxY);
  const halfW = width / 2;
  const halfH = height / 2;
  const halfL = length / 2;
  const layerSize = width * length;

  const occludes = (x: number, y: number, z: number) => {
    if (x < 0 || z < 0 || x >= width || z >= length || y < minY || y > maxY) {
      return false;
    }

    return info[blocks[y * layerSize + z * width + x]].occluder;
  };

  const isVisible = (x: number, y: number, z: number, cell: PaletteInfo) =>
    !cell.occluder ||
    !occludes(x + 1, y, z) ||
    !occludes(x - 1, y, z) ||
    !occludes(x, y + 1, z) ||
    !occludes(x, y - 1, z) ||
    !occludes(x, y, z + 1) ||
    !occludes(x, y, z - 1);

  let opaqueCount = 0;
  let transparentCount = 0;

  for (let y = minY; y <= maxY; y += 1) {
    for (let z = 0; z < length; z += 1) {
      for (let x = 0; x < width; x += 1) {
        const cell = info[blocks[y * layerSize + z * width + x]];

        if (cell.skip || !isVisible(x, y, z, cell)) {
          continue;
        }

        if (cell.transparent) {
          transparentCount += cell.boxes.length;
        } else {
          opaqueCount += cell.boxes.length;
        }
      }
    }
  }

  const opaque = createBatch(opaqueCount);
  const transparent = createBatch(transparentCount);

  for (let y = minY; y <= maxY; y += 1) {
    for (let z = 0; z < length; z += 1) {
      for (let x = 0; x < width; x += 1) {
        const paletteIndex = blocks[y * layerSize + z * width + x];
        const cell = info[paletteIndex];

        if (cell.skip || !isVisible(x, y, z, cell)) {
          continue;
        }

        const batch = cell.transparent ? transparent : opaque;
        const shade = jitter(x, y, z);

        for (const box of cell.boxes) {
          const instance = batch.count;
          const m = instance * 16;
          const c = instance * 3;

          batch.matrices[m] = box[3] - box[0];
          batch.matrices[m + 5] = box[4] - box[1];
          batch.matrices[m + 10] = box[5] - box[2];
          batch.matrices[m + 12] = x + (box[0] + box[3]) / 2 - halfW;
          batch.matrices[m + 13] = y + (box[1] + box[4]) / 2 - halfH;
          batch.matrices[m + 14] = z + (box[2] + box[5]) / 2 - halfL;
          batch.matrices[m + 15] = 1;

          batch.colors[c] = cell.rgb[0] * shade;
          batch.colors[c + 1] = cell.rgb[1] * shade;
          batch.colors[c + 2] = cell.rgb[2] * shade;
          batch.owners[instance] = paletteIndex;
          batch.count += 1;
        }
      }
    }
  }

  return { opaque, transparent };
}
