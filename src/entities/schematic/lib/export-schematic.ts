import type { BlockState, SchematicModel } from "../types/schematic";
import {
  blockStateKey,
  isAirName,
  parseBlockStateString,
  shortBlockName,
} from "./block-state";
import {
  type NbtCompoundTag,
  type NbtDocument,
  type NbtTag,
  readNbtDocument,
  TAG,
  writeNbtDocument,
} from "./nbt";
import { readVarints, unpackLitematic } from "./parse-schematic";

export interface SchematicEdits {
  /** Original block name → replacement block name. */
  replacements: ReadonlyMap<string, string>;
  /** Block names exported as air. */
  removed: ReadonlySet<string>;
}

export interface ExportedSchematic {
  blob: Blob;
  extension: string;
}

const AIR: BlockState = { name: "minecraft:air", properties: {} };
const LEGACY_EXPORT_DATA_VERSION = 3700;

const SHAPE_KINDS: [string, RegExp][] = [
  ["stairs", /_stairs$/],
  ["slab", /_slab$/],
  ["fence_gate", /_fence_gate$/],
  ["fence", /_fence$/],
  ["wall", /_wall$/],
  ["trapdoor", /_trapdoor$/],
  ["door", /_door$/],
  ["pane", /(_pane$|^iron_bars$)/],
  ["button", /_button$/],
  ["pressure_plate", /_pressure_plate$/],
  ["wall_sign", /_wall_sign$/],
  ["wall_hanging_sign", /_wall_hanging_sign$/],
  ["hanging_sign", /_hanging_sign$/],
  ["sign", /_sign$/],
  ["leaves", /_leaves$/],
  ["axis", /(_log$|_wood$|_stem$|_hyphae$|^basalt$|_pillar$|^hay_block$|^bone_block$|^chain$)/],
];

function shapeKind(name: string): string | null {
  const short = shortBlockName(name);
  return SHAPE_KINDS.find(([, pattern]) => pattern.test(short))?.[0] ?? null;
}

/**
 * Applies the editor changes to one state. Properties survive only between
 * blocks of the same shape, so a replaced stair keeps its facing while a stair
 * turned into stone does not carry invalid properties into the file.
 */
export function editState(state: BlockState, edits: SchematicEdits): BlockState {
  if (edits.removed.has(state.name)) {
    return AIR;
  }

  const replacement = edits.replacements.get(state.name);

  if (!replacement) {
    return state;
  }

  if (isAirName(replacement)) {
    return AIR;
  }

  const kind = shapeKind(state.name);
  const keepProperties = kind !== null && kind === shapeKind(replacement);

  return {
    name: replacement,
    properties: keepProperties ? { ...state.properties } : {},
  };
}

function child(tag: NbtTag | undefined, name: string): NbtTag | undefined {
  return tag?.type === TAG.compound ? tag.value.get(name) : undefined;
}

function compound(tag: NbtTag | undefined): NbtCompoundTag | undefined {
  return tag?.type === TAG.compound ? tag : undefined;
}

function numeric(tag: NbtTag | undefined): number {
  if (!tag) {
    return 0;
  }

  if (tag.type === TAG.long) {
    return Number(tag.value);
  }

  return typeof tag.value === "number" ? tag.value : 0;
}

function stringTag(value: string): NbtTag {
  return { type: TAG.string, value };
}

function stateFromTag(tag: NbtTag): BlockState {
  const name = child(tag, "Name");
  const properties: Record<string, string> = {};
  const source = compound(child(tag, "Properties"));

  if (source) {
    for (const [key, value] of source.value) {
      if (value.type === TAG.string) {
        properties[key] = value.value;
      }
    }
  }

  return {
    name: name?.type === TAG.string ? name.value : AIR.name,
    properties,
  };
}

function stateToTag(state: BlockState): NbtCompoundTag {
  const value = new Map<string, NbtTag>([["Name", stringTag(state.name)]]);
  const keys = Object.keys(state.properties);

  if (keys.length > 0) {
    value.set("Properties", {
      type: TAG.compound,
      value: new Map(keys.map((key) => [key, stringTag(state.properties[key])])),
    });
  }

  return { type: TAG.compound, value };
}

function sameState(left: BlockState, right: BlockState) {
  return blockStateKey(left) === blockStateKey(right);
}

/** Drops block entities whose block changed, so chests turned into stone lose their inventory. */
function filterBlockEntities(
  container: NbtCompoundTag,
  key: string,
  isChanged: (x: number, y: number, z: number) => boolean,
) {
  const list = container.value.get(key);

  if (list?.type !== TAG.list) {
    return;
  }

  const kept = list.value.filter((entity) => {
    const pos = child(entity, "Pos");

    if (pos?.type === TAG.intArray && pos.value.length >= 3) {
      return !isChanged(pos.value[0], pos.value[1], pos.value[2]);
    }

    return !isChanged(
      numeric(child(entity, "x")),
      numeric(child(entity, "y")),
      numeric(child(entity, "z")),
    );
  });

  container.value.set(key, { ...list, value: kept });
}

function exportLitematic(document: NbtDocument, edits: SchematicEdits) {
  const regions = compound(document.root.value.get("Regions"));
  let removedBlocks = 0;

  for (const regionTag of regions?.value.values() ?? []) {
    const region = compound(regionTag);
    const paletteTag = region?.value.get("BlockStatePalette");
    const statesTag = region?.value.get("BlockStates");

    if (!region || paletteTag?.type !== TAG.list) {
      continue;
    }

    const before = paletteTag.value.map(stateFromTag);
    const after = before.map((state) => editState(state, edits));
    const changed = before.map((state, index) => !sameState(state, after[index]));

    if (!changed.some(Boolean)) {
      continue;
    }

    paletteTag.value = after.map(stateToTag);

    if (!(statesTag?.type === TAG.longArray)) {
      continue;
    }

    const sizeTag = child(region, "Size");
    const size = {
      x: Math.abs(numeric(child(sizeTag, "x"))),
      y: Math.abs(numeric(child(sizeTag, "y"))),
      z: Math.abs(numeric(child(sizeTag, "z"))),
    };
    const local = unpackLitematic(
      statesTag.value,
      size.x * size.y * size.z,
      before.length,
    );

    for (const index of local) {
      if (
        changed[index] &&
        !isAirName(before[index].name) &&
        isAirName(after[index].name)
      ) {
        removedBlocks += 1;
      }
    }

    filterBlockEntities(region, "TileEntities", (x, y, z) => {
      if (x < 0 || y < 0 || z < 0 || x >= size.x || y >= size.y || z >= size.z) {
        return false;
      }

      return changed[local[(y * size.z + z) * size.x + x]] ?? false;
    });
  }

  const metadata = compound(document.root.value.get("Metadata"));
  const total = metadata?.value.get("TotalBlocks");

  if (metadata && total?.type === TAG.int && removedBlocks > 0) {
    metadata.value.set("TotalBlocks", {
      type: TAG.int,
      value: Math.max(0, total.value - removedBlocks),
    });
  }
}

function writeVarints(values: Uint32Array): Int8Array {
  const bytes: number[] = [];

  for (const original of values) {
    let value = original;

    while (value >= 0x80) {
      bytes.push((value & 0x7f) | 0x80);
      value >>>= 7;
    }

    bytes.push(value);
  }

  return Int8Array.from(bytes, (byte) => (byte << 24) >> 24);
}

function exportSponge(document: NbtDocument, edits: SchematicEdits) {
  const schematic = compound(document.root.value.get("Schematic")) ?? document.root;
  const blocksTag = compound(schematic.value.get("Blocks"));
  const container = blocksTag ?? schematic;
  const paletteTag = compound(container.value.get("Palette"));
  const dataKey = container.value.has("Data") ? "Data" : "BlockData";
  const dataTag = container.value.get(dataKey);

  if (!paletteTag || dataTag?.type !== TAG.byteArray) {
    throw new Error("Schematic has no block data");
  }

  const width = numeric(schematic.value.get("Width")) & 0xffff;
  const height = numeric(schematic.value.get("Height")) & 0xffff;
  const length = numeric(schematic.value.get("Length")) & 0xffff;
  const volume = width * height * length;

  const oldKeys: string[] = [];

  for (const [key, value] of paletteTag.value) {
    oldKeys[numeric(value)] = key;
  }

  const newIndexByKey = new Map<string, number>();
  const remap: number[] = [];
  const changed: boolean[] = [];

  oldKeys.forEach((key, oldIndex) => {
    const before = parseBlockStateString(key);
    const after = editState(before, edits);
    const newKey = sameState(before, after) ? key : blockStateKey(after);
    let newIndex = newIndexByKey.get(newKey);

    if (newIndex === undefined) {
      newIndex = newIndexByKey.size;
      newIndexByKey.set(newKey, newIndex);
    }

    remap[oldIndex] = newIndex;
    changed[oldIndex] = newKey !== key;
  });

  const raw = readVarints(dataTag.value, volume);
  const remapped = new Uint32Array(volume);

  for (let index = 0; index < volume; index += 1) {
    remapped[index] = remap[raw[index]] ?? 0;
  }

  paletteTag.value = new Map(
    [...newIndexByKey].map(([key, index]) => [key, { type: TAG.int, value: index }]),
  );
  container.value.set(dataKey, { type: TAG.byteArray, value: writeVarints(remapped) });

  if (schematic.value.has("PaletteMax")) {
    schematic.value.set("PaletteMax", { type: TAG.int, value: newIndexByKey.size });
  }

  const isChanged = (x: number, y: number, z: number) => {
    if (x < 0 || y < 0 || z < 0 || x >= width || y >= height || z >= length) {
      return false;
    }

    return changed[raw[(y * length + z) * width + x]] ?? false;
  };

  filterBlockEntities(container, "BlockEntities", isChanged);
  filterBlockEntities(schematic, "TileEntities", isChanged);
}

/** Old MCEdit files cannot hold modern block names, so they are rewritten as Sponge v2. */
function spongeFromModel(model: SchematicModel, edits: SchematicEdits): NbtDocument {
  const indexByKey = new Map<string, number>();
  const remap = model.palette.map((state) => {
    const key = blockStateKey(editState(state, edits));
    let index = indexByKey.get(key);

    if (index === undefined) {
      index = indexByKey.size;
      indexByKey.set(key, index);
    }

    return index;
  });
  const data = new Uint32Array(model.blocks.length);

  for (let index = 0; index < data.length; index += 1) {
    data[index] = remap[model.blocks[index]];
  }

  const int = (value: number): NbtTag => ({ type: TAG.int, value });
  const short = (value: number): NbtTag => ({ type: TAG.short, value });

  return {
    rootName: "Schematic",
    root: {
      type: TAG.compound,
      value: new Map<string, NbtTag>([
        ["Version", int(2)],
        ["DataVersion", int(LEGACY_EXPORT_DATA_VERSION)],
        ["Width", short(model.width)],
        ["Height", short(model.height)],
        ["Length", short(model.length)],
        ["Offset", { type: TAG.intArray, value: new Int32Array(3) }],
        ["PaletteMax", int(indexByKey.size)],
        [
          "Palette",
          {
            type: TAG.compound,
            value: new Map([...indexByKey].map(([key, index]) => [key, int(index)])),
          },
        ],
        ["BlockData", { type: TAG.byteArray, value: writeVarints(data) }],
        ["BlockEntities", { type: TAG.list, itemType: TAG.compound, value: [] }],
      ]),
    },
  };
}

/** Writes a model that has no source file, such as a generated one, as a Sponge v2 schematic. */
export function exportModelAsSponge(model: SchematicModel): Promise<Blob> {
  return writeNbtDocument(
    spongeFromModel(model, { replacements: new Map(), removed: new Set() }),
  );
}

export async function exportSchematic(
  original: ArrayBuffer,
  model: SchematicModel,
  edits: SchematicEdits,
): Promise<ExportedSchematic> {
  if (model.format === "legacy") {
    return {
      blob: await writeNbtDocument(spongeFromModel(model, edits)),
      extension: "schem",
    };
  }

  const document = await readNbtDocument(original.slice(0));

  if (model.format === "litematic") {
    exportLitematic(document, edits);
    return { blob: await writeNbtDocument(document), extension: "litematic" };
  }

  exportSponge(document, edits);
  return { blob: await writeNbtDocument(document), extension: "schem" };
}