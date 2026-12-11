import { shortBlockName } from "./block-state";

const DYE_COLORS: Record<string, string> = {
  white: "#e9ecec",
  orange: "#f07613",
  magenta: "#bd44b3",
  light_blue: "#3aafd9",
  yellow: "#f8c527",
  lime: "#70b919",
  pink: "#ed8dac",
  gray: "#3e4447",
  light_gray: "#8e8e86",
  cyan: "#158991",
  purple: "#792aac",
  blue: "#35399d",
  brown: "#724728",
  green: "#546d1b",
  red: "#a12722",
  black: "#141519",
};

const DYE_PREFIXES = Object.keys(DYE_COLORS).sort(
  (left, right) => right.length - left.length,
);

const PLANK_COLORS: Record<string, string> = {
  oak: "#b8945f",
  spruce: "#7a5a3a",
  birch: "#d7cb8d",
  jungle: "#b88764",
  acacia: "#ad5d32",
  dark_oak: "#4f3218",
  mangrove: "#773636",
  cherry: "#e4b4a5",
  bamboo: "#c9b45a",
  crimson: "#6a344b",
  warped: "#2b6963",
  pale_oak: "#e6dcd6",
};

const BARK_COLORS: Record<string, string> = {
  oak: "#6d5533",
  spruce: "#3b2812",
  birch: "#d8d7d2",
  jungle: "#554a1c",
  acacia: "#676157",
  dark_oak: "#3c2e1a",
  mangrove: "#54432b",
  cherry: "#3b1f2c",
  crimson: "#5c1919",
  warped: "#3a3a4d",
  pale_oak: "#5a514c",
};

const LEAF_COLORS: Record<string, string> = {
  oak: "#4a8f28",
  spruce: "#3d5e3d",
  birch: "#6a8f3e",
  jungle: "#3f8f1c",
  acacia: "#4f8a1e",
  dark_oak: "#3c7a1c",
  mangrove: "#5b8f23",
  cherry: "#e8a4c8",
  azalea: "#5a7c2b",
  flowering_azalea: "#7d7a3c",
  pale_oak: "#878d7b",
};

const WOOD_PREFIXES = Object.keys(PLANK_COLORS).sort(
  (left, right) => right.length - left.length,
);

const EXACT: Record<string, string> = {
  stone: "#7d7d7d",
  smooth_stone: "#9e9e9e",
  cobblestone: "#7a7a7a",
  mossy_cobblestone: "#6e7a5f",
  stone_bricks: "#7a7979",
  stone_brick: "#7a7979",
  mossy_stone_bricks: "#73795f",
  mossy_stone_brick: "#73795f",
  cracked_stone_bricks: "#767574",
  chiseled_stone_bricks: "#777676",
  deepslate: "#4d4d50",
  cobbled_deepslate: "#4d4d51",
  polished_deepslate: "#48484a",
  deepslate_bricks: "#464646",
  deepslate_brick: "#464646",
  deepslate_tiles: "#363637",
  deepslate_tile: "#363637",
  granite: "#956756",
  polished_granite: "#9a6a59",
  diorite: "#bcbcbc",
  polished_diorite: "#c1c1c3",
  andesite: "#888889",
  polished_andesite: "#848685",
  calcite: "#dfe0dc",
  tuff: "#6c6d66",
  dripstone_block: "#866b5c",
  dirt: "#866043",
  coarse_dirt: "#77553b",
  rooted_dirt: "#90674c",
  farmland: "#5f3f22",
  dirt_path: "#947a41",
  grass_block: "#5d9b3c",
  podzol: "#5b3f18",
  mycelium: "#6f6265",
  mud: "#3c393d",
  packed_mud: "#8e6b50",
  mud_bricks: "#89684f",
  mud_brick: "#89684f",
  sand: "#dbcfa3",
  red_sand: "#be6621",
  sandstone: "#d8cb9b",
  smooth_sandstone: "#dfd4a8",
  cut_sandstone: "#d9cc9c",
  chiseled_sandstone: "#d8ca9b",
  red_sandstone: "#b5621f",
  smooth_red_sandstone: "#b5621f",
  gravel: "#837f7e",
  clay: "#a0a6b3",
  bricks: "#966153",
  brick: "#966153",
  nether_bricks: "#2c1519",
  nether_brick: "#2c1519",
  red_nether_bricks: "#450709",
  red_nether_brick: "#450709",
  netherrack: "#622626",
  soul_sand: "#513e32",
  soul_soil: "#4b392e",
  basalt: "#4a4a4f",
  polished_basalt: "#58585b",
  blackstone: "#2a2329",
  polished_blackstone: "#353038",
  polished_blackstone_bricks: "#302a30",
  polished_blackstone_brick: "#302a30",
  end_stone: "#dbde9e",
  end_stone_bricks: "#dadfa2",
  end_stone_brick: "#dadfa2",
  purpur_block: "#a97ea9",
  purpur_pillar: "#ab81ab",
  purpur: "#a97ea9",
  quartz_block: "#ebe5de",
  quartz: "#ebe5de",
  smooth_quartz: "#ece6df",
  quartz_pillar: "#ebe6e0",
  quartz_bricks: "#eae5dd",
  chiseled_quartz_block: "#e7e2da",
  prismarine: "#63ab9e",
  prismarine_bricks: "#63ac9e",
  prismarine_brick: "#63ac9e",
  dark_prismarine: "#345c4c",
  sea_lantern: "#acc7be",
  glowstone: "#f9d49c",
  shroomlight: "#f19c4c",
  redstone_lamp: "#b46b38",
  obsidian: "#0f0b19",
  crying_obsidian: "#200a3c",
  bedrock: "#555555",
  snow: "#f9fefe",
  snow_block: "#f9fefe",
  powder_snow: "#f8fdfd",
  ice: "#91b7fd",
  packed_ice: "#8eb4fa",
  blue_ice: "#74a8fd",
  frosted_ice: "#8cb4fc",
  water: "#3f76e4",
  lava: "#d4600e",
  magma_block: "#8e3f1f",
  iron_block: "#dcdcdc",
  gold_block: "#f5da2e",
  diamond_block: "#62ede4",
  emerald_block: "#2acb57",
  lapis_block: "#1e438c",
  redstone_block: "#af1805",
  coal_block: "#101010",
  netherite_block: "#423d3f",
  amethyst_block: "#8561bf",
  budding_amethyst: "#84609e",
  raw_iron_block: "#a6876b",
  raw_gold_block: "#dda92e",
  raw_copper_block: "#9a6a4f",
  hay_block: "#a68b0c",
  bookshelf: "#6b5839",
  chiseled_bookshelf: "#715a3b",
  crafting_table: "#8f6a3f",
  furnace: "#6f6f6f",
  blast_furnace: "#6c6b6b",
  smoker: "#6b5c4b",
  chest: "#a0712b",
  trapped_chest: "#a0712b",
  ender_chest: "#25373a",
  barrel: "#86643a",
  pumpkin: "#c6761b",
  carved_pumpkin: "#c26d16",
  jack_o_lantern: "#d6911f",
  melon: "#6f9b20",
  moss_block: "#5a6d2c",
  moss_carpet: "#5a6d2c",
  terracotta: "#985e43",
  sculk: "#0d1e24",
  slime_block: "#6fc05a",
  honey_block: "#f9b83a",
  honeycomb_block: "#e5941e",
  tnt: "#d2402b",
  note_block: "#6c4834",
  jukebox: "#6c4834",
  sponge: "#c3c04a",
  wet_sponge: "#ab9f3c",
  bone_block: "#e5e1cf",
  dried_kelp_block: "#323b26",
  target: "#e5b0a8",
  observer: "#636363",
  piston: "#9b8360",
  sticky_piston: "#8a9a62",
  dispenser: "#6f6f6f",
  dropper: "#6f6f6f",
  hopper: "#3c3c3c",
  cauldron: "#3c3c3e",
  anvil: "#454545",
  enchanting_table: "#6b2e3a",
  beacon: "#7ae0d9",
  lectern: "#a37e4c",
  loom: "#8f7458",
  cartography_table: "#5b4a33",
  fletching_table: "#c5b386",
  smithing_table: "#3a3a46",
  stonecutter: "#7a7672",
  grindstone: "#8c8c8c",
  composter: "#79502b",
  bell: "#d6a83a",
  lantern: "#e1a44c",
  soul_lantern: "#57a3a8",
  torch: "#ffd35a",
  wall_torch: "#ffd35a",
  soul_torch: "#5fd3d6",
  soul_wall_torch: "#5fd3d6",
  redstone_torch: "#d1230e",
  redstone_wall_torch: "#d1230e",
  redstone_wire: "#c81d0a",
  repeater: "#a19c9a",
  comparator: "#a6a19f",
  lever: "#6e6e6e",
  rail: "#8a7a5a",
  powered_rail: "#a88a3a",
  detector_rail: "#8a6c5a",
  activator_rail: "#8a5a5a",
  iron_bars: "#6d6e6d",
  chain: "#3f4450",
  ladder: "#7f6236",
  vine: "#2f6e1e",
  glow_lichen: "#6e8a7a",
  lily_pad: "#208030",
  kelp: "#53872c",
  kelp_plant: "#53872c",
  seagrass: "#3b7a1a",
  tall_seagrass: "#3b7a1a",
  sugar_cane: "#95c063",
  bamboo: "#6b9a2c",
  cactus: "#5a8a2f",
  short_grass: "#6ca33c",
  grass: "#6ca33c",
  tall_grass: "#6ca33c",
  fern: "#5f9a36",
  large_fern: "#5f9a36",
  dead_bush: "#8b6a3a",
  wheat: "#c9b244",
  carrots: "#5aa12a",
  potatoes: "#5aa12a",
  beetroots: "#5aa12a",
  dandelion: "#e8d41f",
  sunflower: "#f5cf25",
  poppy: "#c2221b",
  rose_bush: "#b21f2a",
  blue_orchid: "#2b9fd9",
  allium: "#b26de3",
  azure_bluet: "#d9e2e2",
  cornflower: "#4766d0",
  lily_of_the_valley: "#eeeeee",
  oxeye_daisy: "#d6d2c2",
  peony: "#e2a7da",
  lilac: "#cc95c8",
  red_tulip: "#cf3a24",
  orange_tulip: "#e07a24",
  white_tulip: "#e0e6e0",
  pink_tulip: "#e7a4d0",
  brown_mushroom: "#9a7457",
  red_mushroom: "#d8322d",
  brown_mushroom_block: "#956a4e",
  red_mushroom_block: "#c62e2b",
  mushroom_stem: "#cbc5b9",
  flower_pot: "#7b4535",
  cobweb: "#e4e9eb",
  end_rod: "#efe7dd",
  glass: "#c0dbe0",
  glass_pane: "#c0dbe0",
  tinted_glass: "#2c272e",
  barrier: "#e33a3a",
  light: "#ffffff",
  spawner: "#243747",
  nether_portal: "#5a18c7",
  end_portal_frame: "#5b7860",
  command_block: "#b1835e",
  structure_block: "#594a5a",
  copper_block: "#c06c50",
  cut_copper: "#bf6b51",
  exposed_copper: "#a17e68",
  exposed_cut_copper: "#9b7a65",
  weathered_copper: "#6d9f75",
  weathered_cut_copper: "#6e9d74",
  oxidized_copper: "#52a385",
  oxidized_cut_copper: "#4f9a80",
  ancient_debris: "#5f4a44",
  nether_wart_block: "#731805",
  warped_wart_block: "#167679",
  crimson_nylium: "#831f1f",
  warped_nylium: "#2b7265",
  nether_quartz_ore: "#75413e",
  nether_gold_ore: "#73372b",
  gilded_blackstone: "#382b26",
};

const ORE_TINTS: Record<string, string> = {
  coal: "#5a5a5a",
  iron: "#a6907e",
  copper: "#7d8a6e",
  gold: "#b8a64e",
  redstone: "#8a4a4a",
  emerald: "#5e9b72",
  lapis: "#5a6f9e",
  diamond: "#6fb5b0",
};

const SHAPE_SUFFIXES = [
  "_wall_hanging_sign",
  "_hanging_sign",
  "_wall_sign",
  "_sign",
  "_pressure_plate",
  "_fence_gate",
  "_fence",
  "_trapdoor",
  "_door",
  "_button",
  "_stairs",
  "_slab",
  "_wall",
];

function hashColor(name: string): string {
  let hash = 0;

  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) | 0;
  }

  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 32%, 52%)`;
}

function shade(hex: string, factor: number): string {
  const value = Number.parseInt(hex.slice(1), 16);
  const channel = (shift: number) =>
    Math.max(0, Math.min(255, Math.round(((value >> shift) & 255) * factor)));

  return `#${[16, 8, 0]
    .map((shift) => channel(shift).toString(16).padStart(2, "0"))
    .join("")}`;
}

function baseMaterial(name: string): string {
  for (const suffix of SHAPE_SUFFIXES) {
    if (name.endsWith(suffix)) {
      return name.slice(0, -suffix.length);
    }
  }

  return name;
}

function lookup(name: string): string | null {
  return (
    EXACT[name] ??
    EXACT[`${name}s`] ??
    EXACT[`${name}_block`] ??
    EXACT[`${name}_planks`] ??
    null
  );
}

function dyeColor(name: string): string | null {
  for (const dye of DYE_PREFIXES) {
    if (!name.startsWith(`${dye}_`)) {
      continue;
    }

    const color = DYE_COLORS[dye];
    const rest = name.slice(dye.length + 1);

    if (rest.includes("terracotta")) {
      return rest.includes("glazed") ? shade(color, 0.9) : shade(color, 0.72);
    }

    if (rest.includes("concrete_powder")) {
      return shade(color, 1.08);
    }

    return color;
  }

  return null;
}

function woodColor(name: string): string | null {
  const stripped = name.replace(/^stripped_/, "");

  for (const wood of WOOD_PREFIXES) {
    if (!stripped.startsWith(wood)) {
      continue;
    }

    const rest = stripped.slice(wood.length);

    if (rest.includes("leaves")) {
      return LEAF_COLORS[wood] ?? LEAF_COLORS.oak;
    }

    const isBark = /_(log|wood|stem|hyphae)$/.test(rest);

    if (isBark && !name.startsWith("stripped_")) {
      return BARK_COLORS[wood] ?? PLANK_COLORS[wood];
    }

    return PLANK_COLORS[wood];
  }

  if (name.includes("leaves")) {
    const kind = name.replace(/_leaves$/, "");
    return LEAF_COLORS[kind] ?? LEAF_COLORS.oak;
  }

  return null;
}

const colorCache = new Map<string, string>();

export function blockColor(fullName: string): string {
  const cached = colorCache.get(fullName);

  if (cached) {
    return cached;
  }

  const name = shortBlockName(fullName).replace(/^waxed_/, "");
  const base = baseMaterial(name);
  const ore = /^(deepslate_)?(\w+?)_ore$/.exec(name);
  const color =
    lookup(name) ??
    lookup(base) ??
    dyeColor(name) ??
    woodColor(name) ??
    (ore ? (ORE_TINTS[ore[2]] ?? EXACT.stone) : null) ??
    (name.includes("deepslate") ? EXACT.deepslate : null) ??
    (name.includes("copper") ? EXACT.copper_block : null) ??
    (name.includes("brick") ? EXACT.bricks : null) ??
    (name.includes("stone") ? EXACT.stone : null) ??
    hashColor(name);

  colorCache.set(fullName, color);
  return color;
}

export function isTransparentBlock(fullName: string): boolean {
  const name = shortBlockName(fullName);

  return (
    name === "water" ||
    name === "ice" ||
    name === "frosted_ice" ||
    name === "slime_block" ||
    name === "honey_block" ||
    name === "barrier" ||
    name === "light" ||
    name === "nether_portal" ||
    (name.includes("glass") && name !== "tinted_glass")
  );
}
