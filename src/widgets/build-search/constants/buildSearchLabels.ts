import type { BuildSort } from "@/entities/builds/types/build";
import { defineLabels, pluralRu } from "@/shared/i18n/config";

export type SortId = Extract<
  BuildSort,
  "newest" | "popular" | "downloads" | "match"
>;
export type MissingLimitId = "any" | "50" | "25" | "0";

interface FilterOption<T extends string> {
  id: T;
  label: string;
}

const en = {
  eyebrow: "Search",
  title: "Find your next build",
  description:
    "Filter by category and tags, or add the blocks you already have to see how much of each build you still need.",
  metaTitle: "Search builds | RealmWorks",
  searchPlaceholder: "Search builds, creators, or tags...",
  searchAriaLabel: "Search builds",
  filtersTitle: "Filters",
  filtersAriaLabel: "Build filters",
  resetFilters: "Reset all",
  removeFilterHint: "Remove",
  categoriesTitle: "Category",
  allCategories: "All categories",
  tagsTitle: "Tags",
  sortLabel: "Sort by:",
  resultsSuffix: (count: number): string =>
    count === 1 ? "build found" : "builds found",
  resultsAriaLabel: "Search results",
  loadError: "We couldn't load builds. Please try again.",
  retry: "Try again",
  end: "That's everything for these filters.",
  emptyTitle: "Nothing matches these filters",
  emptyDescription:
    "Remove a filter or clear the search query to see more builds.",
  creatorsTitle: "Top creators",
  sortOptions: [
    { id: "newest", label: "Newest" },
    { id: "popular", label: "Most Liked" },
    { id: "downloads", label: "Most Downloaded" },
    { id: "match", label: "Best Match" },
  ] as FilterOption<SortId>[],
  inventory: {
    title: "My blocks",
    hint: "Add what's in your chests to see how much of each build you still need.",
    blockPlaceholder: "Block, e.g. oak planks",
    blockLabel: "Block",
    countLabel: "Amount",
    add: "Add block",
    noMatches: "No builds use this block yet",
    remove: (name: string) => `Remove ${name}`,
    clear: "Clear",
    summary: (count: number) =>
      `${count} ${count === 1 ? "block type" : "block types"} in my inventory`,
    missingTitle: "Missing at most",
    missingOptions: [
      { id: "any", label: "Any" },
      { id: "50", label: "50%" },
      { id: "25", label: "25%" },
      { id: "0", label: "Ready" },
    ] as FilterOption<MissingLimitId>[],
    missingFilter: (id: MissingLimitId, label: string): string =>
      id === "0" ? "Ready to build" : `Missing ≤ ${label}`,
  },
};

export const buildSearchLabels = defineLabels({
  en,
  ru: {
    eyebrow: "Поиск",
    title: "Найдите следующую постройку",
    description:
      "Фильтруйте по категориям и тегам или добавьте блоки, которые у вас уже есть, — и узнайте, сколько не хватает для каждой постройки.",
    metaTitle: "Поиск построек | RealmWorks",
    searchPlaceholder: "Постройки, авторы или теги...",
    searchAriaLabel: "Поиск построек",
    filtersTitle: "Фильтры",
    filtersAriaLabel: "Фильтры построек",
    resetFilters: "Сбросить всё",
    removeFilterHint: "Убрать",
    categoriesTitle: "Категория",
    allCategories: "Все категории",
    tagsTitle: "Теги",
    sortLabel: "Сортировка:",
    resultsSuffix: (count: number) =>
      pluralRu(count, "постройка найдена", "постройки найдено", "построек найдено"),
    resultsAriaLabel: "Результаты поиска",
    loadError: "Не удалось загрузить постройки. Попробуйте ещё раз.",
    retry: "Повторить",
    end: "Это всё по выбранным фильтрам.",
    emptyTitle: "По этим фильтрам ничего нет",
    emptyDescription: "Уберите фильтр или очистите поиск, чтобы увидеть больше построек.",
    creatorsTitle: "Лучшие авторы",
    sortOptions: [
      { id: "newest", label: "Новые" },
      { id: "popular", label: "Популярные" },
      { id: "downloads", label: "Скачиваемые" },
      { id: "match", label: "Подходящие" },
    ],
    inventory: {
      title: "Мои блоки",
      hint: "Добавьте, что лежит в сундуках, — и узнайте, сколько не хватает для каждой постройки.",
      blockPlaceholder: "Блок, например oak planks",
      blockLabel: "Блок",
      countLabel: "Количество",
      add: "Добавить блок",
      noMatches: "Этот блок пока не используется в постройках",
      remove: (name: string) => `Убрать ${name}`,
      clear: "Очистить",
      summary: (count: number) =>
        `${count} ${pluralRu(count, "вид блоков", "вида блоков", "видов блоков")} в инвентаре`,
      missingTitle: "Не хватает не больше",
      missingOptions: [
        { id: "any", label: "Сколько угодно" },
        { id: "50", label: "50%" },
        { id: "25", label: "25%" },
        { id: "0", label: "Всё есть" },
      ],
      missingFilter: (id: MissingLimitId, label: string) =>
        id === "0" ? "Можно строить" : `Не хватает ≤ ${label}`,
    },
  },
});
