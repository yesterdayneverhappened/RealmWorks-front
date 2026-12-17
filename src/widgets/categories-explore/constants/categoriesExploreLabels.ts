export const categoriesExploreLabels = {
  title: "Categories",
  description:
    "Builds grouped by style, each with schematics, block lists and layer-by-layer guides.",
  stats: {
    categories: "Categories",
    builds: "Published builds",
    active: "With builds",
  },
  categoriesAriaLabel: "Build categories",
  buildsCount: (count: number) => `${count} ${count === 1 ? "build" : "builds"}`,
  viewLabel: "View builds",
  emptyLabel: "No builds yet",
  loadError: "Couldn't load categories. Please refresh the page.",
  empty: "No categories have been created yet.",
  creators: {
    title: "Popular creators",
    description: "Authors whose builds collect the most likes and downloads.",
    ariaLabel: "Popular creators",
    topCategory: (name: string) => `Mostly ${name}`,
    noCategory: "Various styles",
    stats: {
      builds: "builds",
      likes: "likes",
      downloads: "downloads",
    },
  },
};
