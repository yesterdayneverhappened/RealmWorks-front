import { defineLabels } from "@/shared/i18n/config";

type SortOptionId = "newest" | "popular" | "downloads";

const en = {
  ariaLabel: "Filter and sort builds",
  searchAriaLabel: "Search builds",
  searchPlaceholder: "Search builds, creators, or tags...",
  sortBy: "Sort by:",
  sortOptions: [
    { id: "newest", label: "Newest" },
    { id: "popular", label: "Most Liked" },
    { id: "downloads", label: "Most Downloaded" },
  ] as { id: SortOptionId; label: string }[],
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

export const filterSortBarLabels = defineLabels({
  en,
  ru: {
    ariaLabel: "Фильтры и сортировка построек",
    searchAriaLabel: "Поиск построек",
    searchPlaceholder: "Постройки, авторы или теги...",
    sortBy: "Сортировка:",
    sortOptions: [
      { id: "newest", label: "Новые" },
      { id: "popular", label: "Популярные" },
      { id: "downloads", label: "Скачиваемые" },
    ],
    categories: [
      "Замки",
      "Редстоун",
      "Пиксель-арт",
      "Выживание",
      "Средневековье",
      "Sci-Fi",
      "Органика",
      "Модерн",
    ],
  },
});
