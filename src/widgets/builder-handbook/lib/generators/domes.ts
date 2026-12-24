import type { Params } from "../../model/types";
import { centered, flag, num } from "../params";
import { type RevolutionProfile, shellLookup } from "../revolution";
import { VoxelGrid } from "../voxel-grid";

export type DomeStyle = "hemisphere" | "pointed" | "onion" | "saucer";

export const DOME_ROLE = { dome: 0, drum: 1, accent: 2, glass: 3, finial: 4 } as const;

export function domeProfile(
  style: DomeStyle,
  radius: number,
  factor: number,
): RevolutionProfile {
  switch (style) {
    case "pointed": {
      const offset = radius * factor;
      const outer = radius + offset;
      return {
        height: Math.sqrt(outer * outer - offset * offset),
        radiusAt: (y) => Math.sqrt(Math.max(outer * outer - y * y, 0)) - offset,
        baseRadius: radius,
        maxRadius: radius,
      };
    }
    case "saucer": {
      const rise = radius * factor;
      const sphere = (radius * radius + rise * rise) / (2 * rise);
      return {
        height: rise,
        radiusAt: (y) => Math.sqrt(Math.max(sphere ** 2 - (y + sphere - rise) ** 2, 0)),
        baseRadius: radius,
        maxRadius: radius,
      };
    }
    case "onion": {
      const height = radius * 2.1;
      const shape = (t: number) =>
        (1 + factor * Math.sin(Math.PI * t)) * (1 - t) ** 1.3;
      let peak = 0;

      for (let index = 0; index <= 100; index += 1) {
        peak = Math.max(peak, shape(index / 100));
      }

      return {
        height,
        radiusAt: (y) => (radius * shape(y / height)) / peak,
        baseRadius: radius / peak,
        maxRadius: radius,
      };
    }
    default:
      return {
        height: radius,
        radiusAt: (y) => Math.sqrt(Math.max(radius * radius - y * y, 0)),
        baseRadius: radius,
        maxRadius: radius,
      };
  }
}

/** Dome on a cylindrical drum, with optional windows, cornice, oculus, lantern and finial. */
export function buildDome(style: DomeStyle, params: Params): VoxelGrid {
  const radius = num(params, "radius");
  const drum = num(params, "drum");
  const thickness = num(params, "thickness");
  const windows = num(params, "windows");
  const finial = num(params, "finial");
  const cornice = flag(params, "cornice");
  const oculus = flag(params, "oculus");
  const lantern = flag(params, "lantern");
  const profile = domeProfile(style, radius, num(params, "factor"));
  const shell = shellLookup(profile, thickness);
  const base = profile.baseRadius;
  const reach = Math.ceil(Math.max(profile.maxRadius, base + (cornice ? 1 : 0)));
  const size = 2 * reach + 1;
  const domeRows = Math.ceil(profile.height);
  const lanternRows = lantern ? 4 : 0;
  const height = drum + domeRows + lanternRows + finial;
  const grid = new VoxelGrid(size, height, size);
  const windowWidth = 0.8 / Math.max(base, 1);
  const oculusRadius = Math.max(1, radius * 0.18);

  for (let z = 0; z < size; z += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = centered(x, size);
      const dz = centered(z, size);
      const distance = Math.hypot(dx, dz);
      const angle = Math.atan2(dz, dx) + Math.PI;

      for (let row = 0; row < drum; row += 1) {
        const inWall = distance < base + 0.5 && distance >= base + 0.5 - thickness;
        const isCornice = cornice && row === drum - 1 && distance < base + 1.5;

        if (isCornice && (inWall || distance >= base + 0.5)) {
          grid.set(x, row, z, DOME_ROLE.accent);
          continue;
        }

        if (!inWall) {
          continue;
        }

        const sector = (angle * windows) / (2 * Math.PI);
        const offCentre = Math.abs(sector - Math.round(sector)) * ((2 * Math.PI) / windows);
        const isWindow =
          windows > 0 && drum >= 4 && row >= 1 && row <= drum - 3 && offCentre < windowWidth;

        grid.set(x, row, z, isWindow ? DOME_ROLE.glass : DOME_ROLE.drum);
      }

      for (let row = 0; row < domeRows; row += 1) {
        if (shell(distance, row) !== 2) {
          continue;
        }

        const isOculus =
          oculus && distance < oculusRadius && row + 0.5 > profile.height - thickness - 1.5;

        if (!isOculus) {
          grid.set(x, drum + row, z, DOME_ROLE.dome);
        }
      }

      const top = drum + domeRows - 1;

      if (lantern && distance < 1.6) {
        for (let row = 1; row <= 3; row += 1) {
          const isCap = row === 3;
          const isPost = distance > 0.5 && distance < 1.6 && (Math.abs(dx) === Math.abs(dz) || isCap);
          if (isCap && distance < 1.2) {
            grid.set(x, top + row, z, DOME_ROLE.dome);
          } else if (isPost) {
            grid.set(x, top + row, z, DOME_ROLE.accent);
          } else if (!isCap && distance <= 0.5) {
            grid.set(x, top + row, z, DOME_ROLE.glass);
          }
        }
      }

      if (finial > 0 && distance < 0.5) {
        const from = top + 1 + lanternRows;
        for (let row = 0; row < finial; row += 1) {
          grid.set(x, from + row, z, DOME_ROLE.finial);
        }
      }

      if (finial >= 3 && distance > 0.5 && distance < 1.1) {
        grid.set(x, top + lanternRows + finial - 1, z, DOME_ROLE.finial);
      }
    }
  }

  return grid;
}
