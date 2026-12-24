export type ArchShape =
  | "round"
  | "pointed"
  | "segmental"
  | "horseshoe"
  | "ogee"
  | "trefoil";

export interface ArchProfile {
  shape: ArchShape;
  /** Half of the opening width, in blocks. */
  halfWidth: number;
  /** Height of the straight jambs below the springing line. */
  legs: number;
  /**
   * Shape tuning: centre offset for pointed arches, rise for segmental,
   * raise of the circle for horseshoe and crown height for ogee — all relative to `halfWidth`.
   */
  factor: number;
}

export function legHalfWidth({ shape, halfWidth, factor }: ArchProfile): number {
  if (shape === "horseshoe") {
    const raise = halfWidth * factor;
    return Math.sqrt(Math.max(halfWidth * halfWidth - raise * raise, 0.25));
  }

  return halfWidth;
}

/** Height of the curved part above the springing line. */
export function crownHeight({ shape, halfWidth: w, factor }: ArchProfile): number {
  switch (shape) {
    case "pointed": {
      const offset = w * factor;
      return Math.sqrt((w + offset) ** 2 - offset ** 2);
    }
    case "segmental":
      return w * factor;
    case "horseshoe":
      return w * factor + w;
    case "ogee":
      return w * factor;
    case "trefoil":
      return w * 1.1;
    default:
      return w;
  }
}

/** Whether a point of the front plane is inside the opening; `y` is measured from the ground. */
export function inOpening(profile: ArchProfile, x: number, y: number): boolean {
  if (y < 0) {
    return false;
  }

  const { shape, halfWidth: w, legs, factor } = profile;
  const ax = Math.abs(x);

  if (y < legs) {
    return ax < legHalfWidth(profile);
  }

  const yc = y - legs;

  switch (shape) {
    case "pointed": {
      const offset = w * factor;
      return (ax + offset) ** 2 + yc * yc < (w + offset) ** 2;
    }
    case "segmental": {
      const rise = w * factor;
      const radius = (w * w + rise * rise) / (2 * rise);
      return ax * ax + (yc + radius - rise) ** 2 < radius * radius;
    }
    case "horseshoe": {
      const raise = w * factor;
      return ax * ax + (yc - raise) ** 2 < w * w;
    }
    case "ogee": {
      const crown = w * factor;

      if (yc >= crown) {
        return false;
      }

      return ax < (w * (1 + Math.cos((Math.PI * yc) / crown))) / 2;
    }
    case "trefoil": {
      const lobe = w / 2;
      const top = w * 0.6;
      return (
        (ax - lobe) ** 2 + yc * yc < lobe * lobe ||
        ax * ax + (yc - top) ** 2 < lobe * lobe ||
        (ax < lobe && yc < top)
      );
    }
    default:
      return ax * ax + yc * yc < w * w;
  }
}

/** Integer offsets inside a disc, used to find cells within `radius` of an edge. */
export function discOffsets(radius: number): [number, number][] {
  const offsets: [number, number][] = [];
  const limit = Math.ceil(radius);

  for (let dy = -limit; dy <= limit; dy += 1) {
    for (let dx = -limit; dx <= limit; dx += 1) {
      if ((dx !== 0 || dy !== 0) && dx * dx + dy * dy <= radius * radius + 0.01) {
        offsets.push([dx, dy]);
      }
    }
  }

  return offsets;
}
