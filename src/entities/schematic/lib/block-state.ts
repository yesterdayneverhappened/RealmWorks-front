import type { BlockState } from "../types/schematic";

const AIR_NAMES = new Set([
  "minecraft:air",
  "minecraft:cave_air",
  "minecraft:void_air",
  "minecraft:structure_void",
]);

export function normalizeBlockName(value: string): string {
  const name = value.trim().toLowerCase().replace(/\s+/g, "_");

  if (!name) {
    return "";
  }

  return name.includes(":") ? name : `minecraft:${name}`;
}

export function parseBlockStateString(value: string): BlockState {
  const open = value.indexOf("[");

  if (open === -1) {
    return { name: normalizeBlockName(value), properties: {} };
  }

  const properties: Record<string, string> = {};
  const body = value.slice(open + 1, value.lastIndexOf("]"));

  for (const pair of body.split(",")) {
    const [key, propertyValue] = pair.split("=");

    if (key && propertyValue !== undefined) {
      properties[key.trim()] = propertyValue.trim();
    }
  }

  return { name: normalizeBlockName(value.slice(0, open)), properties };
}

export function blockStateKey(state: BlockState): string {
  const keys = Object.keys(state.properties).sort();

  if (keys.length === 0) {
    return state.name;
  }

  return `${state.name}[${keys.map((key) => `${key}=${state.properties[key]}`).join(",")}]`;
}

export function isAirName(name: string): boolean {
  return AIR_NAMES.has(name);
}

export function shortBlockName(name: string): string {
  return name.replace(/^minecraft:/, "");
}

export function prettyBlockName(name: string): string {
  return shortBlockName(name)
    .split("_")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}
