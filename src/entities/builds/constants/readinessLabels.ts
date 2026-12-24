import { defineLabels, pluralRu } from "@/shared/i18n/config";

const enNumber = new Intl.NumberFormat("en-US");
const ruNumber = new Intl.NumberFormat("ru-RU");

const en = {
  ready: "Ready",
  missing: (percent: number) => `${percent}% missing`,
  noData: "No block list",
  readyHint: (total: number) =>
    `You have every block for this build (${enNumber.format(total)} blocks).`,
  missingHint: (missing: number, total: number) =>
    `You still need ${enNumber.format(missing)} of ${enNumber.format(total)} blocks.`,
  noDataHint: "This build has no schematic, so its blocks can't be compared.",
};

export const readinessLabels = defineLabels({
  en,
  ru: {
    ready: "Готово",
    missing: (percent: number) => `Не хватает ${percent}%`,
    noData: "Нет списка блоков",
    readyHint: (total: number) =>
      `У вас есть все блоки для этой постройки (${ruNumber.format(total)} ${pluralRu(total, "блок", "блока", "блоков")}).`,
    missingHint: (missing: number, total: number) =>
      `Не хватает ${ruNumber.format(missing)} из ${ruNumber.format(total)} ${pluralRu(total, "блока", "блоков", "блоков")}.`,
    noDataHint: "У постройки нет схематики, поэтому блоки не с чем сравнить.",
  },
});
