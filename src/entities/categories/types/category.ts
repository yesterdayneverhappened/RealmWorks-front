export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface CategorySummary extends Category {
  buildsCount: number;
  coverPhoto: string | null;
}

export interface CategoryTag {
  name: string;
  slug: string;
  count: number;
}

export interface CategoryDetails extends CategorySummary {
  stats: {
    downloads: number;
    creators: number;
  };
  topTags: CategoryTag[];
}
