import type { BlockState } from "../../types/schematic";
import { blockColor } from "../block-colors";
import { blockShape } from "../block-shape";
import { blockStateKey, shortBlockName } from "../block-state";

/** Atlas coordinates of one texture; `v0` is the top edge of the image. */
export interface AtlasRect {
  u0: number;
  u1: number;
  v0: number;
  v1: number;
}

export interface BlockQuad {
  /** Corners in block units ordered top-left, top-right, bottom-right, bottom-left seen from the front. */
  positions: Float32Array;
  uvs: Float32Array;
  normal: [number, number, number];
  /** Index into FACE_DIRECTIONS of the neighbour that hides this face, or -1. */
  cull: number;
  /** Hex colour multiplied with the texture. */
  color: string;
}

export interface BlockModel {
  quads: BlockQuad[];
}

type Vec3 = [number, number, number];

export const FACE_DIRECTIONS: readonly Vec3[] = [
  [0, -1, 0],
  [0, 1, 0],
  [0, 0, -1],
  [0, 0, 1],
  [-1, 0, 0],
  [1, 0, 0],
];

const FACE_NAMES = ["down", "up", "north", "south", "west", "east"] as const;
type FaceName = (typeof FACE_NAMES)[number];

interface ModelFace {
  uv?: number[];
  texture?: string;
  cullface?: string;
  rotation?: number;
  tintindex?: number;
}

interface ElementRotation {
  origin?: number[];
  axis?: string;
  angle?: number;
  rescale?: boolean;
}

interface ModelElement {
  from: number[];
  to: number[];
  rotation?: ElementRotation;
  faces?: Partial<Record<string, ModelFace>>;
}

interface ModelJson {
  parent?: string;
  textures?: Record<string, string>;
  elements?: ModelElement[];
}

interface ModelRef {
  model: string;
  x?: number;
  y?: number;
}

type Condition = Record<string, unknown>;

interface BlockStateJson {
  variants?: Record<string, ModelRef | ModelRef[]>;
  multipart?: { when?: Condition; apply: ModelRef | ModelRef[] }[];
}

interface ResolvedModel {
  elements: ModelElement[] | null;
  textures: Record<string, string>;
}

const WHITE = "#ffffff";
const WATER_TINT = "#3f76e4";
const SHAPE_SUFFIX =
  /(_stairs|_slab|_wall|_fence_gate|_fence|_button|_pressure_plate|_wall_hanging_sign|_hanging_sign|_wall_sign|_sign|_trapdoor|_door|_carpet|_pane|_wall_banner|_banner)$/;

function tintFor(name: string): string {
  const short = shortBlockName(name);

  if (short === "spruce_leaves") return "#619961";
  if (short === "birch_leaves") return "#80a755";
  if (short === "mangrove_leaves") return "#8db127";
  if (short.endsWith("_leaves") || short === "vine") return "#59ae30";
  if (short === "redstone_wire") return "#c81e1e";
  if (short === "lily_pad") return "#208030";
  if (short.includes("water")) return WATER_TINT;
  if (short.endsWith("_stem")) return "#d6c43a";

  return "#91bd59";
}

function first(value: ModelRef | ModelRef[]): ModelRef | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function matchesVariant(key: string, properties: Record<string, string>) {
  if (key === "" || key === "normal") {
    return true;
  }

  return key.split(",").every((pair) => {
    const [property, value] = pair.split("=");
    const actual = properties[property];
    return actual === undefined || actual === value;
  });
}

function matchesWhen(
  when: Condition | undefined,
  properties: Record<string, string>,
): boolean {
  if (!when) {
    return true;
  }

  if (Array.isArray(when.OR)) {
    return when.OR.some((condition: Condition) => matchesWhen(condition, properties));
  }

  if (Array.isArray(when.AND)) {
    return when.AND.every((condition: Condition) => matchesWhen(condition, properties));
  }

  return Object.entries(when).every(([property, expected]) => {
    const options = String(expected).split("|");
    const actual = properties[property];

    return actual === undefined
      ? options.includes("false") || options.includes("none")
      : options.includes(actual);
  });
}

function steps(degrees: number | undefined) {
  return ((Math.round((degrees ?? 0) / 90) % 4) + 4) % 4;
}

function rotateVariant(point: Vec3, x: number, y: number, center: number): Vec3 {
  let [px, py, pz] = [point[0] - center, point[1] - center, point[2] - center];

  for (let index = 0; index < x; index += 1) {
    [py, pz] = [pz, -py];
  }

  for (let index = 0; index < y; index += 1) {
    [px, pz] = [-pz, px];
  }

  return [px + center, py + center, pz + center];
}

function rotateElement(point: Vec3, rotation: ElementRotation, isVector: boolean): Vec3 {
  const angle = ((rotation.angle ?? 0) * Math.PI) / 180;

  if (angle === 0) {
    return point;
  }

  const origin = isVector ? [0, 0, 0] : (rotation.origin ?? [8, 8, 8]);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const scale = rotation.rescale && !isVector ? 1 / Math.max(Math.abs(cos), 0.0001) : 1;
  let x = point[0] - origin[0];
  let y = point[1] - origin[1];
  let z = point[2] - origin[2];

  if (rotation.axis === "x") {
    [y, z] = [(y * cos - z * sin) * scale, (y * sin + z * cos) * scale];
  } else if (rotation.axis === "z") {
    [x, y] = [(x * cos - y * sin) * scale, (x * sin + y * cos) * scale];
  } else {
    [x, z] = [(x * cos + z * sin) * scale, (-x * sin + z * cos) * scale];
  }

  return [x + origin[0], y + origin[1], z + origin[2]];
}

function faceCorners(face: FaceName, from: number[], to: number[]): Vec3[] {
  const [fx, fy, fz] = from;
  const [tx, ty, tz] = to;

  switch (face) {
    case "north":
      return [[tx, ty, fz], [fx, ty, fz], [fx, fy, fz], [tx, fy, fz]];
    case "south":
      return [[fx, ty, tz], [tx, ty, tz], [tx, fy, tz], [fx, fy, tz]];
    case "west":
      return [[fx, ty, fz], [fx, ty, tz], [fx, fy, tz], [fx, fy, fz]];
    case "east":
      return [[tx, ty, tz], [tx, ty, fz], [tx, fy, fz], [tx, fy, tz]];
    case "up":
      return [[fx, ty, fz], [tx, ty, fz], [tx, ty, tz], [fx, ty, tz]];
    default:
      return [[fx, fy, tz], [tx, fy, tz], [tx, fy, fz], [fx, fy, fz]];
  }
}

function defaultUv(face: FaceName, from: number[], to: number[]): number[] {
  const [fx, fy, fz] = from;
  const [tx, ty, tz] = to;

  switch (face) {
    case "north":
      return [16 - tx, 16 - ty, 16 - fx, 16 - fy];
    case "south":
      return [fx, 16 - ty, tx, 16 - fy];
    case "west":
      return [fz, 16 - ty, tz, 16 - fy];
    case "east":
      return [16 - tz, 16 - ty, 16 - fz, 16 - fy];
    case "up":
      return [fx, fz, tx, tz];
    default:
      return [fx, 16 - tz, tx, 16 - fz];
  }
}

function touchesCell(face: FaceName, from: number[], to: number[]) {
  switch (face) {
    case "down":
      return from[1] === 0;
    case "up":
      return to[1] === 16;
    case "north":
      return from[2] === 0;
    case "south":
      return to[2] === 16;
    case "west":
      return from[0] === 0;
    default:
      return to[0] === 16;
  }
}

function directionIndex(vector: Vec3) {
  return FACE_DIRECTIONS.findIndex(
    (direction) =>
      Math.abs(direction[0] - vector[0]) < 0.01 &&
      Math.abs(direction[1] - vector[1]) < 0.01 &&
      Math.abs(direction[2] - vector[2]) < 0.01,
  );
}

interface QuadInput {
  face: FaceName;
  from: number[];
  to: number[];
  uv: number[];
  uvRotation: number;
  rect: AtlasRect;
  color: string;
  cullface: string | undefined;
  rotation: ElementRotation | undefined;
  variantX: number;
  variantY: number;
}

function makeQuad(input: QuadInput): BlockQuad {
  const corners = faceCorners(input.face, input.from, input.to);
  const [u1, v1, u2, v2] = input.uv;
  const uvCorners = [
    [u1, v1],
    [u2, v1],
    [u2, v2],
    [u1, v2],
  ];
  const shift = (4 - steps(input.uvRotation)) % 4;
  const positions = new Float32Array(12);
  const uvs = new Float32Array(8);
  const { rect } = input;

  corners.forEach((corner, index) => {
    const rotated = rotateVariant(
      input.rotation ? rotateElement(corner, input.rotation, false) : corner,
      input.variantX,
      input.variantY,
      8,
    );
    const [mu, mv] = uvCorners[(index + shift) % 4];

    positions[index * 3] = rotated[0] / 16;
    positions[index * 3 + 1] = rotated[1] / 16;
    positions[index * 3 + 2] = rotated[2] / 16;
    uvs[index * 2] = rect.u0 + (mu / 16) * (rect.u1 - rect.u0);
    uvs[index * 2 + 1] = rect.v0 + (mv / 16) * (rect.v1 - rect.v0);
  });

  const baseNormal = FACE_DIRECTIONS[FACE_NAMES.indexOf(input.face)];
  const normal = rotateVariant(
    input.rotation ? rotateElement(baseNormal, input.rotation, true) : baseNormal,
    input.variantX,
    input.variantY,
    0,
  );
  const cullIndex = input.cullface
    ? FACE_NAMES.indexOf(input.cullface as FaceName)
    : -1;

  return {
    positions,
    uvs,
    normal,
    cull:
      cullIndex === -1
        ? -1
        : directionIndex(
            rotateVariant(FACE_DIRECTIONS[cullIndex], input.variantX, input.variantY, 0),
          ),
    color: input.color,
  };
}

function normalizeModelRef(ref: string): string | null {
  const path = ref.replace(/^minecraft:/, "");

  if (path.startsWith("builtin/") || path.includes(":")) {
    return null;
  }

  return path.includes("/") ? path : `block/${path}`;
}

function normalizeTextureRef(ref: string): string {
  const path = ref.replace(/^minecraft:/, "");
  return path.includes("/") ? path : `block/${path}`;
}

export class BlockModelResolver {
  private readonly json = new Map<string, unknown>();
  private readonly resolved = new Map<string, ResolvedModel>();
  private readonly models = new Map<string, BlockModel>();
  private readonly decoder = new TextDecoder();

  constructor(
    private readonly files: ReadonlyMap<string, Uint8Array>,
    private readonly rects: ReadonlyMap<string, AtlasRect>,
    private readonly white: AtlasRect,
  ) {}

  model(state: BlockState): BlockModel {
    const key = blockStateKey(state);
    const cached = this.models.get(key);

    if (cached) {
      return cached;
    }

    const refs = this.modelRefs(state);
    const quads: BlockQuad[] = [];
    let particle: string | null = null;

    for (const ref of refs) {
      const model = this.resolveModel(ref.model);

      particle ??= this.textureId(model.textures, "#particle");

      for (const element of model.elements ?? []) {
        this.addElement(quads, element, model.textures, ref, state.name);
      }
    }

    const result = { quads: quads.length > 0 ? quads : this.fallback(state, particle) };
    this.models.set(key, result);
    return result;
  }

  private readJson<T>(path: string): T | null {
    if (this.json.has(path)) {
      return this.json.get(path) as T | null;
    }

    const bytes = this.files.get(path);
    let value: unknown = null;

    if (bytes) {
      try {
        value = JSON.parse(this.decoder.decode(bytes));
      } catch {
        value = null;
      }
    }

    this.json.set(path, value);
    return value as T | null;
  }

  private modelRefs(state: BlockState): ModelRef[] {
    if (!state.name.startsWith("minecraft:")) {
      return [];
    }

    const json = this.readJson<BlockStateJson>(
      `blockstates/${shortBlockName(state.name)}.json`,
    );

    if (!json) {
      return [];
    }

    if (json.variants) {
      for (const [key, value] of Object.entries(json.variants)) {
        if (matchesVariant(key, state.properties)) {
          const ref = first(value);
          return ref ? [ref] : [];
        }
      }

      return [];
    }

    return (json.multipart ?? [])
      .filter((part) => matchesWhen(part.when, state.properties))
      .map((part) => first(part.apply))
      .filter((ref): ref is ModelRef => Boolean(ref?.model));
  }

  private resolveModel(ref: string): ResolvedModel {
    const cached = this.resolved.get(ref);

    if (cached) {
      return cached;
    }

    let textures: Record<string, string> = {};
    let elements: ModelElement[] | null = null;
    let current = normalizeModelRef(ref);

    for (let depth = 0; current && depth < 16; depth += 1) {
      const json = this.readJson<ModelJson>(`models/${current}.json`);

      if (!json) {
        break;
      }

      textures = { ...json.textures, ...textures };
      elements ??= json.elements ?? null;
      current = json.parent ? normalizeModelRef(json.parent) : null;
    }

    const result = { elements, textures };
    this.resolved.set(ref, result);
    return result;
  }

  private textureId(textures: Record<string, string>, ref: string): string | null {
    let value: string | undefined = ref;

    for (let depth = 0; value?.startsWith("#") && depth < 16; depth += 1) {
      value = textures[value.slice(1)];
    }

    return value && !value.startsWith("#") ? normalizeTextureRef(value) : null;
  }

  private addElement(
    quads: BlockQuad[],
    element: ModelElement,
    textures: Record<string, string>,
    ref: ModelRef,
    name: string,
  ) {
    for (const face of FACE_NAMES) {
      const definition = element.faces?.[face];

      if (!definition?.texture) {
        continue;
      }

      const textureId = this.textureId(textures, definition.texture);
      const rect = textureId ? this.rects.get(textureId) : undefined;

      quads.push(
        makeQuad({
          face,
          from: element.from,
          to: element.to,
          uv: definition.uv ?? defaultUv(face, element.from, element.to),
          uvRotation: definition.rotation ?? 0,
          rect: rect ?? this.white,
          color: rect
            ? definition.tintindex === undefined
              ? WHITE
              : tintFor(name)
            : blockColor(name),
          cullface: definition.cullface,
          rotation: element.rotation,
          variantX: steps(ref.x),
          variantY: steps(ref.y),
        }),
      );
    }
  }

  private guessTexture(name: string, face: FaceName): string | null {
    const short = shortBlockName(name);
    const stripped = short.replace(SHAPE_SUFFIX, "");
    const side = [
      short,
      `${short}_side`,
      stripped,
      `${stripped}s`,
      `${stripped}_planks`,
      `${stripped}_block`,
      `${stripped}_side`,
    ];
    const top = [`${short}_top`, `${short}_end`, `${stripped}_top`, `${stripped}_end`];
    const candidates =
      face === "up"
        ? [...top, ...side]
        : face === "down"
          ? [`${short}_bottom`, `${stripped}_bottom`, ...top, ...side]
          : side;

    return (
      candidates.map((candidate) => `block/${candidate}`).find((id) => this.rects.has(id)) ??
      null
    );
  }

  /** Entity-rendered blocks and unknown blocks fall back to the simplified box shapes. */
  private fallback(state: BlockState, particle: string | null): BlockQuad[] {
    const short = shortBlockName(state.name);
    const liquid =
      short === "water" ? "block/water_still" : short === "lava" ? "block/lava_still" : null;
    const quads: BlockQuad[] = [];

    for (const box of blockShape(state).boxes) {
      const from = [box[0] * 16, box[1] * 16, box[2] * 16];
      const to = [box[3] * 16, box[4] * 16, box[5] * 16];

      for (const face of FACE_NAMES) {
        const textureId =
          liquid ?? (particle && this.rects.has(particle) ? particle : this.guessTexture(state.name, face));
        const rect = textureId ? this.rects.get(textureId) : undefined;

        quads.push(
          makeQuad({
            face,
            from,
            to,
            uv: defaultUv(face, from, to),
            uvRotation: 0,
            rect: rect ?? this.white,
            color: rect ? (short === "water" ? WATER_TINT : WHITE) : blockColor(state.name),
            cullface: touchesCell(face, from, to) ? face : undefined,
            rotation: undefined,
            variantX: 0,
            variantY: 0,
          }),
        );
      }
    }

    return quads;
  }
}
