import { defineLabels, type Locale } from "@/shared/i18n/config";

export type CategoryTone =
  | "violet"
  | "emerald"
  | "amber"
  | "ocean"
  | "sakura"
  | "stone";

interface CategoryText {
  name?: string;
  description: string;
}

interface CategoryContent extends CategoryText {
  tone: CategoryTone;
}

const CATEGORY_TONES: Record<string, CategoryTone> = {
  city: "ocean",
  fantasy: "violet",
  interior: "amber",
  japanese: "sakura",
  medieval: "stone",
  modern: "ocean",
  nature: "emerald",
  other: "stone",
  redstone: "amber",
  "sci-fi": "violet",
};

const en = {
  fallbackDescription:
    "Community builds collected in one place, with schematics and block lists.",
  content: {
    city: {
      description:
        "Streets, districts and skylines, from cozy towns to dense downtowns.",
    },
    fantasy: {
      description: "Wizard towers, floating islands and builds that ignore gravity.",
    },
    interior: {
      description: "Rooms, halls and furniture ideas that fill an empty shell.",
    },
    japanese: {
      description: "Pagodas, tea houses and gardens with ponds, bridges and sakura.",
    },
    medieval: {
      description: "Castles, villages and keeps in classic oak, stone and cobble.",
    },
    modern: {
      description: "Glass villas, clean geometry and minimal concrete interiors.",
    },
    nature: {
      description: "Farms, terrain and tree-heavy builds that follow the landscape.",
    },
    other: {
      description: "Everything that doesn't fit a single box.",
    },
    redstone: {
      description: "Farms, contraptions and automation you can copy block by block.",
    },
    "sci-fi": {
      description: "Neon districts, research labs and orbital stations.",
    },
  } as Record<string, CategoryText>,
};

export const categoryLabels = defineLabels({
  en,
  ru: {
    fallbackDescription:
      "Постройки сообщества в одном месте — со схематиками и списками блоков.",
    content: {
      city: {
        name: "Город",
        description: "Улицы, кварталы и силуэты городов — от уютных городков до плотного центра.",
      },
      fantasy: {
        name: "Фэнтези",
        description: "Башни магов, парящие острова и постройки, которым не писан закон гравитации.",
      },
      interior: {
        name: "Интерьер",
        description: "Комнаты, залы и мебель, которые наполнят пустую коробку.",
      },
      japanese: {
        name: "Японский стиль",
        description: "Пагоды, чайные домики и сады с прудами, мостиками и сакурой.",
      },
      medieval: {
        name: "Средневековье",
        description: "Замки, деревни и крепости из классического дуба, камня и булыжника.",
      },
      modern: {
        name: "Модерн",
        description: "Стеклянные виллы, чистая геометрия и минималистичный бетон.",
      },
      nature: {
        name: "Природа",
        description: "Фермы, ландшафт и постройки среди деревьев, вписанные в рельеф.",
      },
      other: {
        name: "Другое",
        description: "Всё, что не помещается в одну рамку.",
      },
      redstone: {
        name: "Редстоун",
        description: "Фермы, механизмы и автоматика, которые можно повторить блок за блоком.",
      },
      "sci-fi": {
        name: "Sci-Fi",
        description: "Неоновые кварталы, лаборатории и орбитальные станции.",
      },
    },
  },
});

const TONES: CategoryTone[] = [
  "violet",
  "emerald",
  "ocean",
  "amber",
  "sakura",
  "stone",
];

function hashString(value: string): number {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }

  return Math.abs(hash);
}

export function categoryContent(slug: string, locale: Locale): CategoryContent {
  const labels = categoryLabels[locale];
  const text = labels.content[slug];

  return {
    name: text?.name,
    description: text?.description ?? labels.fallbackDescription,
    tone: CATEGORY_TONES[slug] ?? TONES[hashString(slug) % TONES.length],
  };
}

/** Localized display name for a category, falling back to the name stored on the server. */
export function categoryName(slug: string | undefined, name: string, locale: Locale): string {
  const key = slug ?? name.trim().toLowerCase().replace(/\s+/g, "-");
  return categoryLabels[locale].content[key]?.name ?? name;
}
