export type BuildStatus = "DRAFT" | "PUBLISHED" | "HIDDEN" | "BLOCKED";

export interface BuildCategory {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface BuildTag {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface BuildTagLink {
  buildId: string;
  tagId: string;
  tag: BuildTag;
}

export interface BuildAuthor {
  id: string;
  name: string;
  avatarUrl: string | null;
}

export interface Build {
  id: string;
  title: string;
  description: string;
  photos: string[];
  schematicUrl: string | null;
  version: string | null;
  status: BuildStatus;
  publishedAt: string | null;
  downloads: number;
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
  category: BuildCategory | null;
  tags: BuildTagLink[];
  user: BuildAuthor;
  _count: {
    likes: number;
    comments: number;
  };
  isLiked: boolean;
  /** Present only when the request sent an inventory; `null` when the build has no counted blocks. */
  readiness?: BuildReadiness | null;
}

export interface BuildReadiness {
  missingPercent: number;
  missingBlocks: number;
  totalBlocks: number;
}

export type BuildSort =
  | "newest"
  | "oldest"
  | "popular"
  | "unpopular"
  | "downloads"
  | "match";

export interface BuildsQuery {
  page?: number;
  limit?: number;
  search?: string;
  sort?: BuildSort;
  categoryId?: string;
  tags?: string;
  /** `block=count` pairs joined with commas. */
  have?: string;
  maxMissing?: number;
}

export interface BuildBlockUsage {
  block: string;
  builds: number;
}
