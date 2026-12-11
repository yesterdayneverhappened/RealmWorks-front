import { apiClient } from "@/shared/api";
import { parseSchematic } from "../lib/parse-schematic";
import type { SchematicFile } from "../types/schematic";

const DEFAULT_EXTENSIONS = {
  litematic: "litematic",
  sponge: "schem",
  legacy: "schematic",
} as const;

export async function getSchematic(buildId: string): Promise<SchematicFile> {
  const { data, headers } = await apiClient.get<ArrayBuffer>(
    `/builds/${buildId}/schematic`,
    { responseType: "arraybuffer" },
  );
  const model = await parseSchematic(data);
  const header = headers["x-schematic-format"];

  return {
    model,
    bytes: data,
    extension:
      typeof header === "string" && /^[a-z0-9]+$/i.test(header)
        ? header.toLowerCase()
        : DEFAULT_EXTENSIONS[model.format],
  };
}
