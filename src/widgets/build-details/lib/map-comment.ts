import { formatBuildDate } from "@/entities/builds/lib/format-build-date";
import type { BuildComment } from "@/entities/builds/types/comment";
import { avatarToneFor } from "@/entities/users/lib/avatar-tone";
import type { UserAvatarTone } from "@/entities/users/types/user";

export interface CommentView {
  id: string;
  author: string;
  avatarUrl: string | null;
  avatarTone: UserAvatarTone;
  createdAt: string;
  text: string;
}

function avatarUrl(value: string | null | undefined): string | null {
  if (!value || !/^https?:\/\//.test(value)) {
    return null;
  }

  return value;
}

export function mapCommentToView(comment: BuildComment): CommentView {
  return {
    id: comment.id,
    author: comment.user.name,
    avatarUrl: avatarUrl(comment.user.avatarUrl),
    avatarTone: avatarToneFor(comment.user.id),
    createdAt: formatBuildDate(comment.createdAt),
    text: comment.content,
  };
}
