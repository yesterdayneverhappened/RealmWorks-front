export type CategoryTone =
  | "violet"
  | "emerald"
  | "amber"
  | "ocean"
  | "sakura"
  | "stone";

interface CategoryContent {
  description: string;
  tone: CategoryTone;
}

export const categoryLabels = {
  fallbackDescription:
    "Community builds collected in one place, with schematics and block lists.",
  content: {
    city: {
      description:
        "Streets, districts and skylines, from cozy towns to dense downtowns.",
      tone: "ocean",
    },
    fantasy: {
      description:
        "Wizard towers, floating islands and builds that ignore gravity.",
      tone: "violet",
    },
    interior: {
      description:
        "Rooms, halls and furniture ideas that fill an empty shell.",
      tone: "amber",
    },
    japanese: {
      description:
        "Pagodas, tea houses and gardens with ponds, bridges and sakura.",
      tone: "sakura",
    },
    medieval: {
      description:
        "Castles, villages and keeps in classic oak, stone and cobble.",
      tone: "stone",
    },
    modern: {
      description:
        "Glass villas, clean geometry and minimal concrete interiors.",
      tone: "ocean",
    },
    nature: {
      description:
        "Farms, terrain and tree-heavy builds that follow the landscape.",
      tone: "emerald",
    },
    other: {
      description: "Everything that doesn't fit a single box.",
      tone: "stone",
    },
    redstone: {
      description:
        "Farms, contraptions and automation you can copy block by block.",
      tone: "amber",
    },
    "sci-fi": {
      description: "Neon districts, research labs and orbital stations.",
      tone: "violet",
    },
  } satisfies Record<string, CategoryContent>,
};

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

export function categoryContent(slug: string): CategoryContent {
  const content: Record<string, CategoryContent> = categoryLabels.content;

  return (
    content[slug] ?? {
      description: categoryLabels.fallbackDescription,
      tone: TONES[hashString(slug) % TONES.length],
    }
  );
}
