import type { BlockState } from "../types/schematic";
import { shortBlockName } from "./block-state";

/** Axis-aligned box inside a block, in block units: [minX, minY, minZ, maxX, maxY, maxZ]. */
export type Box = readonly [number, number, number, number, number, number];

export interface BlockShape {
  boxes: Box[];
  /** Fills the whole cell and hides neighbour faces. */
  full: boolean;
}

const px = (value: number) => value / 16;
const FULL: Box = [0, 0, 0, 1, 1, 1];

function plate(facing: string | undefined, depth: number): Box {
  switch (facing) {
    case "south":
      return [0, 0, 0, 1, 1, depth];
    case "east":
      return [0, 0, 0, depth, 1, 1];
    case "west":
      return [1 - depth, 0, 0, 1, 1, 1];
    default:
      return [0, 0, 1 - depth, 1, 1, 1];
  }
}

function stairs(properties: Record<string, string>): Box[] {
  const top = properties.half === "top";
  const base: Box = top ? [0, 0.5, 0, 1, 1, 1] : [0, 0, 0, 1, 0.5, 1];
  const y0 = top ? 0 : 0.5;
  const y1 = top ? 0.5 : 1;

  switch (properties.facing) {
    case "south":
      return [base, [0, y0, 0.5, 1, y1, 1]];
    case "east":
      return [base, [0.5, y0, 0, 1, y1, 1]];
    case "west":
      return [base, [0, y0, 0, 0.5, y1, 1]];
    default:
      return [base, [0, y0, 0, 1, y1, 0.5]];
  }
}

function centered(width: number, height: number): Box {
  const min = (1 - width) / 2;
  return [min, 0, min, 1 - min, height, 1 - min];
}

const FLAT_NAMES = /(carpet|_rail$|^rail$|redstone_wire|pressure_plate|lily_pad|tripwire$|pink_petals|leaf_litter)/;
const SMALL_NAMES =
  /(torch|sapling|flower|tulip|orchid|allium|bluet|daisy|poppy|dandelion|cornflower|lily_of_the_valley|wither_rose|^short_grass$|^grass$|^fern$|dead_bush|_mushroom$|button|lever|flower_pot|candle|sugar_cane|wheat|carrots|potatoes|beetroots|seagrass|kelp|sea_pickle|end_rod|^chain$|lantern|_head$|_skull$|banner|bamboo$|sweet_berry|nether_wart$|_sprouts$|_roots$|fungus$|cobweb|^fire$|soul_fire|amethyst_bud|amethyst_cluster|pointed_dripstone|tripwire_hook|_coral$|_coral_fan$)/;
const POST_NAMES = /(_fence$|_wall$|glass_pane|iron_bars|^chain$)/;

export function blockShape(state: BlockState): BlockShape {
  const name = shortBlockName(state.name);
  const { properties } = state;

  if (name.endsWith("_slab")) {
    if (properties.type === "double") {
      return { boxes: [FULL], full: true };
    }

    return {
      boxes: [properties.type === "top" ? [0, 0.5, 0, 1, 1, 1] : [0, 0, 0, 1, 0.5, 1]],
      full: false,
    };
  }

  if (name.endsWith("_stairs")) {
    return { boxes: stairs(properties), full: false };
  }

  if (name === "snow") {
    const layers = Number(properties.layers ?? 1);
    return { boxes: [[0, 0, 0, 1, Math.min(layers, 8) / 8, 1]], full: layers >= 8 };
  }

  if (name === "water" || name === "lava") {
    return { boxes: [[0, 0, 0, 1, px(14), 1]], full: false };
  }

  if (name.endsWith("_trapdoor")) {
    if (properties.open === "true") {
      return { boxes: [plate(properties.facing, px(3))], full: false };
    }

    return {
      boxes: [properties.half === "top" ? [0, px(13), 0, 1, 1, 1] : [0, 0, 0, 1, px(3), 1]],
      full: false,
    };
  }

  if (name.endsWith("_door")) {
    return { boxes: [plate(properties.facing, px(3))], full: false };
  }

  if (name === "ladder" || name === "vine" || name.endsWith("wall_sign")) {
    return { boxes: [plate(properties.facing, px(2))], full: false };
  }

  if (name.endsWith("_fence_gate")) {
    const alongX = properties.facing === "north" || properties.facing === "south";
    return {
      boxes: [alongX ? [0, px(5), px(7), 1, 1, px(9)] : [px(7), px(5), 0, px(9), 1, 1]],
      full: false,
    };
  }

  if (POST_NAMES.test(name)) {
    const width = name.endsWith("_wall") ? px(8) : px(4);
    return { boxes: [centered(width, 1)], full: false };
  }

  if (name === "repeater" || name === "comparator") {
    return { boxes: [[0, 0, 0, 1, px(2), 1]], full: false };
  }

  if (name === "daylight_detector") {
    return { boxes: [[0, 0, 0, 1, px(6), 1]], full: false };
  }

  if (name.endsWith("_bed")) {
    return { boxes: [[0, 0, 0, 1, px(9), 1]], full: false };
  }

  if (FLAT_NAMES.test(name)) {
    return { boxes: [[0, 0, 0, 1, px(1), 1]], full: false };
  }

  if (/(chest|^cake$|enchanting_table)/.test(name)) {
    return { boxes: [[px(1), 0, px(1), px(15), px(14), px(15)]], full: false };
  }

  if (SMALL_NAMES.test(name)) {
    return { boxes: [centered(px(6), px(10))], full: false };
  }

  if (/(^cactus$|^farmland$|^dirt_path$)/.test(name)) {
    return { boxes: [[px(1), 0, px(1), px(15), px(15), px(15)]], full: false };
  }

  return { boxes: [FULL], full: true };
}
