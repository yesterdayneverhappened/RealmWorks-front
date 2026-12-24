import type { Params } from "../../model/types";
import {
  type ArchProfile,
  type ArchShape,
  crownHeight,
  discOffsets,
  inOpening,
} from "../arch-profile";
import { centered, flag, num, pick } from "../params";
import { VoxelGrid } from "../voxel-grid";

export const ARCH_ROLE = { ring: 0, accent: 1, fill: 2, wall: 3 } as const;

/** Default tuning per shape when a preset has no slider for it. */
export const SHAPE_FACTOR: Record<ArchShape, number> = {
  round: 0,
  pointed: 1,
  segmental: 0.45,
  horseshoe: 0.4,
  ogee: 1.5,
  trefoil: 0,
};

function profileFor(params: Params, span: number): ArchProfile {
  const shape = pick(params, "shape") as ArchShape;

  return {
    shape,
    halfWidth: span / 2,
    legs: num(params, "legs"),
    factor: params.factor === undefined ? SHAPE_FACTOR[shape] : num(params, "factor"),
  };
}

/** Single arch, window or vault: a ring around an opening, extruded through the depth. */
export function buildArch(params: Params): VoxelGrid {
  const span = num(params, "span");
  const thickness = num(params, "thickness");
  const depth = num(params, "depth");
  const fill = pick(params, "fill");
  const keystone = flag(params, "keystone");
  const trim = flag(params, "trim");
  const wall = flag(params, "wall");
  const mullion = flag(params, "mullion") && fill !== "open";
  const ribs = num(params, "ribs");
  const profile = profileFor(params, span);
  const crown = crownHeight(profile);
  const margin = wall ? 2 : 0;
  const width = span + 2 * thickness + 2 * margin;
  const height = Math.ceil(profile.legs + crown + thickness) + (wall ? 1 : 0);
  const grid = new VoxelGrid(width, height, depth);
  const offsets = discOffsets(thickness);
  const springRow = Math.floor(profile.legs) - 1;

  for (let row = 0; row < height; row += 1) {
    const y = row + 0.5;

    for (let column = 0; column < width; column += 1) {
      const x = centered(column, width);

      if (inOpening(profile, x, y)) {
        if (mullion && Math.abs(x) < 0.6 && y < profile.legs + crown * 0.55) {
          grid.extrude(column, row, ARCH_ROLE.ring);
        } else if (fill !== "open") {
          const middle = Math.floor(depth / 2);
          grid.extrude(column, row, ARCH_ROLE.fill, middle, middle + 1);
        }
        continue;
      }

      const isRing = offsets.some(([dx, dy]) => inOpening(profile, x + dx, y + dy));

      if (!isRing) {
        if (wall) {
          grid.extrude(column, row, ARCH_ROLE.wall);
        }
        continue;
      }

      const isKeystone = keystone && Math.abs(x) < 1 && y > profile.legs + crown;
      const isTrim = trim && (row === 0 || row === springRow);

      for (let z = 0; z < depth; z += 1) {
        const isRib = ribs > 0 && (z % ribs === 0 || z === depth - 1);
        grid.set(
          column,
          row,
          z,
          isKeystone || isTrim || isRib ? ARCH_ROLE.accent : ARCH_ROLE.ring,
        );
      }
    }
  }

  return grid;
}

export const PORTAL_ROLE = { arch: 0, band: 1, wall: 2, door: 3, tympanum: 4 } as const;

/** Recessed portal: each order steps one block back and one block narrower; the facade is the highest `z`. */
export function buildPortal(params: Params): VoxelGrid {
  const span = num(params, "span");
  const orders = num(params, "orders");
  const legs = num(params, "legs");
  const wall = flag(params, "wall");
  const door = flag(params, "door");
  const tympanum = flag(params, "tympanum");
  const shape = pick(params, "shape") as ArchShape;
  const factor = SHAPE_FACTOR[shape];
  const outerSpan = span + 2 * orders;
  const outer: ArchProfile = { shape, halfWidth: outerSpan / 2, legs, factor };
  const margin = wall ? 3 : 0;
  const width = outerSpan + 2 + 2 * margin;
  const height = Math.ceil(legs + crownHeight(outer) + 1) + (wall ? 2 : 0);
  const depth = orders + 1;
  const grid = new VoxelGrid(width, height, depth);
  const ring = discOffsets(1);

  for (let z = 0; z < depth; z += 1) {
    const order = z;
    const profile: ArchProfile = {
      shape,
      halfWidth: (span + 2 * order) / 2,
      legs,
      factor,
    };
    const isBack = order === 0;

    for (let row = 0; row < height; row += 1) {
      const y = row + 0.5;

      for (let column = 0; column < width; column += 1) {
        const x = centered(column, width);

        if (inOpening(profile, x, y)) {
          if (isBack && y >= legs && tympanum) {
            grid.set(column, row, z, PORTAL_ROLE.tympanum);
          } else if (isBack && y < legs && door) {
            grid.set(column, row, z, PORTAL_ROLE.door);
          }
          continue;
        }

        if (ring.some(([dx, dy]) => inOpening(profile, x + dx, y + dy))) {
          const banded = y >= legs && order % 2 === 0;
          grid.set(column, row, z, banded ? PORTAL_ROLE.band : PORTAL_ROLE.arch);
        } else if (wall) {
          grid.set(column, row, z, PORTAL_ROLE.wall);
        }
      }
    }
  }

  return grid;
}

export const ARCADE_ROLE = { wall: 0, accent: 1 } as const;

/** Row of identical arches separated by piers, with an optional upper wall and cornice. */
export function buildArcade(params: Params): VoxelGrid {
  const bays = num(params, "bays");
  const span = num(params, "span");
  const pier = num(params, "pier");
  const depth = num(params, "depth");
  const upper = num(params, "upper");
  const archivolt = flag(params, "archivolt");
  const cornice = flag(params, "cornice");
  const profile = profileFor(params, span);
  const period = span + pier;
  const width = bays * span + (bays + 1) * pier;
  const height =
    Math.ceil(profile.legs + crownHeight(profile) + 1 + upper) + (cornice ? 1 : 0);
  const grid = new VoxelGrid(width, height, depth);

  const isOpen = (column: number, row: number) => {
    const offset = column - pier;
    const bay = Math.floor(offset / period);
    const within = offset - bay * period;

    if (bay < 0 || bay >= bays || within >= span || row < 0) {
      return false;
    }

    return inOpening(profile, centered(within, span), row + 0.5);
  };

  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      if (isOpen(column, row)) {
        continue;
      }

      const outline =
        archivolt &&
        [-1, 0, 1].some((dy) =>
          [-1, 0, 1].some((dx) => isOpen(column + dx, row + dy)),
        );
      const isCornice = cornice && row === height - 1;

      grid.extrude(
        column,
        row,
        outline || isCornice ? ARCADE_ROLE.accent : ARCADE_ROLE.wall,
      );
    }
  }

  return grid;
}

export const ROSE_ROLE = { tracery: 0, hub: 1, glass: 2, glassAlt: 3, wall: 4 } as const;

/** Circular window with radial tracery, built in the front plane. */
export function buildRoseWindow(params: Params): VoxelGrid {
  const radius = num(params, "radius");
  const spokes = num(params, "spokes");
  const rim = num(params, "rim");
  const hub = num(params, "hub");
  const depth = num(params, "depth");
  const pattern = pick(params, "pattern");
  const glass = flag(params, "glass");
  const frame = flag(params, "frame");
  const margin = frame ? 2 : 0;
  const size = 2 * radius + 1 + 2 * margin;
  const grid = new VoxelGrid(size, size, depth);
  const step = (2 * Math.PI) / spokes;
  const lobeCentre = radius * 0.62;
  const lobeRadius = Math.min(radius * 0.3, lobeCentre * Math.sin(step / 2) * 0.95);

  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      const x = centered(column, size);
      const y = centered(row, size);
      const distance = Math.hypot(x, y);

      if (distance >= radius + 0.5) {
        if (frame) {
          grid.extrude(column, row, ROSE_ROLE.wall);
        }
        continue;
      }

      const angle = Math.atan2(y, x) + Math.PI;
      const sector = Math.floor(angle / step);
      const within = angle - sector * step;
      const spokeGap = distance * Math.sin(Math.min(within, step - within));
      let role: number | null = null;

      if (distance >= radius + 0.5 - rim) {
        role = ROSE_ROLE.tracery;
      } else if (distance < hub + 0.5) {
        role = ROSE_ROLE.hub;
      } else if (spokeGap < 0.55) {
        role = ROSE_ROLE.tracery;
      } else if (pattern === "wheel" && Math.abs(distance - radius * 0.55) < 0.55) {
        role = ROSE_ROLE.tracery;
      } else if (pattern === "petals") {
        const lobeAngle = sector * step + step / 2 - Math.PI;
        const lobeX = Math.cos(lobeAngle) * lobeCentre;
        const lobeY = Math.sin(lobeAngle) * lobeCentre;

        if (Math.abs(Math.hypot(x - lobeX, y - lobeY) - lobeRadius) < 0.55) {
          role = ROSE_ROLE.tracery;
        }
      }

      if (role === null && glass) {
        role = sector % 2 === 0 ? ROSE_ROLE.glass : ROSE_ROLE.glassAlt;
      }

      if (role !== null) {
        const isGlass = role === ROSE_ROLE.glass || role === ROSE_ROLE.glassAlt;
        const middle = Math.floor(depth / 2);
        grid.extrude(column, row, role, isGlass ? middle : 0, isGlass ? middle + 1 : depth);
      }
    }
  }

  return grid;
}
