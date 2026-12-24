import type { VoxelGrid } from "../lib/voxel-grid";

export type ParamValue = number | string | boolean;
export type Params = Readonly<Record<string, ParamValue>>;

interface ParamBase {
  id: string;
  /** Hides the control when it has no effect for the current values. */
  when?: (params: Params) => boolean;
}

export type ParamDef =
  | (ParamBase & {
      kind: "range";
      min: number;
      max: number;
      step?: number;
      value: number;
    })
  | (ParamBase & { kind: "choice"; options: readonly string[]; value: string })
  | (ParamBase & { kind: "toggle"; value: boolean });

export interface RoleDef {
  id: string;
  block: string;
}

export type CategoryId = "arches" | "openings" | "domes";

export interface Preset {
  id: string;
  category: CategoryId;
  params: readonly ParamDef[];
  /** Block slots; the grid stores the index of the role in this list. */
  roles: readonly RoleDef[];
  build: (params: Params) => VoxelGrid;
}
