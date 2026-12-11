import type { BlockState } from "../types/schematic";

const DYES = [
  "white",
  "orange",
  "magenta",
  "light_blue",
  "yellow",
  "lime",
  "pink",
  "gray",
  "light_gray",
  "cyan",
  "purple",
  "blue",
  "brown",
  "green",
  "red",
  "black",
];

const WOODS = ["oak", "spruce", "birch", "jungle", "acacia", "dark_oak"];
const STONES = [
  "stone",
  "granite",
  "polished_granite",
  "diorite",
  "polished_diorite",
  "andesite",
  "polished_andesite",
];
const STONE_SLABS = [
  "smooth_stone",
  "sandstone",
  "petrified_oak",
  "cobblestone",
  "brick",
  "stone_brick",
  "nether_brick",
  "quartz",
];
const STONE_BRICKS = [
  "stone_bricks",
  "mossy_stone_bricks",
  "cracked_stone_bricks",
  "chiseled_stone_bricks",
];
const STAIR_FACING = ["east", "west", "south", "north"];

const IDS: Record<number, string> = {
  0: "air",
  2: "grass_block",
  3: "dirt",
  4: "cobblestone",
  7: "bedrock",
  8: "water",
  9: "water",
  10: "lava",
  11: "lava",
  13: "gravel",
  14: "gold_ore",
  15: "iron_ore",
  16: "coal_ore",
  19: "sponge",
  20: "glass",
  21: "lapis_ore",
  22: "lapis_block",
  23: "dispenser",
  24: "sandstone",
  25: "note_block",
  26: "red_bed",
  27: "powered_rail",
  28: "detector_rail",
  29: "sticky_piston",
  30: "cobweb",
  31: "short_grass",
  32: "dead_bush",
  33: "piston",
  37: "dandelion",
  38: "poppy",
  39: "brown_mushroom",
  40: "red_mushroom",
  41: "gold_block",
  42: "iron_block",
  43: "smooth_stone",
  45: "bricks",
  46: "tnt",
  47: "bookshelf",
  48: "mossy_cobblestone",
  49: "obsidian",
  50: "torch",
  51: "fire",
  52: "spawner",
  54: "chest",
  55: "redstone_wire",
  56: "diamond_ore",
  57: "diamond_block",
  58: "crafting_table",
  59: "wheat",
  60: "farmland",
  61: "furnace",
  62: "furnace",
  63: "oak_sign",
  64: "oak_door",
  65: "ladder",
  66: "rail",
  68: "oak_wall_sign",
  69: "lever",
  70: "stone_pressure_plate",
  71: "iron_door",
  72: "oak_pressure_plate",
  73: "redstone_ore",
  74: "redstone_ore",
  75: "redstone_torch",
  76: "redstone_torch",
  77: "stone_button",
  78: "snow",
  79: "ice",
  80: "snow_block",
  81: "cactus",
  82: "clay",
  83: "sugar_cane",
  84: "jukebox",
  85: "oak_fence",
  86: "pumpkin",
  87: "netherrack",
  88: "soul_sand",
  89: "glowstone",
  90: "nether_portal",
  91: "jack_o_lantern",
  92: "cake",
  93: "repeater",
  94: "repeater",
  96: "oak_trapdoor",
  97: "infested_stone",
  99: "brown_mushroom_block",
  100: "red_mushroom_block",
  101: "iron_bars",
  102: "glass_pane",
  103: "melon",
  104: "pumpkin_stem",
  105: "melon_stem",
  106: "vine",
  107: "oak_fence_gate",
  110: "mycelium",
  111: "lily_pad",
  112: "nether_bricks",
  113: "nether_brick_fence",
  115: "nether_wart",
  116: "enchanting_table",
  117: "brewing_stand",
  118: "cauldron",
  119: "end_portal",
  120: "end_portal_frame",
  121: "end_stone",
  122: "dragon_egg",
  123: "redstone_lamp",
  124: "redstone_lamp",
  127: "cocoa",
  129: "emerald_ore",
  130: "ender_chest",
  131: "tripwire_hook",
  132: "tripwire",
  133: "emerald_block",
  137: "command_block",
  138: "beacon",
  139: "cobblestone_wall",
  140: "flower_pot",
  141: "carrots",
  142: "potatoes",
  143: "oak_button",
  144: "skeleton_skull",
  145: "anvil",
  146: "trapped_chest",
  147: "light_weighted_pressure_plate",
  148: "heavy_weighted_pressure_plate",
  149: "comparator",
  150: "comparator",
  151: "daylight_detector",
  152: "redstone_block",
  153: "nether_quartz_ore",
  154: "hopper",
  155: "quartz_block",
  157: "activator_rail",
  158: "dropper",
  165: "slime_block",
  166: "barrier",
  167: "iron_trapdoor",
  168: "prismarine",
  169: "sea_lantern",
  170: "hay_block",
  172: "terracotta",
  173: "coal_block",
  174: "packed_ice",
  175: "sunflower",
  176: "white_banner",
  177: "white_wall_banner",
  178: "daylight_detector",
  179: "red_sandstone",
  181: "red_sandstone",
  183: "spruce_fence_gate",
  184: "birch_fence_gate",
  185: "jungle_fence_gate",
  186: "dark_oak_fence_gate",
  187: "acacia_fence_gate",
  188: "spruce_fence",
  189: "birch_fence",
  190: "jungle_fence",
  191: "dark_oak_fence",
  192: "acacia_fence",
  193: "spruce_door",
  194: "birch_door",
  195: "jungle_door",
  196: "acacia_door",
  197: "dark_oak_door",
  198: "end_rod",
  199: "chorus_plant",
  200: "chorus_flower",
  201: "purpur_block",
  202: "purpur_pillar",
  204: "purpur_block",
  206: "end_stone_bricks",
  207: "beetroots",
  208: "dirt_path",
  209: "end_gateway",
  210: "repeating_command_block",
  211: "chain_command_block",
  212: "frosted_ice",
  213: "magma_block",
  214: "nether_wart_block",
  215: "red_nether_bricks",
  216: "bone_block",
  217: "structure_void",
  218: "observer",
  255: "structure_block",
};

const COLORED: Record<number, string> = {
  35: "wool",
  95: "stained_glass",
  159: "terracotta",
  160: "stained_glass_pane",
  171: "carpet",
  251: "concrete",
  252: "concrete_powder",
};

const STAIRS: Record<number, string> = {
  53: "oak",
  67: "cobblestone",
  108: "brick",
  109: "stone_brick",
  114: "nether_brick",
  128: "sandstone",
  134: "spruce",
  135: "birch",
  136: "jungle",
  156: "quartz",
  163: "acacia",
  164: "dark_oak",
  180: "red_sandstone",
  203: "purpur",
};

function state(name: string, properties: Record<string, string> = {}) {
  return { name: `minecraft:${name}`, properties };
}

export function legacyBlock(id: number, data: number): BlockState {
  if (COLORED[id]) {
    return state(`${DYES[data & 15]}_${COLORED[id]}`);
  }

  if (STAIRS[id]) {
    return state(`${STAIRS[id]}_stairs`, {
      facing: STAIR_FACING[data & 3],
      half: data & 4 ? "top" : "bottom",
    });
  }

  if (id >= 219 && id <= 234) {
    return state(`${DYES[id - 219]}_shulker_box`);
  }

  if (id >= 235 && id <= 250) {
    return state(`${DYES[id - 235]}_glazed_terracotta`);
  }

  switch (id) {
    case 1:
      return state(STONES[data] ?? "stone");
    case 5:
      return state(`${WOODS[data & 7] ?? "oak"}_planks`);
    case 6:
      return state(`${WOODS[data & 7] ?? "oak"}_sapling`);
    case 12:
      return state(data === 1 ? "red_sand" : "sand");
    case 17:
      return state(`${WOODS[data & 3]}_log`);
    case 162:
      return state(`${WOODS[4 + (data & 1)]}_log`);
    case 18:
      return state(`${WOODS[data & 3]}_leaves`);
    case 161:
      return state(`${WOODS[4 + (data & 1)]}_leaves`);
    case 44:
      return state(`${STONE_SLABS[data & 7]}_slab`, {
        type: data & 8 ? "top" : "bottom",
      });
    case 125:
      return state(`${WOODS[data & 7] ?? "oak"}_planks`);
    case 126:
      return state(`${WOODS[data & 7] ?? "oak"}_slab`, {
        type: data & 8 ? "top" : "bottom",
      });
    case 182:
      return state("red_sandstone_slab", { type: data & 8 ? "top" : "bottom" });
    case 205:
      return state("purpur_slab", { type: data & 8 ? "top" : "bottom" });
    case 98:
      return state(STONE_BRICKS[data & 3]);
    default:
      return state(IDS[id] ?? `legacy_${id}`);
  }
}
