import { defineLabels } from "@/shared/i18n/config";

const en = {
  ariaLabel: "Builds",
  loadError: "Couldn't load builds. Please refresh the page.",
  loadMoreError: "Couldn't load more builds.",
  retry: "Try again",
  empty: "No builds have been published yet.",
  noResults: "No builds match your search.",
  end: "You've seen all builds",
};

export const buildsFeedLabels = defineLabels({
  en,
  ru: {
    ariaLabel: "Постройки",
    loadError: "Не удалось загрузить постройки. Обновите страницу.",
    loadMoreError: "Не удалось загрузить ещё постройки.",
    retry: "Повторить",
    empty: "Пока никто не опубликовал постройки.",
    noResults: "По вашему запросу ничего не нашлось.",
    end: "Вы посмотрели все постройки",
  },
});
