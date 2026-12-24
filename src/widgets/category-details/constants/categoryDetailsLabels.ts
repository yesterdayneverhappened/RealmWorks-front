import { defineLabels } from "@/shared/i18n/config";

type SortOptionId = "newest" | "popular" | "downloads";

const en = {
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
  ] as { id: SortOptionId; label: string }[],
  missingTitle: "Category not found",
  missingDescription:
    "This category doesn't exist or was removed. Pick another one from the list.",
  missingAction: "All categories",
  loadError: "Couldn't load this category. Please refresh the page.",
  metaTitle: (name: string) => `${name} builds | RealmWorks`,
  metaFallback: "Category | RealmWorks",
  listMetaTitle: "Categories | RealmWorks",
  emptyBuilds: "No builds in this category yet. Be the first to upload one.",
};

export const categoryDetailsLabels = defineLabels({
  en,
  ru: {
    breadcrumb: "Категории",
    breadcrumbAriaLabel: "Навигационная цепочка",
    stats: {
      builds: "Постройки",
      creators: "Авторы",
      downloads: "Скачивания",
    },
    toolbarAriaLabel: "Фильтры и сортировка построек категории",
    tagsLabel: "Теги:",
    allTags: "Все",
    sortBy: "Сортировка:",
    sortOptions: [
      { id: "newest", label: "Новые" },
      { id: "popular", label: "Популярные" },
      { id: "downloads", label: "Скачиваемые" },
    ],
    missingTitle: "Категория не найдена",
    missingDescription: "Такой категории нет или её удалили. Выберите другую из списка.",
    missingAction: "Все категории",
    loadError: "Не удалось загрузить категорию. Обновите страницу.",
    metaTitle: (name: string) => `${name}: постройки | RealmWorks`,
    metaFallback: "Категория | RealmWorks",
    listMetaTitle: "Категории | RealmWorks",
    emptyBuilds: "В этой категории пока пусто. Загрузите первую постройку.",
  },
});
