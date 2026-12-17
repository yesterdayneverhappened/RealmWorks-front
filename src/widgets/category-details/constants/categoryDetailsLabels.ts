export const categoryDetailsLabels = {
  breadcrumb: "Categories",
  breadcrumbAriaLabel: "Breadcrumb",
  stats: {
    builds: "Builds",
    creators: "Creators",
    downloads: "Downloads",
  },
  toolbarAriaLabel: "Filter and sort category builds",
  tagsLabel: "Tags:",
  allTags: "All",
  sortBy: "Sort by:",
  sortOptions: [
    { id: "newest", label: "Newest" },
    { id: "popular", label: "Most Liked" },
    { id: "downloads", label: "Most Downloaded" },
  ] as const,
  missingTitle: "Category not found",
  missingDescription:
    "This category doesn't exist or was removed. Pick another one from the list.",
  missingAction: "All categories",
  loadError: "Couldn't load this category. Please refresh the page.",
};
