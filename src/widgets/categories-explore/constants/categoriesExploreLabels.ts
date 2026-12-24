import { defineLabels, pluralRu } from "@/shared/i18n/config";

const en = {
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

export const categoriesExploreLabels = defineLabels({
  en,
  ru: {
    title: "Категории",
    description:
      "Постройки по стилям — со схематиками, списками блоков и пошаговыми инструкциями по слоям.",
    stats: {
      categories: "Категорий",
      builds: "Опубликовано построек",
      active: "С постройками",
    },
    categoriesAriaLabel: "Категории построек",
    buildsCount: (count: number) =>
      `${count} ${pluralRu(count, "постройка", "постройки", "построек")}`,
    viewLabel: "Смотреть постройки",
    emptyLabel: "Пока пусто",
    loadError: "Не удалось загрузить категории. Обновите страницу.",
    empty: "Категорий пока нет.",
    creators: {
      title: "Популярные авторы",
      description: "Авторы, чьи постройки чаще всего лайкают и скачивают.",
      ariaLabel: "Популярные авторы",
      topCategory: (name: string) => `Чаще всего: ${name}`,
      noCategory: "Разные стили",
      stats: {
        builds: "построек",
        likes: "лайков",
        downloads: "скачиваний",
      },
    },
  },
});
