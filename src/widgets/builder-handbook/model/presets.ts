import {
  buildArcade,
  buildArch,
  buildPortal,
  buildRoseWindow,
} from "../lib/generators/arches";
import { buildDome, type DomeStyle } from "../lib/generators/domes";
import type { ParamDef, Params, Preset, RoleDef } from "./types";

const range = (
  id: string,
  min: number,
  max: number,
  value: number,
  step = 1,
  when?: ParamDef["when"],
): ParamDef => ({ kind: "range", id, min, max, value, step, when });

const choice = (id: string, options: string[], value: string): ParamDef => ({
  kind: "choice",
  id,
  options,
  value,
});

const toggle = (id: string, value: boolean, when?: ParamDef["when"]): ParamDef => ({
  kind: "toggle",
  id,
  value,
  when,
});

const hasFill = (params: Params) => params.fill !== "open";

const ARCH_ROLES = (ring: string, accent: string, fill: string, wall: string): RoleDef[] => [
  { id: "ring", block: ring },
  { id: "accent", block: accent },
  { id: "fill", block: fill },
  { id: "wall", block: wall },
];

interface ArchPresetOptions {
  id: string;
  shape: string;
  factor?: { min: number; max: number; value: number; step: number };
  span: number;
  legs: number;
  roles: RoleDef[];
  fill?: string;
  wall?: boolean;
}

function archPreset({
  id,
  shape,
  factor,
  span,
  legs,
  roles,
  fill = "open",
  wall = false,
}: ArchPresetOptions): Preset {
  return {
    id,
    category: "arches",
    roles,
    params: [
      { kind: "choice", id: "shape", options: [shape], value: shape, when: () => false },
      range("span", 3, 41, span),
      range("legs", 0, 24, legs),
      ...(factor ? [range("factor", factor.min, factor.max, factor.value, factor.step)] : []),
      range("thickness", 1, 4, 2),
      range("depth", 1, 12, 3),
      choice("fill", ["open", "glass", "solid"], fill),
      toggle("mullion", false, hasFill),
      toggle("keystone", true),
      toggle("trim", true),
      toggle("wall", wall),
    ],
    build: buildArch,
  };
}

function domePreset(
  id: string,
  style: DomeStyle,
  options: {
    factor?: { min: number; max: number; value: number; step: number };
    radius: number;
    drum: number;
    finial: number;
    oculus?: boolean;
    lantern?: boolean;
    roles: [string, string, string, string, string];
  },
): Preset {
  const [dome, drum, accent, glass, finial] = options.roles;

  return {
    id,
    category: "domes",
    roles: [
      { id: "dome", block: dome },
      { id: "drum", block: drum },
      { id: "accent", block: accent },
      { id: "glass", block: glass },
      { id: "finial", block: finial },
    ],
    params: [
      range("radius", 3, 24, options.radius),
      ...(options.factor
        ? [
            range(
              "factor",
              options.factor.min,
              options.factor.max,
              options.factor.value,
              options.factor.step,
            ),
          ]
        : []),
      range("thickness", 1, 3, 1),
      range("drum", 0, 16, options.drum),
      range("windows", 0, 16, 8, 1, (params) => Number(params.drum) >= 4),
      toggle("cornice", true, (params) => Number(params.drum) > 0),
      ...(options.oculus !== undefined ? [toggle("oculus", options.oculus)] : []),
      ...(options.lantern !== undefined ? [toggle("lantern", options.lantern)] : []),
      range("finial", 0, 10, options.finial),
    ],
    build: (params) => buildDome(style, params),
  };
}

export const PRESETS: readonly Preset[] = [
  archPreset({
    id: "round-arch",
    shape: "round",
    span: 9,
    legs: 4,
    roles: ARCH_ROLES("stone_bricks", "chiseled_stone_bricks", "glass", "stone"),
  }),
  archPreset({
    id: "pointed-arch",
    shape: "pointed",
    factor: { min: 0.2, max: 2, value: 1, step: 0.1 },
    span: 9,
    legs: 5,
    roles: ARCH_ROLES("deepslate_bricks", "polished_deepslate", "glass", "cobbled_deepslate"),
  }),
  archPreset({
    id: "segmental-arch",
    shape: "segmental",
    factor: { min: 0.2, max: 0.9, value: 0.45, step: 0.05 },
    span: 11,
    legs: 4,
    roles: ARCH_ROLES("bricks", "smooth_stone", "glass", "bricks"),
    wall: true,
  }),
  archPreset({
    id: "horseshoe-arch",
    shape: "horseshoe",
    factor: { min: 0.1, max: 0.7, value: 0.4, step: 0.05 },
    span: 9,
    legs: 4,
    roles: ARCH_ROLES("cut_sandstone", "red_sandstone", "glass", "smooth_sandstone"),
  }),
  archPreset({
    id: "ogee-arch",
    shape: "ogee",
    factor: { min: 0.8, max: 2.4, value: 1.5, step: 0.1 },
    span: 9,
    legs: 4,
    roles: ARCH_ROLES("polished_andesite", "gold_block", "glass", "andesite"),
  }),
  archPreset({
    id: "trefoil-arch",
    shape: "trefoil",
    span: 11,
    legs: 4,
    roles: ARCH_ROLES("smooth_quartz", "chiseled_quartz_block", "light_blue_stained_glass", "quartz_bricks"),
    fill: "glass",
  }),
  {
    id: "gothic-portal",
    category: "openings",
    roles: [
      { id: "arch", block: "stone_bricks" },
      { id: "band", block: "polished_deepslate" },
      { id: "wall", block: "stone" },
      { id: "door", block: "dark_oak_planks" },
      { id: "tympanum", block: "chiseled_stone_bricks" },
    ],
    params: [
      choice("shape", ["pointed", "round", "ogee"], "pointed"),
      range("span", 3, 15, 5),
      range("orders", 1, 6, 3),
      range("legs", 2, 14, 6),
      toggle("door", true),
      toggle("tympanum", true),
      toggle("wall", true),
    ],
    build: buildPortal,
  },
  {
    ...archPreset({
      id: "gothic-window",
      shape: "pointed",
      factor: { min: 0.6, max: 2.4, value: 1.6, step: 0.1 },
      span: 5,
      legs: 8,
      roles: ARCH_ROLES("polished_andesite", "chiseled_stone_bricks", "glass_pane", "stone_bricks"),
      fill: "glass",
    }),
    category: "openings",
  },
  {
    id: "rose-window",
    category: "openings",
    roles: [
      { id: "tracery", block: "polished_andesite" },
      { id: "hub", block: "chiseled_stone_bricks" },
      { id: "glass", block: "purple_stained_glass" },
      { id: "glassAlt", block: "blue_stained_glass" },
      { id: "wall", block: "stone_bricks" },
    ],
    params: [
      range("radius", 4, 20, 9),
      range("spokes", 4, 16, 8),
      choice("pattern", ["spokes", "wheel", "petals"], "petals"),
      range("rim", 1, 3, 1),
      range("hub", 1, 4, 2),
      range("depth", 1, 3, 1),
      toggle("glass", true),
      toggle("frame", true),
    ],
    build: buildRoseWindow,
  },
  {
    id: "arcade",
    category: "openings",
    roles: [
      { id: "wall", block: "smooth_sandstone" },
      { id: "accent", block: "cut_sandstone" },
    ],
    params: [
      choice("shape", ["round", "pointed", "horseshoe", "segmental"], "round"),
      range("bays", 2, 9, 4),
      range("span", 3, 13, 5),
      range("pier", 1, 4, 2),
      range("legs", 1, 12, 4),
      range("upper", 0, 8, 2),
      range("depth", 1, 6, 2),
      toggle("archivolt", true),
      toggle("cornice", true),
    ],
    build: buildArcade,
  },
  {
    id: "barrel-vault",
    category: "domes",
    roles: ARCH_ROLES("stone_bricks", "polished_andesite", "glass", "stone"),
    params: [
      choice("shape", ["round", "pointed", "segmental"], "round"),
      range("span", 5, 31, 11),
      range("legs", 0, 12, 3),
      range("thickness", 1, 3, 1),
      range("depth", 4, 48, 16),
      range("ribs", 0, 8, 4),
      { kind: "choice", id: "fill", options: ["open"], value: "open", when: () => false },
    ],
    build: buildArch,
  },
  domePreset("hemispherical-dome", "hemisphere", {
    radius: 9,
    drum: 5,
    finial: 0,
    oculus: false,
    lantern: true,
    roles: ["weathered_copper", "smooth_sandstone", "cut_sandstone", "light_blue_stained_glass", "gold_block"],
  }),
  domePreset("onion-dome", "onion", {
    factor: { min: 0.4, max: 2, value: 1.1, step: 0.1 },
    radius: 7,
    drum: 6,
    finial: 5,
    roles: ["light_blue_terracotta", "white_concrete", "gold_block", "yellow_stained_glass", "gold_block"],
  }),
  domePreset("pointed-dome", "pointed", {
    factor: { min: 0.2, max: 1.6, value: 0.7, step: 0.1 },
    radius: 8,
    drum: 4,
    finial: 3,
    lantern: false,
    roles: ["deepslate_tiles", "stone_bricks", "polished_andesite", "glass", "iron_block"],
  }),
  domePreset("saucer-dome", "saucer", {
    factor: { min: 0.2, max: 0.7, value: 0.4, step: 0.05 },
    radius: 12,
    drum: 3,
    finial: 0,
    oculus: true,
    lantern: false,
    roles: ["smooth_quartz", "quartz_bricks", "chiseled_quartz_block", "glass", "gold_block"],
  }),
];
