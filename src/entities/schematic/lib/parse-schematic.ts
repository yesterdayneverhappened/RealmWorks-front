import type {
  BlockState,
  SchematicFormat,
  SchematicModel,
} from "../types/schematic";
import {
  blockStateKey,
  isAirName,
  normalizeBlockName,
  parseBlockStateString,
} from "./block-state";
import { legacyBlock } from "./legacy-blocks";
import {
  isCompound,
  type NbtCompound,
  NbtLongArray,
  type NbtValue,
  numberOf,
  readNbt,
} from "./nbt";

const MAX_VOLUME = 64_000_000;

class PaletteBuilder {
  readonly states: BlockState[] = [];
  private readonly indexByKey = new Map<string, number>();

  constructor() {
    this.add({ name: "minecraft:air", properties: {} });
  }

  add(state: BlockState): number {
    const key = blockStateKey(state);
    const existing = this.indexByKey.get(key);

    if (existing !== undefined) {
      return existing;
    }

    const index = this.states.length;
    this.states.push(state);
    this.indexByKey.set(key, index);
    return index;
  }
}

function assertVolume(width: number, height: number, length: number) {
  if (width <= 0 || height <= 0 || length <= 0) {
    throw new Error("Schematic is empty");
  }

  if (width * height * length > MAX_VOLUME) {
    throw new Error("Schematic is too large to preview");
  }
}

function finish(
  format: SchematicFormat,
  width: number,
  height: number,
  length: number,
  palette: BlockState[],
  blocks: Uint32Array,
): SchematicModel {
  const counts = new Uint32Array(palette.length);
  const air = new Uint8Array(palette.length);

  palette.forEach((state, index) => {
    air[index] = isAirName(state.name) ? 1 : 0;
  });

  let totalBlocks = 0;

  for (let index = 0; index < blocks.length; index += 1) {
    const paletteIndex = blocks[index];

    if (!air[paletteIndex]) {
      counts[paletteIndex] += 1;
      totalBlocks += 1;
    }
  }

  return {
    format,
    width,
    height,
    length,
    palette,
    blocks,
    counts,
    air,
    totalBlocks,
  };
}

function readBits(words: Uint32Array, long: number, offset: number, count: number) {
  const hi = words[long * 2];
  const lo = words[long * 2 + 1];
  const mask = count >= 32 ? 0xffffffff : (1 << count) - 1;

  if (offset >= 32) {
    return (hi >>> (offset - 32)) & mask;
  }

  if (offset + count <= 32) {
    return (lo >>> offset) & mask;
  }

  return ((lo >>> offset) | (hi << (32 - offset))) & mask;
}

export function unpackLitematic(
  states: NbtLongArray,
  volume: number,
  paletteSize: number,
): Uint32Array {
  const bits = Math.max(2, Math.ceil(Math.log2(paletteSize)));
  const result = new Uint32Array(volume);
  const { words } = states;

  for (let index = 0; index < volume; index += 1) {
    const startBit = index * bits;
    const startLong = Math.floor(startBit / 64);
    const offset = startBit - startLong * 64;

    if (offset + bits <= 64) {
      result[index] = readBits(words, startLong, offset, bits);
      continue;
    }

    const lowCount = 64 - offset;
    const low = readBits(words, startLong, offset, lowCount);
    const high = readBits(words, startLong + 1, 0, bits - lowCount);
    result[index] = (low | (high << lowCount)) >>> 0;
  }

  return result;
}

function litematicState(value: NbtValue): BlockState {
  if (!isCompound(value)) {
    return { name: "minecraft:air", properties: {} };
  }

  const properties: Record<string, string> = {};

  if (isCompound(value.Properties)) {
    for (const [key, propertyValue] of Object.entries(value.Properties)) {
      properties[key] = String(propertyValue);
    }
  }

  return {
    name: normalizeBlockName(String(value.Name ?? "minecraft:air")),
    properties,
  };
}

function vector(value: NbtValue | undefined) {
  const source = isCompound(value) ? value : {};

  return {
    x: numberOf(source.x),
    y: numberOf(source.y),
    z: numberOf(source.z),
  };
}

function parseLitematic(root: NbtCompound): SchematicModel {
  const regions = isCompound(root.Regions) ? root.Regions : {};
  const parsed = Object.values(regions)
    .filter(isCompound)
    .map((region) => {
      const position = vector(region.Position);
      const size = vector(region.Size);
      const min = {
        x: position.x + (size.x < 0 ? size.x + 1 : 0),
        y: position.y + (size.y < 0 ? size.y + 1 : 0),
        z: position.z + (size.z < 0 ? size.z + 1 : 0),
      };

      return {
        region,
        min,
        size: {
          x: Math.abs(size.x),
          y: Math.abs(size.y),
          z: Math.abs(size.z),
        },
      };
    })
    .filter(({ size }) => size.x > 0 && size.y > 0 && size.z > 0);

  if (parsed.length === 0) {
    throw new Error("Schematic has no regions");
  }

  const origin = {
    x: Math.min(...parsed.map(({ min }) => min.x)),
    y: Math.min(...parsed.map(({ min }) => min.y)),
    z: Math.min(...parsed.map(({ min }) => min.z)),
  };
  const width =
    Math.max(...parsed.map(({ min, size }) => min.x + size.x)) - origin.x;
  const height =
    Math.max(...parsed.map(({ min, size }) => min.y + size.y)) - origin.y;
  const length =
    Math.max(...parsed.map(({ min, size }) => min.z + size.z)) - origin.z;

  assertVolume(width, height, length);

  const palette = new PaletteBuilder();
  const blocks = new Uint32Array(width * height * length);

  for (const { region, min, size } of parsed) {
    const localPalette = Array.isArray(region.BlockStatePalette)
      ? region.BlockStatePalette.map((entry) =>
          palette.add(litematicState(entry)),
        )
      : [];

    if (!(region.BlockStates instanceof NbtLongArray) || localPalette.length === 0) {
      continue;
    }

    const volume = size.x * size.y * size.z;
    const local = unpackLitematic(
      region.BlockStates,
      volume,
      localPalette.length,
    );
    const dx = min.x - origin.x;
    const dy = min.y - origin.y;
    const dz = min.z - origin.z;

    for (let y = 0; y < size.y; y += 1) {
      for (let z = 0; z < size.z; z += 1) {
        for (let x = 0; x < size.x; x += 1) {
          const localIndex = (y * size.z + z) * size.x + x;
          const paletteIndex = localPalette[local[localIndex]] ?? 0;

          if (paletteIndex === 0) {
            continue;
          }

          blocks[((y + dy) * length + (z + dz)) * width + (x + dx)] =
            paletteIndex;
        }
      }
    }
  }

  return finish("litematic", width, height, length, palette.states, blocks);
}

export function readVarints(data: Int8Array, volume: number): Uint32Array {
  const result = new Uint32Array(volume);
  let offset = 0;

  for (let index = 0; index < volume && offset < data.length; index += 1) {
    let value = 0;
    let shift = 0;
    let byte = 0;

    do {
      byte = data[offset] & 0xff;
      offset += 1;
      value |= (byte & 0x7f) << shift;
      shift += 7;
    } while (byte & 0x80 && offset < data.length);

    result[index] = value >>> 0;
  }

  return result;
}

function parseSponge(root: NbtCompound): SchematicModel {
  const schematic = isCompound(root.Schematic) ? root.Schematic : root;
  const width = numberOf(schematic.Width) & 0xffff;
  const height = numberOf(schematic.Height) & 0xffff;
  const length = numberOf(schematic.Length) & 0xffff;

  assertVolume(width, height, length);

  const container = isCompound(schematic.Blocks) ? schematic.Blocks : schematic;
  const paletteSource = isCompound(container.Palette) ? container.Palette : {};
  const data = container.Data ?? container.BlockData;

  if (!(data instanceof Int8Array)) {
    throw new Error("Schematic has no block data");
  }

  const palette = new PaletteBuilder();
  const mapping: number[] = [];

  for (const [key, value] of Object.entries(paletteSource)) {
    mapping[numberOf(value)] = palette.add(parseBlockStateString(key));
  }

  const volume = width * height * length;
  const raw = readVarints(data, volume);
  const blocks = new Uint32Array(volume);

  for (let index = 0; index < volume; index += 1) {
    blocks[index] = mapping[raw[index]] ?? 0;
  }

  return finish("sponge", width, height, length, palette.states, blocks);
}

function parseLegacy(root: NbtCompound): SchematicModel {
  const width = numberOf(root.Width) & 0xffff;
  const height = numberOf(root.Height) & 0xffff;
  const length = numberOf(root.Length) & 0xffff;

  assertVolume(width, height, length);

  const ids = root.Blocks;
  const metadata = root.Data;

  if (!(ids instanceof Int8Array)) {
    throw new Error("Schematic has no block data");
  }

  const add = root.AddBlocks instanceof Int8Array ? root.AddBlocks : null;
  const palette = new PaletteBuilder();
  const cache = new Map<number, number>();
  const volume = width * height * length;
  const blocks = new Uint32Array(volume);

  for (let index = 0; index < volume; index += 1) {
    let id = ids[index] & 0xff;

    if (add) {
      const nibble = add[index >> 1] & 0xff;
      id |= (index & 1 ? nibble & 0x0f : nibble >> 4) << 8;
    }

    const data = metadata instanceof Int8Array ? metadata[index] & 0x0f : 0;
    const key = id * 16 + data;
    let paletteIndex = cache.get(key);

    if (paletteIndex === undefined) {
      paletteIndex = palette.add(legacyBlock(id, data));
      cache.set(key, paletteIndex);
    }

    blocks[index] = paletteIndex;
  }

  return finish("legacy", width, height, length, palette.states, blocks);
}

export async function parseSchematic(
  buffer: ArrayBuffer,
): Promise<SchematicModel> {
  const root = await readNbt(buffer);

  if (isCompound(root.Regions)) {
    return parseLitematic(root);
  }

  const schematic = isCompound(root.Schematic) ? root.Schematic : root;

  if (
    isCompound(schematic.Palette) ||
    isCompound(schematic.Blocks) ||
    schematic.BlockData instanceof Int8Array
  ) {
    return parseSponge(root);
  }

  if (root.Blocks instanceof Int8Array) {
    return parseLegacy(root);
  }

  throw new Error("Unsupported schematic format");
}
