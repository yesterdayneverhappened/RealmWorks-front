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
}

export type BuildSort =
  | "newest"
  | "oldest"
  | "popular"
  | "unpopular"
  | "downloads";

export interface BuildsQuery {
  page?: number;
  limit?: number;
  search?: string;
  sort?: BuildSort;
  categoryId?: string;
  tags?: string;
}
