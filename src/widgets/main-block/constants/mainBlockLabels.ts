import { defineLabels, pluralRu } from "@/shared/i18n/config";

const en = {
  eyebrow: "Minecraft schematics",
  title: "Find a build. Build it layer by layer.",
  description:
    "Browse community schematics, see exactly which blocks you need, and follow each build one layer at a time.",
  actions: {
    upload: "Upload a build",
    categories: "Browse categories",
  },
  preview: {
    title: "Hillside Cottage",
    layer: "Layer",
    materials: "This layer",
    remaining: (count: number) =>
      count === 0 ? "Build complete" : `${count} ${count === 1 ? "layer" : "layers"} to go`,
    materialNames: {
      cobblestone: "Cobblestone",
      log: "Oak Log",
      plank: "Oak Planks",
      glass: "Glass Pane",
      roof: "Stone Bricks",
    },
  },
};

export const mainBlockLabels = defineLabels({
  en,
  ru: {
    eyebrow: "Схематики Minecraft",
    title: "Найди постройку. Строй слой за слоем.",
    description:
      "Смотри схематики сообщества, узнавай, сколько каких блоков нужно, и строй по одному слою за раз.",
    actions: {
      upload: "Загрузить постройку",
      categories: "Смотреть категории",
    },
    preview: {
      title: "Домик на холме",
      layer: "Слой",
      materials: "Этот слой",
      remaining: (count: number) =>
        count === 0
          ? "Постройка готова"
          : `${pluralRu(count, "Остался", "Осталось", "Осталось")} ${count} ${pluralRu(count, "слой", "слоя", "слоёв")}`,
      materialNames: {
        cobblestone: "Булыжник",
        log: "Дубовое бревно",
        plank: "Дубовые доски",
        glass: "Стеклянная панель",
        roof: "Каменные кирпичи",
      },
    },
  },
});
