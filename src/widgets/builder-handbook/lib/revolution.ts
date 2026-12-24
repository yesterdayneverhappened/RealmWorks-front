import { discOffsets } from "./arch-profile";

/** Solid of revolution around the vertical axis, described by its radius at each height. */
export interface RevolutionProfile {
  height: number;
  /** Radius at height `y` above the base; zero or less is outside. */
  radiusAt: (y: number) => number;
  /** Radius at the base, which continues downward so the shell gets no floor. */
  baseRadius: number;
  maxRadius: number;
}

const RADIUS_STEP = 0.25;

function isSolid(profile: RevolutionProfile, distance: number, y: number) {
  if (y < 0) {
    return distance < profile.baseRadius;
  }

  if (y >= profile.height) {
    return false;
  }

  return distance < profile.radiusAt(y);
}

/**
 * Precomputes which `(distance, row)` pairs belong to a shell of the given thickness,
 * so voxelising a large dome stays cheap.
 */
export function shellLookup(profile: RevolutionProfile, thickness: number) {
  const rows = Math.ceil(profile.height);
  const columns = Math.ceil((profile.maxRadius + 1) / RADIUS_STEP) + 1;
  const table = new Uint8Array(rows * columns);
  const offsets = discOffsets(thickness);

  for (let row = 0; row < rows; row += 1) {
    const y = row + 0.5;

    for (let column = 0; column < columns; column += 1) {
      const distance = column * RADIUS_STEP;

      if (!isSolid(profile, distance, y)) {
        continue;
      }

      const nearEdge = offsets.some(
        ([dx, dy]) => !isSolid(profile, Math.abs(distance + dx), y + dy),
      );

      table[row * columns + column] = nearEdge ? 2 : 1;
    }
  }

  /** 0 outside, 1 solid interior, 2 shell. */
  return (distance: number, row: number) => {
    if (row < 0 || row >= rows) {
      return 0;
    }

    const column = Math.round(distance / RADIUS_STEP);
    return column < columns ? table[row * columns + column] : 0;
  };
}
