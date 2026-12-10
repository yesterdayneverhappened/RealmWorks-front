import type { BuildStatus } from "./build";

export interface CreateBuildPayload {
  title: string;
  description: string;
  photos: string[];
  schematicUrl: string;
  categoryId: string;
  version: string;
  tags: string[];
  status: Extract<BuildStatus, "PUBLISHED" | "DRAFT">;
}
