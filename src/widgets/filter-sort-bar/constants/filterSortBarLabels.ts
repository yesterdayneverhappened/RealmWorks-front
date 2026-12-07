export const filterSortBarLabels = {
  ariaLabel: "Filter and sort builds",
  searchAriaLabel: "Search builds",
  searchPlaceholder: "Search builds, creators, or tags...",
  sortBy: "Sort by:",
  sortOptions: [
    { id: "newest", label: "Newest" },
    { id: "popular", label: "Most Liked" },
    { id: "downloads", label: "Most Downloaded" },
  ] as const,
  categories: [
    "Castles",
    "Redstone",
    "Pixel Art",
    "Survival",
    "Medieval",
    "Sci-Fi",
    "Organic",
    "Modern",
  ],
};
