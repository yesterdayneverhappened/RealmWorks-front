import type { ParamDef, Params } from "../model/types";

export const num = (params: Params, id: string) => Number(params[id] ?? 0);
export const flag = (params: Params, id: string) => params[id] === true;
export const pick = (params: Params, id: string) => String(params[id] ?? "");

export function defaultParams(defs: readonly ParamDef[]): Params {
  return Object.fromEntries(defs.map((def) => [def.id, def.value]));
}

export function randomParams(defs: readonly ParamDef[]): Params {
  return Object.fromEntries(
    defs.map((def) => {
      if (def.kind === "range") {
        const step = def.step ?? 1;
        const steps = Math.round((def.max - def.min) / step);
        const value = def.min + Math.round(Math.random() * steps) * step;
        return [def.id, Number(value.toFixed(2))];
      }

      if (def.kind === "choice") {
        return [def.id, def.options[Math.floor(Math.random() * def.options.length)]];
      }

      return [def.id, Math.random() < 0.5];
    }),
  );
}

/** Coordinate of a cell centre relative to the middle of a run of `size` cells. */
export const centered = (index: number, size: number) => index - (size - 1) / 2;
