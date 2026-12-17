import type { BuildSort } from "@/entities/builds/types/build";

interface CategoryHrefOptions {
  sort?: BuildSort;
  tag?: string;
}

export function categoryHref(slug: string, { sort, tag }: CategoryHrefOptions) {
  const params = new URLSearchParams();

  if (tag) {
    params.set("tag", tag);
  }

  if (sort && sort !== "newest") {
    params.set("sort", sort);
  }

  const query = params.toString();
  const path = `/categories/${encodeURIComponent(slug)}`;

  return query ? `${path}?${query}` : path;
}
