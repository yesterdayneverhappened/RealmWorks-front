import { Color } from "three";
import { isTransparentBlock } from "@/entities/schematic/lib/block-colors";
import { blockShape } from "@/entities/schematic/lib/block-shape";
import { isAirName } from "@/entities/schematic/lib/block-state";
import {
  type BlockQuad,
  FACE_DIRECTIONS,
} from "@/entities/schematic/lib/textures/block-models";
import type { TextureLibrary } from "@/entities/schematic/lib/textures/texture-library";
import type { SchematicModel } from "@/entities/schematic/types/schematic";
import { effectiveState, type ViewOptions } from "./build-instances";

export interface MeshBatch {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  colors: Float32Array;
  indices: Uint32Array;
  /** Palette index for every triangle, used for picking. */
  owners: Int32Array;
}

interface CellInfo {
  skip: boolean;
  occluder: boolean;
  /** Full blocks such as glass or water hide faces shared with the same block. */
  selfCull: boolean;
  translucent: boolean;
  name: string;
  quads: BlockQuad[];
  colors: Float32Array;
}

const DIM = 0.3;
const SKIPPED: CellInfo = {
  skip: true,
  occluder: false,
  selfCull: false,
  translucent: false,
  name: "",
  quads: [],
  colors: new Float32Array(0),
};

class MeshBuilder {
  private capacity = 1024;
  private quads = 0;
  private positions = new Float32Array(this.capacity * 12);
  private normals = new Float32Array(this.capacity * 12);
  private uvs = new Float32Array(this.capacity * 8);
  private colors = new Float32Array(this.capacity * 12);
  private indices = new Uint32Array(this.capacity * 6);
  private owners = new Int32Array(this.capacity * 2);

  private grow() {
    this.capacity *= 2;

    const resize = <T extends Float32Array | Uint32Array | Int32Array>(
      source: T,
      perQuad: number,
    ): T => {
      const next = new (source.constructor as new (length: number) => T)(
        this.capacity * perQuad,
      );
      next.set(source);
      return next;
    };

    this.positions = resize(this.positions, 12);
    this.normals = resize(this.normals, 12);
    this.uvs = resize(this.uvs, 8);
    this.colors = resize(this.colors, 12);
    this.indices = resize(this.indices, 6);
    this.owners = resize(this.owners, 2);
  }

  add(
    quad: BlockQuad,
    offset: [number, number, number],
    colors: Float32Array,
    colorOffset: number,
    owner: number,
  ) {
    if (this.quads === this.capacity) {
      this.grow();
    }

    const quadIndex = this.quads;
    const vertex = quadIndex * 4;

    for (let corner = 0; corner < 4; corner += 1) {
      const target = (vertex + corner) * 3;

      this.positions[target] = quad.positions[corner * 3] + offset[0];
      this.positions[target + 1] = quad.positions[corner * 3 + 1] + offset[1];
      this.positions[target + 2] = quad.positions[corner * 3 + 2] + offset[2];
      this.normals[target] = quad.normal[0];
      this.normals[target + 1] = quad.normal[1];
      this.normals[target + 2] = quad.normal[2];
      this.colors[target] = colors[colorOffset];
      this.colors[target + 1] = colors[colorOffset + 1];
      this.colors[target + 2] = colors[colorOffset + 2];
      this.uvs[(vertex + corner) * 2] = quad.uvs[corner * 2];
      this.uvs[(vertex + corner) * 2 + 1] = quad.uvs[corner * 2 + 1];
    }

    const index = quadIndex * 6;
    this.indices[index] = vertex;
    this.indices[index + 1] = vertex + 3;
    this.indices[index + 2] = vertex + 2;
    this.indices[index + 3] = vertex;
    this.indices[index + 4] = vertex + 2;
    this.indices[index + 5] = vertex + 1;
    this.owners[quadIndex * 2] = owner;
    this.owners[quadIndex * 2 + 1] = owner;
    this.quads += 1;
  }

  finish(): MeshBatch {
    const quads = this.quads;

    return {
      positions: this.positions.slice(0, quads * 12),
      normals: this.normals.slice(0, quads * 12),
      uvs: this.uvs.slice(0, quads * 8),
      colors: this.colors.slice(0, quads * 12),
      indices: this.indices.slice(0, quads * 6),
      owners: this.owners.slice(0, quads * 2),
    };
  }
}

function describeCells(
  model: SchematicModel,
  view: ViewOptions,
  library: TextureLibrary,
): CellInfo[] {
  const color = new Color();
  const rgbCache = new Map<string, [number, number, number]>();
  const rgb = (hex: string) => {
    let value = rgbCache.get(hex);

    if (!value) {
      color.set(hex);
      value = [color.r, color.g, color.b];
      rgbCache.set(hex, value);
    }

    return value;
  };

  return model.palette.map((_, index) => {
    const state = effectiveState(model, index, view.overrides);

    if (model.air[index] === 1 || isAirName(state.name) || view.hidden.has(index)) {
      return SKIPPED;
    }

    const translucent = isTransparentBlock(state.name);
    const full = blockShape(state).full;
    const { quads } = library.model(state);
    const shade = view.highlight !== null && !view.highlight.has(index) ? DIM : 1;
    const colors = new Float32Array(quads.length * 3);

    quads.forEach((quad, quadIndex) => {
      const [r, g, b] = rgb(quad.color);
      colors[quadIndex * 3] = r * shade;
      colors[quadIndex * 3 + 1] = g * shade;
      colors[quadIndex * 3 + 2] = b * shade;
    });

    return {
      skip: false,
      occluder: full && !translucent && !state.name.endsWith("_leaves"),
      selfCull: full,
      translucent,
      name: state.name,
      quads,
      colors,
    };
  });
}

export function buildTexturedMesh(
  model: SchematicModel,
  view: ViewOptions,
  library: TextureLibrary,
): { solid: MeshBatch; translucent: MeshBatch } {
  const { width, height, length, blocks } = model;
  const cells = describeCells(model, view, library);
  const minY = Math.max(0, view.minY);
  const maxY = Math.min(height - 1, view.maxY);
  const layerSize = width * length;
  const solid = new MeshBuilder();
  const translucent = new MeshBuilder();
  const offset: [number, number, number] = [0, 0, 0];

  const neighbour = (x: number, y: number, z: number): CellInfo | null => {
    if (x < 0 || z < 0 || x >= width || z >= length || y < minY || y > maxY) {
      return null;
    }

    return cells[blocks[y * layerSize + z * width + x]];
  };

  for (let y = minY; y <= maxY; y += 1) {
    for (let z = 0; z < length; z += 1) {
      for (let x = 0; x < width; x += 1) {
        const paletteIndex = blocks[y * layerSize + z * width + x];
        const cell = cells[paletteIndex];

        if (cell.skip) {
          continue;
        }

        const builder = cell.translucent ? translucent : solid;
        offset[0] = x - width / 2;
        offset[1] = y - height / 2;
        offset[2] = z - length / 2;

        cell.quads.forEach((quad, quadIndex) => {
          if (quad.cull !== -1) {
            const [dx, dy, dz] = FACE_DIRECTIONS[quad.cull];
            const next = neighbour(x + dx, y + dy, z + dz);

            if (
              next &&
              !next.skip &&
              (next.occluder || (cell.selfCull && next.name === cell.name))
            ) {
              return;
            }
          }

          builder.add(quad, offset, cell.colors, quadIndex * 3, paletteIndex);
        });
      }
    }
  }

  return { solid: solid.finish(), translucent: translucent.finish() };
}
