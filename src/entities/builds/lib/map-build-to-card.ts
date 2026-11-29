import type { UserAvatarTone } from "@/entities/users/types/user";
import type { Build } from "../types/build";
import type { BuildCardData, BuildPreviewTone } from "../types/build-card";

const PREVIEW_TONES: BuildPreviewTone[] = [
  "violet",
  "emerald",
  "ocean",
  "amber",
  "sakura",
  "stone",
];

const AVATAR_TONES: UserAvatarTone[] = [
  "gold",
  "emerald",
  "creeper",
  "steve",
  "sakura",
  "ocean",
];

const FALLBACK_CATEGORY = "Build";

function hashString(value: string): number {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }

  return Math.abs(hash);
}

function pickByHash<T>(items: T[], seed: string): T {
  return items[hashString(seed) % items.length];
}

/** The API stores media as storage keys; only absolute URLs can be rendered for now. */
function resolveMediaUrl(path: string | null | undefined): string | null {
  if (!path) {
    return null;
  }

  return /^https?:\/\//.test(path) ? path : null;
}

export function mapBuildToCard(build: Build): BuildCardData {
  return {
    id: build.id,
    title: build.title,
    category: build.category?.name ?? FALLBACK_CATEGORY,
    tags: build.tags.map(({ tag }) => tag.name),
    author: {
      id: build.user.id,
      name: build.user.name,
      avatarUrl: resolveMediaUrl(build.user.avatarUrl),
      avatarTone: pickByHash(AVATAR_TONES, build.user.id),
    },
    previewTone: pickByHash(PREVIEW_TONES, build.id),
    imageUrl: resolveMediaUrl(build.photos[0]),
    likes: build._count.likes,
    comments: build._count.comments,
    downloads: build.downloads,
  };
}
