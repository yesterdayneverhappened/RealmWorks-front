export interface BuildCommentAuthor {
  id: string;
  name: string;
  avatarUrl: string | null;
}

export interface BuildComment {
  id: string;
  content: string;
  createdAt: string;
  user: BuildCommentAuthor;
}
