import type { UserAvatarTone } from "../types/user";

const AVATAR_TONES: UserAvatarTone[] = [
  "gold",
  "emerald",
  "creeper",
  "steve",
  "sakura",
  "ocean",
];

function hashString(value: string): number {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }

  return Math.abs(hash);
}

export function avatarToneFor(id: string): UserAvatarTone {
  return AVATAR_TONES[hashString(id) % AVATAR_TONES.length];
}
