"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createComment } from "@/entities/builds/api/create-comment";
import { getComments } from "@/entities/builds/api/get-comments";
import { COMMENTS_PAGE_SIZE } from "@/entities/builds/constants/pagination";
import { formatBuildDate } from "@/entities/builds/lib/format-build-date";
import { avatarToneFor } from "@/entities/users/lib/avatar-tone";
import { useAuth } from "@/entities/users/model/AuthProvider";
import UserAvatar from "@/entities/users/ui/UserAvatar/UserAvatar";
import { useLabels, useLocale } from "@/shared/i18n";
import { buildDetailsLabels } from "../../constants/buildDetailsLabels";
import { type CommentView, mapCommentToView } from "../../lib/map-comment";
import styles from "../BuildDetails/BuildDetails.module.scss";

interface BuildCommentsProps {
  buildId: string;
  comments: CommentView[];
  commentsTotal: number;
  hasMoreComments: boolean;
  loadFailed: boolean;
}

const ArrowRightIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M4.333 8H11.667M8.667 5L11.667 8L8.667 11"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const BuildComments = ({
  buildId,
  comments,
  commentsTotal,
  hasMoreComments,
  loadFailed,
}: BuildCommentsProps) => {
  const router = useRouter();
  const locale = useLocale();
  const labels = useLabels(buildDetailsLabels);
  const { user, status } = useAuth();
  const [items, setItems] = useState(comments);
  const [total, setTotal] = useState(commentsTotal);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(hasMoreComments);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [postError, setPostError] = useState(false);
  const composerName = user?.name ?? "";
  const composerAvatar =
    user?.avatarUrl && /^https?:\/\//.test(user.avatarUrl)
      ? user.avatarUrl
      : null;

  const publish = async () => {
    const content = text.trim();

    if (!content || posting) {
      return;
    }

    if (status !== "authenticated") {
      router.push("/login");
      return;
    }

    setPosting(true);
    setPostError(false);

    try {
      const created = await createComment(buildId, content);
      const view = mapCommentToView(created);

      setItems((current) =>
        current.some((item) => item.id === view.id)
          ? current
          : [view, ...current],
      );
      setTotal((current) => current + 1);
      setText("");
    } catch {
      setPostError(true);
    } finally {
      setPosting(false);
    }
  };

  const loadMore = async () => {
    if (loadingMore || !hasMore) {
      return;
    }

    const nextPage = page + 1;
    setLoadingMore(true);

    try {
      const result = await getComments(
        buildId,
        nextPage,
        COMMENTS_PAGE_SIZE,
      );
      const nextItems = result.data.map(mapCommentToView);

      setItems((current) => {
        const seen = new Set(current.map((item) => item.id));

        return [
          ...current,
          ...nextItems.filter((item) => !seen.has(item.id)),
        ];
      });
      setPage(nextPage);
      setHasMore(result.meta.hasNextPage);
      setTotal(result.meta.total);
    } catch {
      setHasMore(true);
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <section className={`${styles.card} ${styles.commentsCard}`}>
      <h2 className={styles.sectionTitle}>
        {labels.commentsTitle} ({total})
      </h2>

      <div className={styles.commentComposer}>
        <UserAvatar
          name={composerName}
          avatarUrl={composerAvatar}
          tone={user ? avatarToneFor(user.id) : "neutral"}
          alt=""
        />
        <div className={styles.commentInput}>
          <input
            className={styles.commentField}
            type="text"
            maxLength={1000}
            value={text}
            placeholder={labels.commentInputPlaceholder}
            aria-label={labels.commentComposerAriaLabel}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void publish();
              }
            }}
          />
          <button
            className={styles.commentSendButton}
            type="button"
            aria-label={labels.commentSubmitAriaLabel}
            disabled={posting || text.trim().length === 0}
            onClick={() => void publish()}
          >
            <ArrowRightIcon />
          </button>
        </div>
      </div>

      {postError ? (
        <p className={styles.inlineError} role="alert">
          {labels.commentError}
        </p>
      ) : null}

      {loadFailed ? (
        <p className={styles.commentEmpty} role="alert">
          {labels.commentsLoadError}
        </p>
      ) : null}

      {!loadFailed && items.length === 0 ? (
        <p className={styles.commentEmpty}>{labels.noComments}</p>
      ) : null}

      {items.length > 0 ? (
        <div className={styles.commentsList}>
          {items.map((comment) => (
            <article key={comment.id} className={styles.comment}>
              <UserAvatar
                name={comment.author}
                avatarUrl={comment.avatarUrl}
                tone={comment.avatarTone}
                alt=""
              />
              <div className={styles.commentContent}>
                <div className={styles.commentMeta}>
                  <span className={styles.commentAuthor}>{comment.author}</span>
                  <span className={styles.commentDate}>
                    {formatBuildDate(comment.createdAt, locale)}
                  </span>
                </div>
                <p className={styles.commentText}>{comment.text}</p>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {hasMore ? (
        <button
          className={styles.loadMore}
          type="button"
          disabled={loadingMore}
          onClick={() => void loadMore()}
        >
          {labels.loadMoreComments}
        </button>
      ) : null}
    </section>
  );
};

export default BuildComments;
